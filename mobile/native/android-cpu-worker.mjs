// Android-only CPU runtime: no WebGPU, remote inference, API key, or remote JS.
// Wllama 2.3.7 uses document.baseURI for resolving a packaged WASM path.
import {CPU_MODEL,cpuModel,qwenPrompt} from './android-cpu-core.mjs';
import {sha256} from './cpu-vendor/hash/sha2.js';
import {Wllama} from './cpu-vendor/wllama.js';
if(typeof self.document==='undefined')self.document={baseURI:self.location.href};
let model=CPU_MODEL,runtime=null,busy=false;
const url=new URL('./cpu-vendor/wllama.wasm',self.location.href).href;
const info=(rid,stage,progress)=>postMessage({rid,event:'progress',stage,progress:Math.max(0,Math.min(1,progress||0))});
const success=(rid,value)=>postMessage({rid,ok:true,value});
const fail=(rid,error)=>postMessage({rid,ok:false,error:String(error?.message||error).slice(0,380)});
const root=async()=>{if(!navigator.storage?.getDirectory)throw Error('Bu WebView özel model depolamasını desteklemiyor. Android System WebView bileşenini güncelle.');return (await navigator.storage.getDirectory()).getDirectoryHandle('bilvion-cpu-model-v1',{create:true})};
const existing=async dir=>{try{return await (await dir.getFileHandle(model.filename)).getFile()}catch(e){if(e.name==='NotFoundError')return null;throw e}};
const remove=async dir=>{try{await dir.removeEntry(model.filename)}catch(e){if(e.name!=='NotFoundError')throw e}};
const bytesHex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
async function verify(stream,rid,writer=null){
 const reader=stream.getReader(),digest=sha256.create();let bytes=0,last=0,header=new Uint8Array();
 try{
  while(true){
   const r=await reader.read();if(r.done)break;
   const chunk=r.value;if(!chunk?.length)continue;
   if(header.length<4){const n=new Uint8Array(Math.min(4,header.length+chunk.length));n.set(header);n.set(chunk.subarray(0,n.length-header.length),header.length);header=n;}
   if(bytes+chunk.length>model.size)throw Error('Model boyutu beklenenden büyük.');
   digest.update(chunk);if(writer)await writer.write(chunk,bytes);bytes+=chunk.length;
   if(Date.now()-last>200){last=Date.now();info(rid,writer?'transfer':'verify',bytes/model.size*.75);}
  }
 }finally{try{await reader.cancel()}catch{}reader.releaseLock()}
 if(bytes!==model.size||String.fromCharCode(...header)!=='GGUF'||bytesHex(digest.digest())!==model.sha256)throw Error('Model dosyası eksik veya SHA-256 doğrulanamadı. Doğru Qwen GGUF dosyasını tekrar seç.');
 return bytes;
}
async function writerFor(handle){
 if(handle.createSyncAccessHandle){
  const file=await handle.createSyncAccessHandle();
  try{file.truncate(0)}catch(e){file.close();throw e}
  return {write:async(bytes,at)=>{let off=0;while(off<bytes.length){const n=file.write(bytes.subarray(off),{at:at+off});if(n<=0)throw Error('Model depolaması yazılamadı.');off+=n}},close:async()=>{try{file.flush()}finally{file.close()}},abort:async()=>file.close()};
 }
 if(handle.createWritable){const file=await handle.createWritable();return {write:bytes=>file.write(bytes),close:()=>file.close(),abort:()=>file.abort()};}
 throw Error('Bu WebView model dosyasını yazamıyor. Android System WebView güncellemesi gerekli.');
}
async function cacheModel(dir,rid,file){
 if(file&&file.size!==model.size)throw Error('Yanlış model dosyası. Seçilen model: '+model.filename+' ('+model.size+' bayt).');
 const space=await navigator.storage.estimate?.();
 if(space?.quota&&space.quota-space.usage<model.size+32*1024*1024)throw Error('Model için depolama alanı yetersiz. Seçilen model için yeterli boş uygulama alanı aç.');
 await remove(dir);
 let response;
 if(!file){
  info(rid,'download',0);
  try{response=await fetch(model.url,{credentials:'omit',cache:'no-store',redirect:'follow'});if(!response.ok||!response.body)throw Error('HTTP '+response.status)}
  catch{throw Error('Model indirilemedi. İnternet/Wi-Fi bağlantısını kontrol et veya indirilen GGUF dosyasını seç. WebGPU gerekmez.')}
 }
 const handle=await dir.getFileHandle(model.filename,{create:true});const writer=await writerFor(handle);
 try{await verify(file?file.stream():response.body,rid,writer);await writer.close();return await handle.getFile()}
 catch(e){try{await writer.abort()}catch{}await remove(dir).catch(()=>{});throw e}
}
async function unload(){if(runtime){const old=runtime;runtime=null;await old.exit().catch(()=>{});}}
async function load(rid,file,offlineOnly,requested){
 await unload();model=cpuModel(requested||model.id);const dir=await root();let cached=file?null:await existing(dir),temporary=false;
 if(cached){
  try{if(cached.size!==model.size)throw Error('incomplete');await verify(cached.stream(),rid);}
  catch{await remove(dir);cached=null;}
 }
 if(!cached){
  if(offlineOnly)throw Error('Doğrulanmış model henüz cihazda yok. Bir kez indir veya GGUF dosyasını seç.');
  try{cached=await cacheModel(dir,rid,file)}
  catch(e){if(!file||!(/space|quota|depolama alanı/i.test(String(e?.message))))throw e;await verify(file.stream(),rid);cached=file;temporary=true;}
 }
 info(rid,'load',.78);
 // Single thread works with Android WebView's non-isolated origin. No GPU probe.
 runtime=new Wllama({'single-thread/wllama.wasm':url},{allowOffline:true,logger:{debug(){},log(){},warn(){},error(){}}});
 try{await runtime.loadModel([cached],{n_threads:1,n_ctx:3072,n_batch:128,offload_kqv:false,seed:123});}
 catch(e){await unload();throw Error('CPU model belleğe yüklenemedi. Diğer uygulamaları kapatıp tekrar dene. '+String(e.message||e).slice(0,120))}
 info(rid,'ready',1);return {model:model.id,bytes:cached.size,backend:'cpu-wasm',temporary};
}
async function chat(rid,data){
 if(!runtime?.isModelLoaded())throw Error('Önce yerel modeli hazırla.');
 // Wllama 2.3.x cannot reliably advance GBNF grammar state. Do not pretend
 // constrained generation worked: validate structured outputs, and for tutor
 // chat use the actual generated natural-language answer directly.
 const schema=data.schema||{},keys=Object.keys(schema.properties||{});
 const selfTest=keys.length===1&&keys[0]==='ok'&&schema.properties.ok?.enum?.includes(true);
 const tutor=keys.length===2&&keys.includes('answer')&&keys.includes('followups');
 const messages=data.messages.map(x=>({...x}));
 if(selfTest){messages[0].content='You are a math assistant. Reply only with the numeral, no explanation.';messages[1].content='2 + 2 = ?';}
 else if(tutor){
  // The small model struggles with long instructions and contradictory JSON directives.
  // Keep the existing safety guidance, but send a natural question rather than a JSON blob.
  let conversation;
  try{conversation=JSON.parse(messages[1].content)}catch{}
  if(typeof conversation?.question==='string'){
   const tr=messages[0].content.includes('Respond in Turkish');
   messages[0].content=tr?'Sen BILVION çalışma asistanısın. Türkçe, kısa ve doğru cevap ver. Bilmiyorsan söyle. Kaynak uydurma. Tıbbi, hukuki veya finansal kişisel tavsiye ve tehlikeli talimat verme.':'You are BILVION, a study tutor. Answer briefly and accurately in English. Admit uncertainty. Do not invent sources or supply personal medical, legal, financial or dangerous advice.';
   const styles={general:'',explain:'Explain step by step.',socratic:'Ask a guiding question instead of giving the answer immediately.',oral:'Ask one oral exam question at a time and give constructive feedback.',write:'Help draft, revise or analyze text and code.'};
   if(Object.hasOwn(styles,conversation.style))messages[0].content+=' '+styles[conversation.style];
   const previous=Array.isArray(conversation.previous)?conversation.previous.slice(-1):[];
   messages[1].content=(previous.length?(tr?'Önceki konuşma: ':'Previous conversation: ')+String(previous[0].question||'').slice(0,450)+' / '+String(previous[0].answer||'').slice(0,450)+'\n':'')+conversation.question;
  }else messages[0].content+=' Answer normally in plain text. Do not output JSON. Keep it concise.';
 }
 else messages[0].content+=' Return ONLY a valid JSON object matching this schema; no markdown, no extra text. '+JSON.stringify(schema);
 const prompt=qwenPrompt(messages,model),n=selfTest?16:Math.min(tutor?(model.id.startsWith('Qwen3-')?420:model.id.includes('1.5B')?300:180):512,Math.max(32,Math.floor(Number(data.maxTokens)||200)));
 const start=performance.now();let tokens,first=null,count=0,last=0;
 tokens=await runtime.tokenize(prompt,true);
 if(tokens.length+n>3000)throw Error('Kaynak CPU modelinin bağlam sınırını aşıyor. Daha kısa bir bölüm seç.');
 let complete=null;
 const text=await runtime.createCompletion(prompt,{nPredict:n,useCache:false,sampling:{temp:0.15,top_k:30,top_p:.9},onNewToken(_token,_piece,current,opts){count++;if(first===null)first=performance.now();if(Date.now()-last>400){last=Date.now();info(rid,'generate',Math.min(.99,count/n));}if(!tutor&&!selfTest){try{const candidate=JSON.parse(current.trim());if(candidate&&typeof candidate==='object'&&!Array.isArray(candidate)){complete=candidate;opts.abortSignal();}}catch{}}}});
 if(typeof text!=='string'||!text.trim())throw Error('CPU model metin üretemedi.');
 let parsed;
 if(selfTest){if(!/^4(?:[.\s]|$)/.test(text.trim()))throw Error('CPU model temel üretim testini geçemedi.');parsed={ok:true};}
 else if(tutor){const answer=text.replace(/<think>[\s\S]*?<\/think>/g,'').replace(/^\s*<\/think>\s*/,'').trim();if(!answer||answer.includes('<think>'))throw Error('Model doğrudan yanıt üretemedi.');parsed={answer:answer.slice(0,1800),followups:[]};}
 else {try{parsed=complete||JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw Error();}catch{throw Error('Model geçerli yapılandırılmış yanıtı tamamlayamadı. Daha kısa kaynak seç veya kaynak analizini kullan.');}}
 const output=JSON.stringify(parsed);
 const ms=performance.now()-start;return {text:output,model:model.id,metrics:{workerMs:ms,promptTokens:tokens.length,completionTokens:count,decodeTokensPerSecond:count*1000/Math.max(1,performance.now()-(first??start)),backend:'cpu-wasm'}};
}
self.onmessage=async ({data})=>{
 const rid=data?.rid;if(typeof rid!=='string')return;if(busy){fail(rid,'Yerel model başka bir işlem yapıyor.');return}busy=true;
 try{
  if(data.op==='load')success(rid,await load(rid,data.file,data.offlineOnly===true,data.model));
  else if(data.op==='chat')success(rid,await chat(rid,data));
  else if(data.op==='cache'){if(!runtime)model=cpuModel(data.model||model.id);else if(data.model&&data.model!==model.id)throw Error('Önce etkin modeli bellekten çıkar.');const file=await existing(await root());success(rid,{cached:file?.size===model.size,bytes:file?.size||0});}
  else if(data.op==='delete'){await unload();model=cpuModel(data.model||model.id);await remove(await root());success(rid,{removed:true});}
  else if(data.op==='unload'){await unload();success(rid,{released:true});}
  else throw Error('Bilinmeyen CPU model işlemi.');
 }catch(e){fail(rid,e)}finally{busy=false}
};
