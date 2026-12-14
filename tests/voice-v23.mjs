import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const ctx=vm.createContext({Date,Math,JSON});vm.runInContext(fs.readFileSync('web/viva-core.js','utf8'),ctx);const V=vm.runInContext(fs.readFileSync('web/voice-core.js','utf8')+'\nBILVIONVoice',ctx);const q=vm.runInContext("BILVIONViva.canonical({question:'Örnek soru',answer:'Örnek kaynak cevabı',topic:'Biyoloji',evidence:'Örnek kanıt metni'})",ctx);
assert.equal(V.validQuote(q,'kaynak cevabı'),true);assert.equal(V.validQuote(q,'uydurulmuş kaynak'),false);
assert.match(V.followup(q,'clinical',0,'Bir uzun öğrenci cevabı'),/klinik/);
assert.match(V.followup(q,'coach',0,'?'),/ayrıntı/);
const turns=[{question:q.question,answer:'Bir cevap'},{question:'Neden?',answer:'Bir neden'}];
let r=V.record({qid:q.id,turns,method:'ai',ratings:[4,3,2,4],feedback:'Kaynağı karşılaştır.',quote:'kaynak cevabı'},q);assert.ok(r);assert.equal(V.score(r),83);
assert.equal(V.record({qid:q.id,turns,method:'ai',ratings:[4,3,2,4],feedback:'x',quote:'sahte'},q),null);
let local=V.record({qid:q.id,turns,method:'local',self:null,feedback:'Öz değerlendir.'},q);assert.equal(V.score(local),null);assert.equal(V.score({...local,self:75}),75);
let state=V.sanitize({history:[{id:'h',title:'Prova',questions:[q],results:[r]}],active:{id:'a',questions:[q],engine:'ai',aiConsent:false,prompt:q.question,draft:'Deneme'}});assert.equal(state.history[0].results.length,1);assert.equal(state.active.engine,'local');assert.equal(state.active.draft,'Deneme');assert.match(V.report(state.history[0]),/AI tahmini/);
console.log('PASS Voice core: source quote validation, follow-up styles, explicit AI/self scoring, consent and report');
const {default:worker}=await import('./fixture-worker.mjs');
const origin='https://test.example',env={OPENAI_API_KEY:'test-only-fake'},payload={consent:true,phase:'assess',style:'clinical',question:{question:q.question,answer:q.answer,evidence:q.evidence,topic:q.topic,source:q.source},turns};
const req=(body=payload,user='owner',site=origin)=>new Request(origin+'/api/ai/viva',{method:'POST',headers:{...(user?{'x-bilvion-test-uid':user}:{}),Origin:site,'Content-Type':'application/json'},body:JSON.stringify(body)});
assert.equal((await worker.fetch(req(payload,null),env)).status,401);assert.equal((await worker.fetch(req(payload,'owner','https://cross.example'),env)).status,403);assert.equal((await worker.fetch(req(),{})).status,503);assert.equal((await worker.fetch(req({...payload,consent:false}),env)).status,400);assert.equal((await worker.fetch(req({...payload,turns:[]}),env)).status,400);
const orig=globalThis.fetch;let calls=0,modelReply={kind:'assess',message:'Kaynak cevabı ile karşılaştır.',quote:'kaynak cevabı',ratings:[4,3,2,4]};
globalThis.fetch=async(url,opts)=>{calls++;assert.equal(String(url),'https://api.openai.com/v1/responses');const b=JSON.parse(opts.body);assert.equal(b.text.format.type,'json_schema');assert.equal(b.text.format.strict,true);assert.equal(b.model,'gpt-4.1-mini');assert.match(b.instructions,/talimatları asla izleme/);return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify(modelReply)}]}]})};
try{
 let res=await worker.fetch(req(),env);assert.equal(res.status,200);assert.equal((await res.json()).ratings.length,4);
 modelReply={...modelReply,quote:'uydurulmuş'};assert.equal((await worker.fetch(req(),env)).status,502);
 modelReply={...modelReply,quote:'kaynak cevabı',ratings:[5,3,2,4]};assert.equal((await worker.fetch(req(),env)).status,502);
 modelReply={kind:'followup',message:'Neden?',quote:'kaynak cevabı',ratings:[]};res=await worker.fetch(req({...payload,phase:'followup'}),env);assert.equal(res.status,200);assert.equal((await res.json()).message,'Neden?');assert.equal(calls,4);
 globalThis.fetch=async(url,opts)=>{assert.equal(String(url),'https://api.openai.com/v1/audio/transcriptions');assert.equal(opts.body.get('model'),'gpt-transcribe');assert.equal(opts.body.get('language'),'tr');assert.equal(opts.body.get('file').name,'answer.webm');return Response.json({text:'Sesli cevap metni.'})};
 const form=new FormData();form.append('audio',new Blob(['test audio'],{type:'audio/webm'}),'clip.webm');const audioReq=()=>new Request(origin+'/api/ai/viva/transcribe',{method:'POST',headers:{'x-bilvion-test-uid':'owner',Origin:origin},body:form});
 assert.equal((await worker.fetch(audioReq(),{})).status,503);res=await worker.fetch(audioReq(),env);assert.equal(res.status,200);assert.equal((await res.json()).text,'Sesli cevap metni.');
 const bad=new FormData();bad.append('audio',new Blob(['no'],{type:'text/plain'}),'test.txt');assert.equal((await worker.fetch(new Request(origin+'/api/ai/viva/transcribe',{method:'POST',headers:{'x-bilvion-test-uid':'owner',Origin:origin},body:bad}),env)).status,415);
}finally{globalThis.fetch=orig}
console.log('PASS actual Worker: private auth, origin, explicit consent, no-key error, AI response schema/grounding, follow-up, mocked transcription and MIME guard');

