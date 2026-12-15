// Standalone, invite-only multi-user Cloudflare Access gate.
// No JWT assertion or client-provided identity is trusted without verification.
const utf8 = new TextEncoder(), decoder = new TextDecoder('utf-8',{fatal:true});
const cache = new Map();
const fail = () => { throw Error('Access denied'); };
const b64 = s => {
  if(typeof s!=='string'||!s||!/^[A-Za-z0-9_-]+$/.test(s)||s.length%4===1)fail();
  const t=s.replaceAll('-','+').replaceAll('_','/');
  return Uint8Array.from(atob(t+'='.repeat((4-t.length%4)%4)),c=>c.charCodeAt(0));
};
const parse = s => JSON.parse(decoder.decode(b64(s)));
const validEmail = s => typeof s==='string'&&s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
export function config(env){
  const domain=String(env.ACCESS_TEAM_DOMAIN||'').trim().replace(/\/$/,''),
        aud=String(env.ACCESS_AUDIENCE||'').trim(),
        owner=String(env.ACCESS_OWNER_EMAIL||'').trim().toLowerCase(),
        rawAllowed=String(env.ACCESS_ALLOWED_EMAILS||'').trim(),
        rawAdmins=String(env.ACCESS_ADMIN_EMAILS||'').trim(),
        rawInstructors=String(env.ACCESS_INSTRUCTOR_EMAILS||'').trim(),
        publicSignup=String(env.ACCESS_PUBLIC_SIGNUP||'false').trim().toLowerCase()==='true';
  if(!/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,62})\.cloudflareaccess\.com$/.test(domain)||
     !/^[a-fA-F0-9]{64}$/.test(aud)||!validEmail(owner)||/example\.(com|org)$/.test(owner))fail();
  const listed=rawAllowed?rawAllowed.split(/[;,\s]+/).map(x=>x.trim().toLowerCase()).filter(Boolean):[owner];
  if(listed.length>100||listed.some(x=>!validEmail(x)||/example\.(com|org)$/.test(x)))fail();
  const allowedEmails=new Set([owner,...listed]);
  if(allowedEmails.size>100)fail();
  const parseRoleList=raw=>raw?raw.split(/[;,\s]+/).map(x=>x.trim().toLowerCase()).filter(Boolean):[];
  const admins=new Set([owner,...parseRoleList(rawAdmins)]),instructors=new Set(parseRoleList(rawInstructors));
  if(admins.size>20||instructors.size>100||[...admins,...instructors].some(x=>!validEmail(x)||(!publicSignup&&!allowedEmails.has(x))||/example\.(com|org)$/.test(x)))fail();
  for(const email of instructors)if(admins.has(email))fail();
  return {domain,aud,owner,allowedEmails,admins,instructors,publicSignup};
}
async function publicKeys(domain,fetcher,now,force=false){
  let item=cache.get(domain);
  // Coalesce refreshes. Throttle unknown-kid refresh to avoid attacker-driven fetch floods.
  if(item?.pending)return item.pending;
  if(item?.keys&&now<item.expires&&(!force||now-item.loaded<60))return item.keys;
  const pending=(async()=>{
    const r=await fetcher(domain+'/cdn-cgi/access/certs',{redirect:'error',headers:{Accept:'application/json'}});
    if(!r.ok)fail();
    const length=Number(r.headers.get('content-length')||0);if(length>262144)fail();
    const raw=await r.text();if(raw.length>262144)fail();
    const {keys}=JSON.parse(raw);
    if(!Array.isArray(keys)||keys.length>20)fail();
    const trusted=new Map();
    for(const k of keys){
      if(k?.kty!=='RSA'||(k.alg&&k.alg!=='RS256')||(k.use&&k.use!=='sig')||
         typeof k.kid!=='string'||k.kid.length>128||typeof k.n!=='string'||typeof k.e!=='string')continue;
      if(trusted.has(k.kid))fail();
      const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n:k.n,e:k.e,alg:'RS256',ext:true},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
      if(key.algorithm.modulusLength<2048)continue;
      trusted.set(k.kid,key);
    }
    if(!trusted.size)fail();
    cache.set(domain,{keys:trusted,loaded:now,expires:now+300});
    return trusted;
  })();
  cache.set(domain,{...item,pending});
  try{return await pending}catch(e){cache.delete(domain);throw e}
}
export async function verifyAccess(request,env,{fetcher=fetch,now=Math.floor(Date.now()/1000)}={}){
  try{
    const {domain,aud,allowedEmails,admins,instructors,publicSignup}=config(env);
    const token=request.headers.get('cf-access-jwt-assertion');
    if(!token||token.length>16000)fail();
    const parts=token.split('.');if(parts.length!==3)fail();
    const header=parse(parts[0]),claims=parse(parts[1]);
    if(!header||header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||header.kid.length>128||header.crit)fail();
    if(!claims||claims.iss!==domain||!Array.isArray(claims.aud)||!claims.aud.includes(aud)||
       !Number.isSafeInteger(claims.exp)||claims.exp<=now||
       (claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>now))||
       (claims.iat!==undefined&&(!Number.isSafeInteger(claims.iat)||claims.iat>now+30))||
       typeof claims.sub!=='string'||!claims.sub||claims.sub.length>160||
       !validEmail(claims.email)||(!publicSignup&&!allowedEmails.has(claims.email.toLowerCase())))fail();
    let keys=await publicKeys(domain,fetcher,now),key=keys.get(header.kid);
    if(!key){keys=await publicKeys(domain,fetcher,now,true);key=keys.get(header.kid)}
    if(!key||!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64(parts[2]),utf8.encode(parts[0]+'.'+parts[1])))fail();
    // Use a distinct stable ID namespace; never pass the unverified email or a supplied header.
    const email=claims.email.toLowerCase();
    const role=admins.has(email)?'admin':instructors.has(email)?'instructor':'student';
    return Object.freeze({id:'access:'+claims.sub,email,role});
  }catch{return null}
}
