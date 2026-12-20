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

test('general chat preserves selected style, consent, bounded context, moderation and quota',async()=>{
 const {prepareTutor,validateTutor}=await import('../native/android-ai-core.mjs');
 const p=prepareTutor({question:'Bir Python fonksiyonu yaz',style:'write',provider:'cloud',history:Array.from({length:9},()=>({question:'Önceki soru',answer:'Önceki yanıt'}))});
 assert.equal(p.history.length,4);assert.match(p.instructions,/Bilvion Technology/);assert.match(p.instructions,/code/);
 assert.throws(()=>prepareTutor({question:'Merhaba',style:'unknown'}));
 assert.throws(()=>prepareTutor({question:'a'.repeat(2401),provider:'cloud'}));
 assert.equal(validateTutor({answer:'a'.repeat(3000),followups:[]},'cloud').answer.length,3000);
 let moderation=0,model=0,quota=0;const answer={answer:'def greet(name): return "Merhaba " + name',followups:['Bir örnek ister misin?']};
 const gate=makeGateway(async(url,opt)=>{
  const payload=JSON.parse(opt.body);
  if(url.includes('/moderations')){moderation++;assert.ok(payload.input);return Response.json({results:[{flagged:false}]})}
  model++;assert.equal(payload.text.format.name,'bilvion_chat');assert.equal(payload.store,false);assert.match(payload.input,/Python/);
  return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(answer)}]}]})
 });
 const env={AI_ENABLED:'true',DAILY_LIMIT:'1',OPENAI_API_KEY:'test-only',RATE:{limit:async()=>({success:true})},AI_QUOTA:{prepare:()=>({bind:()=>({first:async()=>++quota===1?{calls:1}:null})})}};
 const chat=(consent)=>new Request('https://gateway.invalid/chat',{method:'POST',headers:{Origin:'https://localhost','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify({question:p.question,style:p.style,history:p.history,consent})});
 assert.equal((await gate.fetch(chat(false),env)).status,400);
 const response=await gate.fetch(chat(true),env);assert.equal(response.status,200);assert.deepEqual((await response.json()).result,answer);assert.equal(moderation,2);assert.equal(model,1);
 assert.equal((await gate.fetch(chat(true),env)).status,429);
});

test('photo questions reject remote URLs, require explicit vision enablement, and moderate image and text',async()=>{
 const {validateAssistantImage}=await import('../native/android-ai-core.mjs');
 const image='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==';
 assert.equal(validateAssistantImage(image),image);assert.throws(()=>validateAssistantImage('https://example.invalid/a.jpg'));assert.throws(()=>validateAssistantImage('data:image/jpeg;base64,/9j/xxxx'));
 let moderated=0,generated=0;
 const gate=makeGateway(async(url,opt)=>{const p=JSON.parse(opt.body);if(url.endsWith('/moderations')){moderated++;if(moderated===1)assert.equal(p.input[1].image_url.url,image);return Response.json({results:[{flagged:false}]})}
 generated++;assert.equal(p.input[0].content[1].image_url,image);assert.equal(p.input[0].content[1].type,'input_image');return Response.json({status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify({answer:'Test çözümü',followups:[]})}]}]})});
 const env={AI_ENABLED:'true',DAILY_LIMIT:'10',OPENAI_API_KEY:'test-only',RATE:{limit:async()=>({success:true})},AI_QUOTA:{prepare:()=>({bind:()=>({first:async()=>({calls:1})})})}};
 const request=()=>new Request('https://gateway.invalid/chat',{method:'POST',headers:{Origin:'https://localhost','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify({question:'Bu soruyu çöz',style:'explain',consent:true,image})});
 assert.equal((await gate.fetch(request(),env)).status,503);assert.equal(generated,0);
 const response=await gate.fetch(request(),{...env,AI_VISION_ENABLED:'true'});assert.equal(response.status,200);assert.equal(generated,1);assert.equal(moderated,2);
});

 test('tutor learning modes retain bounded input and educational safeguards',async()=>{
 const {prepareTutor}=await import('../native/android-ai-core.mjs');
 for(const style of ['caseStudy','recall','exam']){const p=prepareTutor({question:'Practice biology',style,language:'en'});assert.equal(p.style,style);assert.match(p.instructions,/one .*question at a time/);assert.match(p.instructions,/state uncertainty/);}
 assert.match(prepareTutor({question:'Practice biology',style:'exam'}).instructions,/accuracy 40/);
 assert.throws(()=>prepareTutor({question:'Practice biology',style:'unknown'}));
 });

test('local library search matches Turkish title and text without changing sources',async()=>{
 const {searchStudySources}=await import('../native/android-ai-core.mjs');
 const rows=[{id:1,title:'IŞIK',text:'Fotosentez sırasında ışık enerjisi kullanılır ve dönüşür.'},{id:2,title:'Biyoloji',text:'Fotosentez sırasında ışık enerjisi kullanılır ve dönüşür.'}];
 assert.deepEqual(searchStudySources(rows,'ışık fotosentez').map(x=>x.id),[1,2]);assert.deepEqual(searchStudySources(rows,'volkan'),[]);assert.equal(searchStudySources(rows,'').length,2);
});
