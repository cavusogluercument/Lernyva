import {test} from 'node:test';import assert from 'node:assert/strict';
import {prepare,validate,normalizeGateway,localStudy} from '../native/android-ai-core.mjs';
import {makeGateway} from '../../worker/mobile-ai.mjs';
const source='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışığı soğurur.';
const result={summary:[{text:'Işık enerjisi dönüşür.',evidence:'Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür.'}],cards:[{question:'Klorofil ne yapar?',answer:'Işığı soğurur.',evidence:'Klorofil ışığı soğurur.'}]};
const input={mode:'source',text:source,consent:true};
const request=(body=input,origin='https://localhost')=>new Request('https://gateway.invalid/study',{method:'POST',headers:{'Origin':origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.10'},body:JSON.stringify(body)});
test('AI protocol rejects fabricated source citations, oversized and invalid input',()=>{
 const p=prepare(input);assert.deepEqual(validate(result,p),result);
 assert.throws(()=>validate({...result,cards:[{...result.cards[0],evidence:'not in source at all'}]},p),/alıntısı/);
 assert.throws(()=>prepare({...input,text:'x'.repeat(2801)}));
 assert.throws(()=>prepare({mode:'plan',text:'exam',minutes:5}));
 assert.throws(()=>normalizeGateway('http://insecure.invalid'));
 assert.throws(()=>normalizeGateway('https://example.com/secret'));
 assert.equal(normalizeGateway('https://example.com'),'https://example.com');
});
test('public gateway fails closed and applies consent, throttle, global reservation and validation',async()=>{
 let calls=0,quota=0,throttle=true,providerResult=result;
 const fetcher=async(url,opt)=>{if(url.endsWith('/moderations'))return Response.json({results:[{flagged:false}]});calls++;assert.equal(url,'https://api.openai.com/v1/responses');const b=JSON.parse(opt.body);assert.equal(b.store,false);assert.equal(b.max_output_tokens,1300);assert.equal(opt.redirect,'error');return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(providerResult)}]}]})};
 const gateway=makeGateway(fetcher);
 const env={AI_ENABLED:'true',DAILY_LIMIT:'2',OPENAI_API_KEY:'test-only-not-a-real-key',RATE:{limit:async()=>({success:throttle})},AI_QUOTA:{prepare:sql=>{assert.match(sql,/WHERE calls < \? RETURNING calls/);return {bind:(_,cap)=>({first:async()=>quota<cap?{calls:++quota}:null})}}}};
 assert.equal((await gateway.fetch(request(),{})).status,503);
 assert.equal((await gateway.fetch(request(input,'https://other.invalid'),env)).status,403);
 assert.equal((await gateway.fetch(request({...input,consent:false}),env)).status,400);
 throttle=false;assert.equal((await gateway.fetch(request(),env)).status,429);throttle=true;
 assert.equal(calls,0);let ok=await gateway.fetch(request(),env);assert.equal(ok.status,200);assert.deepEqual((await ok.json()).result,result);
 providerResult={...result,cards:[{...result.cards[0],evidence:'fabricated evidence'}]};
 assert.equal((await gateway.fetch(request(),env)).status,503);
 assert.equal((await gateway.fetch(request(),env)).status,429);assert.equal(calls,2);assert.equal(quota,2);
});
test('flagged input stops inference; reports require consent and store bounded generated excerpts only',async()=>{
 let inference=0,reportArgs;
 const gateway=makeGateway(async(url)=>{if(url.endsWith('/moderations'))return Response.json({results:[{flagged:true}]});inference++;throw Error('unexpected')});
 const env={AI_ENABLED:'true',DAILY_LIMIT:'2',OPENAI_API_KEY:'test-only',RATE:{limit:async()=>({success:true})},AI_QUOTA:{prepare:sql=>({bind:(...args)=>({first:async()=>{if(sql.includes('ai_reports')){reportArgs=args;return {id:1}}return {calls:1}}})})}};
 assert.equal((await gateway.fetch(request(),env)).status,422);assert.equal(inference,0);
 const report=(body)=>new Request('https://gateway.invalid/report',{method:'POST',headers:{'Origin':'https://localhost','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.10'},body:JSON.stringify(body)});
 assert.equal((await gateway.fetch(report({consent:false,reason:'unsafe',excerpt:'example'}),env)).status,400);
 assert.equal((await gateway.fetch(report({consent:true,reason:'unsafe',excerpt:'x'.repeat(1501)}),env)).status,400);
 const r=await gateway.fetch(report({consent:true,reason:'inaccurate',excerpt:'generated text'}),env);assert.equal(r.status,200);assert.equal((await r.json()).received,true);assert.equal(reportArgs[1],'inaccurate');assert.equal(reportArgs[2],'generated text');assert.ok(!reportArgs.includes('192.0.2.10'));
});

