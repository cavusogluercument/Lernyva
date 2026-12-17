// Standalone anonymous study AI gateway. This does NOT weaken the owner-only PWA routes.
import {prepare,validate,schema,prepareTutor,validateTutor,tutorSchema,validateAssistantImage} from '../mobile/native/android-ai-core.mjs';
const MAX_BYTES=14000, CHAT_MAX_BYTES=460000;
// A deployment must explicitly enable the service, configure a monthly provider
// budget, rate limiter + D1 daily quota, and publish a privacy policy.
export function makeGateway(fetcher=fetch){
 return {async fetch(req,env){
  const origin=req.headers.get('Origin'),allowed=origin==='https://localhost';
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(allowed?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}:{})};
  const json=(body,status=200)=>Response.json(body,{status,headers});
  const path=new URL(req.url).pathname;
  if(!allowed)return json({error:'origin'},403);
  if(req.method==='OPTIONS'&&['/status','/study','/chat','/report'].includes(path))return new Response(null,{status:204,headers});
  const cap=Number(env.DAILY_LIMIT);
  const enabled=env.AI_ENABLED==='true'&&typeof env.OPENAI_API_KEY==='string'&&!!env.OPENAI_API_KEY&&typeof env.RATE?.limit==='function'&&!!env.AI_QUOTA&&Number.isInteger(cap)&&cap>=1&&cap<=10000;
  if(path==='/status'&&req.method==='GET')return json({available:!!enabled});
  if(!['/study','/chat','/report'].includes(path)||req.method!=='POST')return json({error:'not_found'},404);
  if(!enabled)return json({error:'unavailable'},503);
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')||Number(req.headers.get('Content-Length')||0)>(path==='/chat'?CHAT_MAX_BYTES:MAX_BYTES))return json({error:'invalid_input'},400);
  let body,p,image=null;
  try{
   const reader=req.body?.getReader();if(!reader)throw Error();
   const chunks=[];let length=0;
   while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>(path==='/chat'?CHAT_MAX_BYTES:MAX_BYTES)){await reader.cancel();return json({error:'too_large'},413)}chunks.push(value);}
   const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
   body=JSON.parse(new TextDecoder().decode(bytes));if(body.consent!==true)throw Error();if(path==='/study')p=prepare(body);else if(path==='/chat'){p=prepareTutor({...body,provider:'cloud'});image=validateAssistantImage(body.image);if(image&&env.AI_VISION_ENABLED!=='true')return json({error:'vision_unavailable'},503);}else if(!['unsafe','inaccurate','other'].includes(body.reason)||typeof body.excerpt!=='string'||!body.excerpt.trim()||body.excerpt.length>1500)throw Error();
  }catch{return json({error:'invalid_input'},400)}
  // Origin is not authentication. Anonymous users get a conservative per-IP
  // throttle plus a single atomic global daily reservation before any inference.
  // IP is used transiently by the edge binding; no IP/prompt stored in D1.
  try{
   const ip=req.headers.get('CF-Connecting-IP');if(!ip)return json({error:'unavailable'},503);
   if(!(await env.RATE.limit({key:(path==='/report'?'report:':'study:')+ip})).success)return json({error:'rate_limit'},429);
   const key=new Date().toISOString().slice(0,10);
   if(path==='/report'){
    // One bounded insert, atomic capped daily count. No IP or source included.
    const report=await env.AI_QUOTA.prepare('INSERT INTO ai_reports(day, reason, excerpt, created) SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM ai_reports WHERE day = ?) < 50 RETURNING id').bind(key,body.reason,body.excerpt.trim(),Date.now(),key).first();
    return report?json({received:true}):json({error:'daily_limit'},429);
   }
   const reserved=await env.AI_QUOTA.prepare('INSERT INTO ai_daily_usage(day, calls) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET calls = calls + 1 WHERE calls < ? RETURNING calls').bind(key,cap).first();
   if(!reserved)return json({error:'daily_limit'},429);
   const safe=async input=>{
    const response=await fetcher('https://api.openai.com/v1/moderations',{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'omni-moderation-latest',input})});
    if(!response.ok)throw Error('moderation');
    const data=await response.json();if(typeof data?.results?.[0]?.flagged!=='boolean')throw Error('moderation');return !data.results[0].flagged;
   };
   if(!await safe(image?[{type:'text',text:p.source},{type:'image_url',image_url:{url:image}}]:p.source))return json({error:'content_restricted'},422);
   const res=await fetcher('https://api.openai.com/v1/responses',{method:'POST',redirect:'error',signal:AbortSignal.timeout(55000),headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4.1-mini',instructions:p.instructions,input:image?[{role:'user',content:[{type:'input_text',text:p.input},{type:'input_image',image_url:image,detail:'high'}]}]:p.input,text:{format:{type:'json_schema',name:path==='/chat'?'bilvion_chat':'bilvion_study',strict:true,schema:path==='/chat'?tutorSchema:schema}},max_output_tokens:path==='/chat'?2200:1300,store:false})});
   if(!res.ok)return json({error:res.status===429?'provider_limit':'provider_error'},502);
   const raw=await res.json();if(raw.status!=='completed')return json({error:'incomplete'},502);
   const output=(raw.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');
   const result=path==='/chat'?validateTutor(JSON.parse(output),'cloud'):validate(JSON.parse(output),p);
   if(!await safe(JSON.stringify(result)))return json({error:'content_restricted'},422);
   return json({result,engine:'cloud'});
  }catch{return json({error:'unavailable'},503)}
 }};
}
export default makeGateway();
