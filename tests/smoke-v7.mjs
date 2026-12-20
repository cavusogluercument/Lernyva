import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const core=vm.runInNewContext(fs.readFileSync('web/core7.js','utf8')+'\nBILVIONCore7');
const state={sessions:[{day:'2026-12-13',minutes:25},{day:'2026-12-14',minutes:50}],blocks:[{date:'2026-12-13',duration:30,done:true}],attempts:[{created:new Date(2026,11,13,12).getTime(),results:[{topic:'Biology',result:'correct'},{topic:'Biology',result:'wrong'}]}],reviews:[{day:'2026-12-13'}],lessons:[]};
let r=core.compileReport(state,'2026-12-13','2026-12-13');assert.equal(r.focus,25);assert.equal(r.completed,30);assert.equal(r.questions,2);assert.equal(r.accuracy,50);assert.equal(r.topics[0].wrong,1);
assert.equal(core.compileReport(state,'2025-01-01','2025-01-02').accuracy,null);
assert.equal(core.csvCell('=HYPERLINK(1)'),'"\'=HYPERLINK(1)"');assert.equal(core.csvCell('name"quote'),'"name""quote"');
assert.equal(JSON.stringify(core.cleanPrefs(['c','bad','a','c'],['a','b','c'])),JSON.stringify(['c','a','b']));
let alerts=core.alerts({cards:[{due:'2026-12-13'}],blocks:[{id:'b',date:'2026-12-13',time:'18:00',title:'Study',done:false}],examDates:{Math:'2026-12-20'},mistakes:[{resolved:false}],sessions:state.sessions,goal:25},'2026-12-13');assert.equal(alerts.length,5);
console.log('PASS report range, metrics, notifications, safe CSV, layout normalization');
// Exercise the actual local source-only booklet engine without a DOM.
const source=fs.readFileSync('web/v7.js','utf8'),snippet=source.slice(source.indexOf('function sourceSentences7('),source.indexOf('function renderBooklet7('));
const engine=vm.runInNewContext('const norm=s=>String(s).trim().toLocaleLowerCase("tr-TR");const L7=(a,b)=>a;const shuffle4=a=>a;'+snippet+'\nbuildBooklet7');
const text=['Fotosentez kloroplastlarda gerçekleşen ışık enerjisinin kimyasal enerjiye dönüşümüdür.','Mitokondri hücrede oksidatif fosforilasyon yoluyla enerji üretiminde görevlidir.','Ribozomlar protein sentezinin yürütüldüğü hücresel yapılardır.','Lizozomlar hücre içindeki moleküllerin enzimlerle parçalanmasını sağlar.','Golgi aygıtı proteinleri düzenler ve salgı paketlerine yönlendirir.','Endoplazmik retikulum moleküllerin sentezinde ve taşınmasında rol oynar.','Hücre çekirdeği genetik materyali barındırır ve gen ifadesini düzenler.','Peroksizomlar belirli yağ asitlerinin yıkımında işlev görür.'].join('\n');
let b=engine(text,'Hücre biyolojisi',6,8,'mixed');assert.equal(b.summary.length,6);assert.ok(b.map.length>0);assert.ok(b.questions.length>=4);assert.ok(b.questions.every(q=>q.evidence.includes(q.answer)&&text.includes(q.evidence)));for(let q of b.questions.filter(q=>q.options)){assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer))}
console.log('PASS PDF booklet source grounding, summary, map, question answer and option validity');
const {default:worker}=await import('./fixture-worker.mjs');
const base='https://test.example';
const expectedVersion=fs.readFileSync('web/sw.js','utf8').match(/(?:bilvion-focus|lernyva)-v(\d+)/)[1];
for(const path of ['/','/app.js','/v7.js','/core7.js','/v15.js','/momentum-core.js','/v16.js','/atlas-core.js','/v18.js','/viva-core.js','/v19.js','/nexus-core.js','/v20.js','/sanctuary-core.js','/v21.js','/voyager-core.js','/v22.js','/voice-core.js','/device-ai-core.js','/v23.js','/v26.js','/synapse-core.js','/v27.js','/batch-core.js','/batch27.js','/ultra-core.js','/v29.js','/apex-core.js','/v30.js','/device-lab-core.js','/v31.js','/device-ai-worker.mjs','/sw.js','/lernyva-mark.svg','/pdf-compat.js','/pdf-worker-compat.mjs','/pdf.min.mjs','/manifest.webmanifest']){let r=await worker.fetch(new Request(base+path),{});assert.equal(r.status,200);assert.equal(r.headers.get('X-Bilvion-Asset'),expectedVersion)}
console.log('PASS static deployment assets and offline cache markers');
let saved=null, writes=0;
const DB={prepare(sql){return {bind(...args){return {first:async()=>saved?.owner===args[0]?{payload:saved.payload,updated:saved.updated}:null,run:async()=>{
 if(sql.startsWith('INSERT OR IGNORE INTO personal_backups')){if(saved)return {meta:{changes:0}};saved={owner:args[0],payload:args[1],updated:args[2]};writes++;return {meta:{changes:1}}}
 if(sql.startsWith('UPDATE personal_backups')){if(!saved||saved.owner!==args[2]||saved.updated!==args[3])return {meta:{changes:0}};saved={...saved,payload:args[0],updated:args[1]};writes++;return {meta:{changes:1}}}
 return {meta:{changes:0}}}}}}}};
const req=(user,method='GET',body,origin=base)=>new Request(base+'/api/backup',{method,headers:{...(user?{'x-bilvion-test-uid':user}:{}),Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
let data={format:'bilvion-focus-backup-v1',core:{tasks:[],cards:[],sessions:[]},learning:{},planner:{blocks:[]}};
let response=await worker.fetch(req(null),{DB});assert.equal(response.status,401);response=await worker.fetch(req('owner','POST',{backup:data,expected_updated:null},'https://other.example'),{DB});assert.equal(response.status,403);
response=await worker.fetch(req('owner','POST',{backup:data,expected_updated:null}),{DB});assert.equal(response.status,200);let v=(await response.json()).updated;
response=await worker.fetch(req('owner','POST',{backup:data,expected_updated:null}),{DB});assert.equal(response.status,409);
response=await worker.fetch(req('owner','POST',{backup:data,expected_updated:v}),{DB});assert.equal(response.status,200);assert.equal(writes,2);
response=await worker.fetch(req('other'),{DB});assert.equal((await response.json()).backup,null);
console.log('PASS backup authentication, cross-origin denial, version collision, owner update, cross-user isolation');
