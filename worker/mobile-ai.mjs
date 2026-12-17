// Standalone anonymous study AI gateway. This does NOT weaken the owner-only PWA routes.
import {prepare,validate,schema,prepareTutor,validateTutor,tutorSchema,validateAssistantImage} from '../mobile/native/android-ai-core.mjs';
import {prepareOral,validateOral} from '../mobile/native/android-oral-core.mjs';
const MAX_BYTES=14000, CHAT_MAX_BYTES=460000, ORAL_MAX_BYTES=130000, AUDIO_MAX_BYTES=12*1024*1024;
const AUDIO_TYPES=new Map([["audio/webm","webm"],["video/webm","webm"],["audio/mp4","m4a"],["audio/m4a","m4a"],["audio/x-m4a","m4a"],["audio/mpeg","mp3"],["audio/wav","wav"],["audio/x-wav","wav"],["audio/ogg","ogg"]]);
// A deployment must explicitly enable the service, configure a monthly provider
// budget, rate limiter + D1 daily quota, and publish a privacy policy.
export function makeGateway(fetcher=fetch){
 return {async fetch(req,env){
  const origin=req.headers.get('Origin'),allowed=origin==='https://localhost';
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(allowed?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, X-Bilvion-Consent'}:{})};
  const json=(body,status=200)=>Response.json(body,{status,headers});
  const path=new URL(req.url).pathname;
  if(!allowed)return json({error:'origin'},403);
  if(req.method==='OPTIONS'&&['/status','/study','/chat','/report','/transcribe','/oral'].includes(path))return new Response(null,{status:204,headers});
  const cap=Number(env.DAILY_LIMIT),monthlyCap=Number(env.MONTHLY_LIMIT);
  const enabled=env.AI_ENABLED==='true'&&typeof env.OPENAI_API_KEY==='string'&&!!env.OPENAI_API_KEY&&typeof env.RATE?.limit==='function'&&!!env.AI_QUOTA&&Number.isInteger(cap)&&cap>=1&&cap<=10000&&Number.isInteger(monthlyCap)&&monthlyCap>=1&&monthlyCap<=100000;
  const audioCap=Number(env.DAILY_AUDIO_LIMIT),audioMonth=Number(env.MONTHLY_AUDIO_LIMIT),audio=!!enabled&&env.AI_AUDIO_ENABLED==='true'&&Number.isInteger(audioCap)&&audioCap>=1&&audioCap<=100&&Number.isInteger(audioMonth)&&audioMonth>=1&&audioMonth<=3000;
  const oral=!!enabled&&env.AI_ORAL_ENABLED==='true';
  const model=['gpt-4.1-mini','gpt-6.2-sol'].includes(env.AI_CHAT_MODEL)?env.AI_CHAT_MODEL:'gpt-4.1-mini';
  if(path==='/status'&&req.method==='GET')return json({available:!!enabled,audio,oral,vision:!!enabled&&env.AI_VISION_ENABLED==='true',model});
  if(!['/study','/chat','/report','/transcribe','/oral'].includes(path)||req.method!=='POST')return json({error:'not_found'},404);
  if(!enabled)return json({error:'unavailable'},503);
  if(path==='/oral'&&!oral)return json({error:'oral_unavailable'},503);
  // One SQLite statement reserves both daily and monthly request capacity.
  // Failed provider calls remain charged to the local request budget.
  const reserve=(prefix,daily,monthly)=>{
   const day=new Date().toISOString().slice(0,10),key=prefix+day,pattern=prefix+day.slice(0,7)+'-%';
   return env.AI_QUOTA.prepare('INSERT INTO ai_daily_usage(day,calls) SELECT ?,1 WHERE (SELECT COALESCE(SUM(calls),0) FROM ai_daily_usage WHERE day LIKE ?) < ? ON CONFLICT(day) DO UPDATE SET calls=calls+1 WHERE calls < ? RETURNING calls').bind(key,pattern,monthly,daily).first();
  };
  if(path==='/transcribe'){
   if(!audio)return json({error:'audio_unavailable'},503);
   const mime=(req.headers.get('Content-Type')||'').split(';')[0].toLowerCase(),ext=AUDIO_TYPES.get(mime);
   if(!ext||req.headers.get('X-Bilvion-Consent')!=='true'||Number(req.headers.get('Content-Length')||0)>AUDIO_MAX_BYTES)return json({error:'invalid_input'},400);
   try{
    const ip=req.headers.get('CF-Connecting-IP');if(!ip)return json({error:'unavailable'},503);
    if(!(await env.RATE.limit({key:'audio:'+ip})).success)return json({error:'rate_limit',retryAfter:60},429);
    const reader=req.body?.getReader();if(!reader)throw Error();
    let n=0;const parts=[];while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>AUDIO_MAX_BYTES){await reader.cancel();return json({error:'too_large'},413)}parts.push(value);}
    if(n<64)return json({error:'invalid_input'},400);
    // Audio has an independent, conservative daily budget. No recordings, transcripts or IPs are saved in D1.
    const reservation=await reserve('audio:',audioCap,audioMonth);
    if(!reservation)return json({error:'daily_limit'},429);
    const body=new FormData();body.append('file',new Blob(parts,{type:mime}),'lecture.'+ext);body.append('model','gpt-transcribe');body.append('response_format','json');
    const r=await fetcher('https://api.openai.com/v1/audio/transcriptions',{method:'POST',redirect:'error',signal:AbortSignal.timeout(85000),headers:{Authorization:'Bearer '+env.OPENAI_API_KEY},body});
    if(!r.ok)return json({error:'provider_error'},502);
    const out=await r.json();if(typeof out.text!=='string'||!out.text.trim()||out.text.length>100000)return json({error:'incomplete'},502);
    return json({text:out.text,engine:'cloud-transcription'});
   }catch{return json({error:'unavailable'},503)}
  }
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||'')||Number(req.headers.get('Content-Length')||0)>(path==='/chat'?CHAT_MAX_BYTES:path==='/oral'?ORAL_MAX_BYTES:MAX_BYTES))return json({error:'invalid_input'},400);
  let body,p,image=null;
  try{
   const reader=req.body?.getReader();if(!reader)throw Error();
   const chunks=[];let length=0;
   while(true){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>(path==='/chat'?CHAT_MAX_BYTES:path==='/oral'?ORAL_MAX_BYTES:MAX_BYTES)){await reader.cancel();return json({error:'too_large'},413)}chunks.push(value);}
   const bytes=new Uint8Array(length);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
   body=JSON.parse(new TextDecoder().decode(bytes));if(body.consent!==true)throw Error();if(path==='/study')p=prepare(body);else if(path==='/oral')p=prepareOral(body);else if(path==='/chat'){p=prepareTutor({...body,provider:'cloud'});image=validateAssistantImage(body.image);if(image&&env.AI_VISION_ENABLED!=='true')return json({error:'vision_unavailable'},503);}else if(!['unsafe','inaccurate','other'].includes(body.reason)||typeof body.excerpt!=='string'||!body.excerpt.trim()||body.excerpt.length>1500)throw Error();
  }catch{return json({error:'invalid_input'},400)}
  // Origin is not authentication. Anonymous users get a conservative per-IP
  // throttle plus a single atomic global daily reservation before any inference.
  // IP is used transiently by the edge binding; no IP/prompt stored in D1.
  try{
   const ip=req.headers.get('CF-Connecting-IP');if(!ip)return json({error:'unavailable'},503);
   if(!(await env.RATE.limit({key:(path==='/report'?'report:':'study:')+ip})).success)return json({error:'rate_limit',retryAfter:60},429);
   const key=new Date().toISOString().slice(0,10);
   if(path==='/report'){
    // One bounded insert, atomic capped daily count. No IP or source included.
    const report=await env.AI_QUOTA.prepare('INSERT INTO ai_reports(day, reason, excerpt, created) SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM ai_reports WHERE day = ?) < 50 RETURNING id').bind(key,body.reason,body.excerpt.trim(),Date.now(),key).first();
    return report?json({received:true}):json({error:'daily_limit'},429);
   }
   const reserved=await reserve('',cap,monthlyCap);
   if(!reserved)return json({error:'daily_limit'},429);
   const safe=async input=>{
    const response=await fetcher('https://api.openai.com/v1/moderations',{method:'POST',redirect:'error',signal:AbortSignal.timeout(12000),headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'omni-moderation-latest',input})});
    if(!response.ok)throw Error('moderation');
    const data=await response.json();if(typeof data?.results?.[0]?.flagged!=='boolean')throw Error('moderation');return !data.results[0].flagged;
   };
   if(!await safe(image?[{type:'text',text:p.source},{type:'image_url',image_url:{url:image}}]:p.source))return json({error:'content_restricted'},422);
   const res=await fetcher('https://api.openai.com/v1/responses',{method:'POST',redirect:'error',signal:AbortSignal.timeout(55000),headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:path==='/chat'||path==='/oral'?model:'gpt-4.1-mini',...((path==='/chat'||path==='/oral')&&model==='gpt-6.2-sol'?{reasoning:{effort:'low'}}:{}),instructions:p.instructions,input:image?[{role:'user',content:[{type:'input_text',text:p.input},{type:'input_image',image_url:image,detail:'high'}]}]:p.input,text:{format:{type:'json_schema',name:path==='/chat'?'bilvion_chat':path==='/oral'?'bilvion_oral':'bilvion_study',strict:true,schema:path==='/chat'?tutorSchema:path==='/oral'?p.schema:schema}},max_output_tokens:path==='/chat'?2200:path==='/oral'?1800:1300,store:false})});
   if(!res.ok)return json({error:res.status===429?'provider_limit':'provider_error'},502);
   const raw=await res.json();if(raw.status!=='completed')return json({error:'incomplete'},502);
   const output=(raw.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('');
   const result=path==='/chat'?validateTutor(JSON.parse(output),'cloud'):path==='/oral'?validateOral(JSON.parse(output),p):validate(JSON.parse(output),p);
   if(!await safe(JSON.stringify(result)))return json({error:'content_restricted'},422);
   return json({result,engine:'cloud'});
  }catch{return json({error:'unavailable'},503)}
 }};
}
export default makeGateway();
