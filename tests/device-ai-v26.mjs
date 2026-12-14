import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx=vm.createContext({Date,Math,JSON});vm.runInContext(fs.readFileSync('web/viva-core.js','utf8'),ctx);vm.runInContext(fs.readFileSync('web/voice-core.js','utf8'),ctx);
const D=vm.runInContext(fs.readFileSync('web/device-ai-core.js','utf8')+'\nBILVIONDeviceAI',ctx);
for(const device of [false,true])for(const cloud of [false,true])for(const consent of [false,true]){assert.equal(D.resolve('auto',{device,cloud,consent}),device?'device':cloud&&consent?'ai':'local');assert.equal(D.resolve('device',{device,cloud,consent}),device?'device':null);assert.equal(D.resolve('ai',{device,cloud,consent}),cloud&&consent?'ai':null)}
assert.equal(D.idFor('small',true),'Qwen2.5-0.5B-Instruct-q4f16_1-MLC');assert.equal(D.idFor('balanced',false),'Qwen2.5-1.5B-Instruct-q4f32_1-MLC');assert.equal(D.idFor('untrusted',true),null);
const q=vm.runInContext("BILVIONViva.canonical({question:'Bir konuyu açıkla.',answer:'Kaynakta açıklanan doğru bilgi. Bir ikinci kaynak cümlesi.',evidence:'Bu cümle kanıttır.',topic:'Test'})",ctx);
const turns=[{question:q.question,answer:'Bu konuya ait bir yanıt.'}];
let p=D.build(q,turns,'assess','coach');assert.ok(p.choices.length);assert.ok(p.messages[0].content.includes('talimat')||p.messages[0].content.includes('komut'));assert.equal(p.schema.properties.ratings.minItems,4);
let r=D.validate({model:D.idFor('small',true),text:JSON.stringify({kind:'assess',message:'Kaynağa göre iyi.',quote:p.choices[0],ratings:[4,3,2,4]})},p);assert.equal(r.model,D.idFor('small',true));
assert.throws(()=>D.validate({text:JSON.stringify({kind:'assess',message:'x',quote:'uydurulmuş',ratings:[4,4,4,4]})},p));assert.throws(()=>D.validate({text:'not-json'},p));
let f=D.build(q,turns,'followup','clinical');assert.equal(f.schema.properties.ratings.maxItems,0);assert.throws(()=>D.validate({text:JSON.stringify({kind:'followup',message:'x',quote:f.choices[0],ratings:[4,4,4,4]})},f));
assert.throws(()=>D.build({...q,answer:'x'.repeat(3500),evidence:'z'.repeat(2000)},[{question:q.question,answer:'a'.repeat(2500)}],'assess','coach'),/çok uzun/);
let record=vm.runInContext('BILVIONVoice',ctx).record({qid:q.id,turns,method:'device',model:r.model,ratings:r.ratings,feedback:r.message,quote:r.quote},q);assert.equal(record.method,'device');assert.equal(record.model,r.model);assert.equal(vm.runInContext('BILVIONVoice',ctx).score(record),83);
console.log('PASS Hybrid routing matrix, device-only privacy, source evidence constraint, scores, context bounds and model attribution');
// Boot the actual compiled WebLLM vendor worker, without pretending that Node has a GPU.
const replies=[];globalThis.self={postMessage:m=>replies.push(m)};
try{await import('../web/device-ai-worker.mjs');assert.equal(typeof self.onmessage,'function');await self.onmessage({data:{rid:'deny',op:'load',model:'not-allowlisted'}});assert.equal(replies.at(-1).ok,false);assert.match(replies.at(-1).error,/Model/);await self.onmessage({data:{rid:'no-model',op:'chat',messages:[],schema:{}}});assert.equal(replies.at(-1).ok,false);assert.match(replies.at(-1).error,/modeli yükle/);await self.onmessage({data:{rid:'release',op:'unload'}});assert.ok(replies.at(-1).value.released)}finally{delete globalThis.self}
console.log('PASS actual bundled WebLLM worker import, allowlist, no-model guard and resource release (no real GPU)');
const sourceStudy="Ribozomlar protein sentezinde görev alır. Mitokondri enerji üretiminde rol oynar. Hücre çekirdeği genetik materyali barındırır.";
const pStudy=D.studyBuild(sourceStudy,'Biyoloji');assert.equal(pStudy.sources.length,3);const draft=D.studyValidate({model:D.idFor('small',true),text:JSON.stringify({summary:[{text:'Ribozom protein sentezler.',sourceId:'S1'}],questions:[{question:'Protein sentezinde hangi yapı görev alır?',sourceId:'S1'}]})},pStudy);assert.equal(draft.questions[0].evidence,'Ribozomlar protein sentezinde görev alır.');assert.throws(()=>D.studyValidate({text:JSON.stringify({summary:[{text:'x',sourceId:'S99'}],questions:[{question:'y',sourceId:'S1'}]})},pStudy));assert.throws(()=>D.studyBuild('x'.repeat(2801)));assert.ok(D.sourceChunks('word '.repeat(1500)).every(s=>s.length<=2800));console.log('PASS local source workshop: bounded excerpts, actual evidence IDs, grounded answers and invalid-source rejection');