test('offline CPU NLP: extracts evidence, creates cloze, retrieves or abstains',()=>{
 const text='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışık enerjisini soğurur. Bitkilerin yapraklarında kloroplast bulunur.';
 const r=localStudy({mode:'source',text});assert.ok(r.summary.length&&r.cards.length);for(const x of [...r.summary,...r.cards])assert.ok(text.includes(x.evidence));assert.ok(r.cards.every(x=>x.question.includes('____')&&x.evidence.includes(x.answer)));
 const found=localStudy({mode:'question',text,question:'Klorofil ışık enerjisi'});assert.ok(found.summary.some(x=>x.text.startsWith('Klorofil')));
 assert.equal(localStudy({mode:'question',text,question:'Volkan lav patlama'}).noMatch,true);
 assert.throws(()=>localStudy({mode:'source',text:'a'.repeat(12001)}));
});
test('offline adaptive schedule is bounded and prioritizes weak topics at every duration',()=>{
 for(let minutes=10;minutes<=480;minutes++){const r=localStudy({mode:'plan',text:'Normal konu, eksik konu, zor konu, diğer',minutes});assert.equal(r.summary.reduce((sum,x)=>sum+x.minutes,0),minutes);assert.ok(r.summary[0].title.includes('eksik'));assert.ok(r.summary.filter(x=>!x.break).every(x=>x.minutes>=5));}
});

test('active recall preserves source and provides a bounded, unique answer set',async()=>{
 const {localQuiz}=await import('../native/android-ai-core.mjs');
 const text='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışığı soğurur ve enerjiyi aktarır. Kloroplast bitki hücrelerinde bulunur. Glikoz enerji depolar ve metabolizmada kullanılır.';
 const quiz=localQuiz({text,count:8});
 assert.ok(quiz.length>=3&&quiz.length<=8);
 assert.equal(new Set(quiz.map(x=>x.answer)).size,quiz.length);
 for(const q of quiz){assert.ok(text.includes(q.evidence));assert.equal(q.question.replace('____',q.answer),q.evidence);}
 assert.throws(()=>localQuiz({text:'short'}));
});
test('grounded generation retrieves first, abstains on irrelevant questions and validates exact evidence',async()=>{
 const {prepareGroundedQuestion,validateGroundedQuestion}=await import('../native/android-ai-core.mjs');
 const text='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışık enerjisini soğurur.';
 const p=prepareGroundedQuestion({text,question:'Fotosentez enerji dönüşümü nedir?'});
 assert.ok(p.source.includes('Fotosentez'));
 assert.equal(prepareGroundedQuestion({text,question:'Volkan lav patlama'}),null);
 assert.throws(()=>validateGroundedQuestion({summary:[{text:'Uydurma',evidence:'uydurulmuş alıntı'}],cards:[]},p));
 assert.equal(validateGroundedQuestion({summary:[],cards:[]},p).noMatch,true);
 const quote='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür.';
 assert.equal(validateGroundedQuestion({summary:[{text:'Enerji dönüşümü',evidence:quote}],cards:[]},p).summary[0].evidence,quote);
});
test('local tutor bounds dialogue and refuses malformed model output',async()=>{
 const {prepareTutor,validateTutor}=await import('../native/android-ai-core.mjs');
 const history=Array.from({length:5},(_,i)=>({question:'Question '+i,answer:'Answer '+i}));
 const p=prepareTutor({question:'Explain photosynthesis',history,language:'en'});
 assert.equal(JSON.parse(p.input).previous.length,2);
 assert.ok(p.instructions.includes('English'));
 assert.throws(()=>prepareTutor({question:'x'.repeat(801)}));
 assert.throws(()=>validateTutor({answer:'',followups:[]}));
 assert.throws(()=>validateTutor({answer:'A',followups:['a','b','c']}));
 assert.deepEqual(validateTutor({answer:' A ',followups:[' B ']}),{answer:'A',followups:['B']});
});