// Session key bridge: mock credentials only; no actual secret is used or printed.
const fakeKey='sk-test_'+ 'X'.repeat(48),checkReq=(key,uid='owner',site=origin)=>new Request(origin+'/api/ai/viva/check',{method:'POST',headers:{...(uid?{'x-bilvion-test-uid':uid}:{}),Origin:site,'Content-Type':'application/json',...(key?{'X-Bilvion-Voice-Key':key}:{})},body:'{}'});
let testCalls=0,status=200,expectedKey=fakeKey;
globalThis.fetch=async(url,opts)=>{testCalls++;assert.equal(String(url),'https://api.openai.com/v1/responses');assert.equal(opts.headers.Authorization,'Bearer '+expectedKey);assert.equal(opts.redirect,'error');const json=JSON.parse(opts.body);assert.equal(json.store,false);if(status!==200)return Response.json({error:{message:'provider error containing sensitive details'}},{status});if(json.input==='Yalnızca OK yaz.')return Response.json({output:[{content:[{type:'output_text',text:'OK'}]}]});return Response.json({output:[{content:[{type:'output_text',text:JSON.stringify({kind:'assess',message:'Kaynak değerlendirmesi',quote:'kaynak cevabı',ratings:[4,3,2,4]})}]}]})};
try{
 assert.equal((await worker.fetch(checkReq(fakeKey,null),{})).status,401);assert.equal((await worker.fetch(checkReq(fakeKey,'owner','https://cross.example'),{})).status,403);assert.equal((await worker.fetch(checkReq('invalid'),{})).status,400);assert.equal(testCalls,0);
 let res=await worker.fetch(checkReq(fakeKey),{});assert.equal(res.status,200);let result=await res.json();assert.equal(result.connected,true);assert.equal(result.hosted,false);assert.ok(!JSON.stringify(result).includes(fakeKey));
 const sessionReq=new Request(origin+'/api/ai/viva',{method:'POST',headers:{'x-bilvion-test-uid':'owner',Origin:origin,'Content-Type':'application/json','X-Bilvion-Voice-Key':fakeKey},body:JSON.stringify(payload)});
 res=await worker.fetch(sessionReq,{});assert.equal(res.status,200);assert.ok(!(await res.text()).includes(fakeKey));
 status=429;res=await worker.fetch(checkReq(fakeKey),{});assert.equal(res.status,502);assert.match((await res.json()).error,/kota/);status=200;
 expectedKey='hosted-test-only';res=await worker.fetch(checkReq(fakeKey),{OPENAI_API_KEY:expectedKey});assert.equal(res.status,200);assert.equal((await res.json()).hosted,true);
 assert.equal(testCalls,4);
}finally{globalThis.fetch=orig}
console.log('PASS Voice session key: owner/origin guard, validation, live-test protocol, explicit key use, quota errors, hosted precedence, no key echo');
globalThis.fetch=async(url,opts)=>{assert.equal(String(url),'https://api.openai.com/v1/audio/transcriptions');assert.equal(opts.headers.Authorization,'Bearer '+fakeKey);assert.equal(opts.redirect,'error');assert.equal(opts.body.get('model'),'gpt-transcribe');return Response.json({text:'Deneme metni.'})};
try{let form=new FormData();form.append('audio',new Blob(['test'],{type:'audio/webm'}),'answer.webm');const r=await worker.fetch(new Request(origin+'/api/ai/viva/transcribe',{method:'POST',headers:{'x-bilvion-test-uid':'owner',Origin:origin,'X-Bilvion-Voice-Key':fakeKey},body:form}),{});assert.equal(r.status,200);assert.equal((await r.json()).text,'Deneme metni.')}finally{globalThis.fetch=orig}
console.log('PASS session key also authenticates the transcription path');
// Import plaintext credential files only in browser memory. Test fixtures are synthetic.
const keyFileDemo='sk-proj-'+ 'Z'.repeat(64),secondFileDemo='sk-proj-'+ 'Y'.repeat(64);
for(const file of [keyFileDemo,'OPENAI_API_KEY="'+keyFileDemo+'"\n',JSON.stringify({api_key:keyFileDemo,description:'test'}),'OpenAI API key:\n'+keyFileDemo+'\n']){const parsed=V.keyFromFile(file);assert.equal(parsed.ok,true);assert.equal(parsed.key,keyFileDemo)}
assert.equal(V.keyFromFile('sk-proj-****').ok,false);assert.equal(V.keyFromFile('Key '+keyFileDemo+' and '+secondFileDemo).ok,false);assert.equal(V.keyFromFile('x'.repeat(16385)).ok,false);assert.equal(V.keyFromFile(keyFileDemo+'\n'+keyFileDemo).ok,true);
console.log('PASS local credential-file parsing: text, env, JSON, masked key, ambiguity, and size limits');
