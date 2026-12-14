// Dedicated browser worker. All learner prompts are passed to the local inference engine,
// not to a remote chat endpoint. Only the selected, allowlisted model artifacts are downloaded.
import { CreateMLCEngine, prebuiltAppConfig, hasModelInCache, deleteModelAllInfoInCache } from '@mlc-ai/web-llm';
const ids=new Set(['Qwen2.5-0.5B-Instruct-q4f16_1-MLC','Qwen2.5-0.5B-Instruct-q4f32_1-MLC','Qwen2.5-1.5B-Instruct-q4f16_1-MLC','Qwen2.5-1.5B-Instruct-q4f32_1-MLC']);
const appConfig={model_list:prebuiltAppConfig.model_list.filter(m=>ids.has(m.model_id)),cacheBackend:'cache'};
let engine=null,loaded='',busy=false;
const cleanError=e=>String(e?.message||e||'Yerel model işlemi başarısız').slice(0,380);
function send(rid,value){self.postMessage({rid,ok:true,value})}
self.onmessage=async({data:m})=>{
 const rid=m?.rid;if(typeof rid!=='string')return;
 if(busy){self.postMessage({rid,ok:false,error:'Yerel motor başka bir işlem yapıyor.'});return}
 busy=true;
 try{
  if(m.op==='cache'){if(!ids.has(m.model))throw Error('Model izinli değil.');send(rid,{cached:await hasModelInCache(m.model,appConfig)});return}
  if(m.op==='delete'){if(!ids.has(m.model))throw Error('Model izinli değil.');if(engine&&loaded===m.model){await engine.unload();engine=null;loaded=''}await deleteModelAllInfoInCache(m.model,appConfig);send(rid,{removed:true});return}
  if(m.op==='load'){
   if(!ids.has(m.model)||!appConfig.model_list.some(r=>r.model_id===m.model))throw Error('Model bu çalışma zamanında mevcut değil.');
   if(engine){await engine.unload();engine=null;loaded=''}
   let last=0;engine=await CreateMLCEngine(m.model,{appConfig,logLevel:'ERROR',initProgressCallback:p=>{const now=Date.now();if(now-last>=100||p.progress>=1){last=now;self.postMessage({rid,event:'progress',progress:Math.max(0,Math.min(1,Number(p.progress)||0)),text:String(p.text||'Model hazırlanıyor').slice(0,180)})}}});
   loaded=m.model;send(rid,{model:loaded});return
  }
  if(m.op==='unload'){if(engine)await engine.unload();engine=null;loaded='';send(rid,{released:true});return}
  if(m.op==='chat'){
   if(!engine||!loaded)throw Error('Önce cihaz içi modeli yükle.');
   if(!Array.isArray(m.messages)||m.messages.length!==2||m.messages.some(x=>!x||!['system','user'].includes(x.role)||typeof x.content!=='string'||x.content.length>9500)||!m.schema||typeof m.schema!=='object')throw Error('Yerel model girdisi geçersiz.');
   const start=performance.now();const res=await engine.chat.completions.create({messages:m.messages,temperature:.2,max_tokens:Math.min(450,Math.max(40,Number(m.maxTokens)||400)),stream:false,response_format:{type:'json_object',schema:JSON.stringify(m.schema)}});const elapsed=performance.now()-start;
   const text=res.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw Error('Yerel model metin üretmedi.');const usage=res.usage||{},extra=usage.extra||{},number=(n)=>typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null;
   send(rid,{text,model:loaded,metrics:{workerMs:number(elapsed),promptTokens:number(usage.prompt_tokens),completionTokens:number(usage.completion_tokens),decodeTokensPerSecond:number(extra.decode_tokens_per_s),prefillTokensPerSecond:number(extra.prefill_tokens_per_s),engineFirstTokenSeconds:number(extra.time_to_first_token_s)}});return
  }
  throw Error('Bilinmeyen yerel motor işlemi.')
 }catch(e){self.postMessage({rid,ok:false,error:cleanError(e)})}
 finally{busy=false}
};
