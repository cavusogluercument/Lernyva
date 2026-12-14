import assert from 'node:assert/strict';
import {verifyAccess,config} from '../worker/access-auth.mjs';
import worker from '../worker/index.mjs';
const env={ACCESS_TEAM_DOMAIN:'https://bilvion-qa.cloudflareaccess.com',ACCESS_AUDIENCE:'a'.repeat(64),ACCESS_OWNER_EMAIL:'owner@bilvion.test',DB:{}};
const now=Math.floor(Date.now()/1000);
const keypair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keypair.publicKey);
const b64=bytes=>Buffer.from(bytes).toString('base64url');
const enc=o=>b64(JSON.stringify(o));
const body={iss:env.ACCESS_TEAM_DOMAIN,aud:[env.ACCESS_AUDIENCE],sub:'verified-owner',email:env.ACCESS_OWNER_EMAIL,exp:now+600,iat:now-10,nbf:now-10};
const header={alg:'RS256',kid:'test-key'};
async function sign(payload=body,h=header){
 const text=enc(h)+'.'+enc(payload);
 return text+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keypair.privateKey,new TextEncoder().encode(text)));
}
const req=(t,extra={})=>new Request('https://bilvion.example/api/status',{headers:{...(t?{'cf-access-jwt-assertion':t}:{}),...extra}});
let fetched=0;
const fetcher=async(url,options)=>{fetched++;assert.equal(url,env.ACCESS_TEAM_DOMAIN+'/cdn-cgi/access/certs');assert.equal(options.redirect,'error');return Response.json({keys:[{...jwk,kid:header.kid}]})};
const verify=t=>verifyAccess(req(t),env,{fetcher,now});
const good=await sign();
assert.equal(await verify(good),'access:verified-owner');
const invitedEnv={...env,ACCESS_ALLOWED_EMAILS:'owner@bilvion.test,student@bilvion.test'};
const invitedToken=await sign({...body,sub:'verified-student',email:'student@bilvion.test'});
assert.equal(await verifyAccess(req(invitedToken),invitedEnv,{fetcher,now}),'access:verified-student');
assert.equal(await verifyAccess(req(await sign({...body,sub:'unlisted-student',email:'other@bilvion.test'})),invitedEnv,{fetcher,now}),null);
assert.throws(()=>config({...env,ACCESS_ALLOWED_EMAILS:Array.from({length:101},(_,i)=>'u'+i+'@bilvion.test').join(',')}));
assert.equal(await verifyAccess(req(null,{'oai-authenticated-user-id':'owner','cf-access-authenticated-user-email':body.email}),env,{fetcher,now}),null);
assert.equal(await verify(await sign({...body,email:'other@bilvion.test'})),null);
assert.equal(await verify(await sign({...body,exp:now})),null);
assert.equal(await verify(await sign({...body,nbf:now+90})),null);
assert.equal(await verify(await sign({...body,iat:now+90})),null);
assert.equal(await verify(await sign({...body,aud:['b'.repeat(64)]})),null);
assert.equal(await verify(await sign({...body,iss:'https://another.cloudflareaccess.com'})),null);
assert.equal(await verify(await sign({...body,sub:''})),null);
assert.equal(await verify(await sign(body,{alg:'none',kid:header.kid})),null);
assert.equal(await verify(await sign(body,{alg:'RS256',kid:'untrusted'})),null);
let parts=good.split('.');parts[1]=enc({...body,sub:'tampered'});assert.equal(await verify(parts.join('.')),null);
assert.equal(await verify('bad.token.value'),null);
assert.equal(await verifyAccess(req(good),{...env,ACCESS_AUDIENCE:''},{fetcher,now}),null);
assert.throws(()=>config({...env,ACCESS_TEAM_DOMAIN:'https://evil.invalid'}));
assert.equal(fetched,1,'known key reused and unknown key refresh throttled');
const original=globalThis.fetch;globalThis.fetch=fetcher;
try{
 let r=await worker.fetch(req(null,{'oai-authenticated-user-id':'verified-owner'}),env);assert.equal(r.status,403);
 r=await worker.fetch(req(good,{'oai-authenticated-user-id':'attacker'}),env);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ai:false,social:true});
 r=await worker.fetch(req(invitedToken),invitedEnv);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ai:false,social:true});
 r=await worker.fetch(new Request('https://bilvion.example/api/backup',{method:'POST',headers:{'cf-access-jwt-assertion':good,Origin:'https://evil.invalid'},body:'{}'}),env);assert.equal(r.status,403);
}finally{globalThis.fetch=original}
console.log('PASS signed owner token, wrong owner/issuer/audience/time, tampered signature, forged ChatGPT header, missing configuration, unknown key, authenticated API and CSRF');
