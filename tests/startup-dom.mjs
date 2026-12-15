// Intentional synthetic DOM for initialization and event-level smoke tests; not a browser test.
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {pathToFileURL} from 'node:url';import path from 'node:path';
// Fail with diagnostics instead of waiting for the outer CI timeout.
const watchdog=setTimeout(()=>{console.error('Startup integration exceeded 120 seconds');console.error('Active resources:',process.getActiveResourcesInfo());process.exit(1);},120000);watchdog.unref();
const tree=JSON.parse(execFileSync('python',['tests/dom_fixture.py'],{encoding:'utf8',maxBuffer:10*1024*1024}));
const datasetKey=k=>k.slice(5).replace(/-([a-z])/g,(_,x)=>x.toUpperCase());
class Node{
 constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attrs={...attrs};this.childNodes=[];this.parentElement=null;this.style={setProperty(k,v){this[k]=v}};this.dataset={};for(let[k,v]of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[datasetKey(k)]=v;this.handlers={};this.checked=Object.hasOwn(attrs,'checked');this.disabled=Object.hasOwn(attrs,'disabled');this._value=attrs.value??undefined;this.files=[];this.selectionStart=0;this.selectionEnd=0;this.scrollTop=0}
 get children(){return this.childNodes.filter(x=>x instanceof Node)}get firstElementChild(){return this.children[0]||null}get firstChild(){return this.childNodes[0]||null}get id(){return this.attrs.id||''}set id(x){this.attrs.id=x}get className(){return this.attrs.class||''}set className(v){this.attrs.class=String(v)}get classList(){let node=this;return{contains(c){return node.className.split(/\s+/).includes(c)},add(...cs){let a=new Set(node.className.split(/\s+/).filter(Boolean));cs.forEach(c=>a.add(c));node.className=[...a].join(' ')},remove(...cs){node.className=node.className.split(/\s+/).filter(c=>!cs.includes(c)).join(' ')},toggle(c,f){let v=f===undefined?!this.contains(c):!!f;v?this.add(c):this.remove(c);return v}}}get textContent(){return this.childNodes.map(n=>n instanceof Node?n.textContent:String(n)).join('')}set textContent(v){this.replaceChildren(String(v??''))}get value(){if(this._value!==undefined)return String(this._value);if(this.tagName==='SELECT'){return this.children.find(n=>Object.hasOwn(n.attrs,'selected'))?.value??this.children[0]?.value??''}if(this.tagName==='OPTION')return this.textContent;return this.tagName==='TEXTAREA'?this.textContent:''}set value(v){this._value=String(v??'')}get options(){return this.children}get scrollHeight(){return 1}setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[datasetKey(k)]=String(v)}getAttribute(k){return this.attrs[k]??null}append(...nodes){for(let n of nodes){if(n instanceof Node){if(n.parentElement)n.parentElement.removeChild(n);n.parentElement=this}this.childNodes.push(n)}}prepend(...nodes){for(let n of [...nodes].reverse()){if(n instanceof Node){n.parentElement?.removeChild(n);n.parentElement=this}this.childNodes.unshift(n)}}replaceChildren(...nodes){for(let n of this.children)n.parentElement=null;this.childNodes=[];if(this.tagName==='SELECT')this._value=undefined;this.append(...nodes)}remove(){this.parentElement?.removeChild(this)}removeChild(n){let i=this.childNodes.indexOf(n);if(i>=0){this.childNodes.splice(i,1);n.parentElement=null}return n}insertBefore(n,ref){if(n.parentElement)n.parentElement.removeChild(n);let i=this.childNodes.indexOf(ref);if(i<0)return this.append(n);this.childNodes.splice(i,0,n);n.parentElement=this}add(o){this.append(o)}addEventListener(event,fn){(this.handlers[event]||=[]).push(fn)}dispatchEvent(e){e.target=this;this['on'+e.type]?.(e);for(let fn of this.handlers[e.type]||[])fn(e);return true}click(){if(!this.disabled)this.dispatchEvent({type:'click',target:this,preventDefault(){}})}focus(){document.activeElement=this}scrollIntoView(){}reset(){for(let n of this.querySelectorAll('input,select,textarea'))n.value=''}querySelectorAll(sel){return find(this,sel)}querySelector(sel){return find(this,sel)[0]||null}setRangeText(txt,start,end){this.value=this.value.slice(0,start)+txt+this.value.slice(end)}}
function build(obj){if(typeof obj==='string')return obj;let n=new Node(obj.tag,obj.attrs);n.append(...obj.children.map(build));return n}
let root=build(tree);
function flatten(n){const a=[],stack=[...n.children].reverse();while(stack.length){const c=stack.pop();a.push(c);const children=c.children;for(let i=children.length-1;i>=0;i--)stack.push(children[i]);}return a}
function findId(scope,id){const stack=[...scope.children].reverse();while(stack.length){const n=stack.pop();if(n.id===id)return n;const children=n.children;for(let i=children.length-1;i>=0;i--)stack.push(children[i]);}return null;}
function simple(n,s){if(s===':scope')return true;let ck=s.includes(':checked');if(ck&&!n.checked)return false;s=s.replace(':checked','');let attrs=[...s.matchAll(/\[([^=\]]+)(?:="([^"]*)")?\]/g)];for(let a of attrs){if(!Object.hasOwn(n.attrs,a[1])||(a[2]!==undefined&&String(n.attrs[a[1]])!==a[2]))return false}s=s.replace(/\[[^\]]+\]/g,'');let tag=s.match(/^[a-zA-Z][a-zA-Z0-9-]*/);if(tag&&n.tagName!==tag[0].toUpperCase())return false;for(let c of s.matchAll(/\.([\w-]+)/g))if(!n.classList.contains(c[1]))return false;let id=s.match(/#([\w-]+)/);if(id&&n.id!==id[1])return false;return true}
function match(n,sel,scope){let parts=sel.trim().split(/\s*>\s*|\s+/);if(!simple(n,parts.at(-1)))return false;if(parts.length===1)return true;if(sel.includes('>')){let p=n.parentElement;return !!p&&(parts[0]===':scope'?p===scope:simple(p,parts[0]))}let p=n.parentElement;for(let i=parts.length-2;i>=0;i--){while(p&&!simple(p,parts[i]))p=p.parentElement;if(!p)return false;p=p.parentElement}return true}
function find(scope,selector){return flatten(scope).filter(n=>selector.split(',').some(s=>match(n,s,scope)))}
let document={body:find(root,'body')[0],documentElement:find(root,'html')[0],querySelectorAll:s=>find(root,s),querySelector:s=>find(root,s)[0]||null,getElementById:id=>findId(root,String(id)),createElement:tag=>new Node(tag),createElementNS:(ns,t)=>new Node(t),createTextNode:s=>String(s),addEventListener(){},visibilityState:'visible',activeElement:null};
document.activeElement=document.body;
const stores=new Map();function fakeIDB(){return{open(name){let req={},first=!stores.has(name),dbs=stores.get(name)||new Map();stores.set(name,dbs);const db={createObjectStore(n){dbs.set(n,new Map())},transaction(n){let data=dbs.get(n)||new Map();dbs.set(n,data);let t={objectStore(){let op=(kind,arg,key)=>{let r={};setTimeout(()=>{if(kind==='getAll')r.result=[...data.values()];if(kind==='get')r.result=data.get(arg);if(kind==='put'){data.set(key??arg.id,arg);r.result=key??arg.id}if(kind==='delete')data.delete(arg);r.onsuccess?.();t.oncomplete?.()},0);return r};return{getAll:()=>op('getAll'),get:a=>op('get',a),put:(a,k)=>op('put',a,k),delete:a=>op('delete',a)}}};return t}};setTimeout(()=>{req.result=db;if(first)req.onupgradeneeded?.();req.onsuccess?.()},0);return req}}}
const local=new Map();const localStorage={getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,String(v)),removeItem:k=>local.delete(k)};
const events=[];const ctx={console,document,localStorage,location:new URL('https://test.example/'),navigator:{onLine:true,clipboard:{writeText:async()=>{}}},indexedDB:fakeIDB(),Option:function(t,v){let n=new Node('option',{value:v});n.append(t);return n},URL,URLSearchParams,TextEncoder,TextDecoder,Blob,Date,Math,JSON,Intl,Promise,Set,Map,Array,Object,Number,String,RegExp,Boolean,Error,crypto:globalThis.crypto,structuredClone:globalThis.structuredClone,fetch:async()=>({ok:true,json:async()=>({social:true,ai:false})}),MutationObserver:class{observe(){}disconnect(){}},setTimeout:(fn,ms)=>setTimeout(fn,Math.min(ms||0,10)),clearTimeout,setInterval:()=>1,clearInterval(){},scrollTo(){},addEventListener(){},confirm:()=>true,prompt:()=>null,Event:class{constructor(type){this.type=type}preventDefault(){}},loadModule:p=>import(pathToFileURL(path.resolve('web',p)).href)};
ctx.window=ctx;vm.createContext(ctx);
const startupScripts=[...fs.readFileSync('web/index.html','utf8').matchAll(/<script src="\/([^"]+)"><\/script>/g)].map(m=>m[1]);assert.equal(new Set(startupScripts).size,startupScripts.length,'HTML must not load duplicate scripts');
for(let file of startupScripts){let src=fs.readFileSync('web/'+file,'utf8').replace(/import\((['"])\/([^'"]+)\1\)/g,(_,q,p)=>'loadModule('+JSON.stringify(p)+')');try{vm.runInContext(src,ctx,{filename:file})}catch(e){throw Error('Startup failed in '+file+': '+e.stack)}}
await new Promise(r=>setTimeout(r,50));
assert.ok(document.getElementById('searchModal13'));assert.ok(document.getElementById('portableCounts13'));assert.equal(typeof ctx.navigate,'function');
vm.runInContext("navigate('planner'); addTask('Test task','Test'); navigate('home')",ctx);
assert.equal(vm.runInContext("data.tasks[0].title",ctx),'Test task');
document.getElementById('globalSearch13').click();document.getElementById('searchInput13').value='Test task';document.getElementById('searchInput13').dispatchEvent({type:'input',preventDefault(){}});await new Promise(r=>setTimeout(r,50));
assert.match(document.getElementById('searchResults13').textContent,/Test task/);
document.getElementById('searchClose13').click();
assert.equal(vm.runInContext("v13.lastView",ctx),'planner');
console.log('PASS synthetic DOM startup: all HTML scripts, navigation, task creation, local search and resume state');
// Score Center smoke test: actual event handlers and connected optimizer.
document.getElementById('scoreTarget34').value='70';document.getElementById('scoreCurrent34').value='48';document.getElementById('scoreTargetCalc34').click();assert.match(document.getElementById('scoreTargetResult34').textContent,/56 \/ 80/);
document.getElementById('scoreOptCalc34').click();assert.match(document.getElementById('scoreOptResult34').textContent,/Hedef mümkün/);document.getElementById('scoreStudyCalc34').click();assert.match(document.getElementById('scoreStudyResult34').textContent,/Tahmini gerekli saat/);const learnText=document.getElementById('scoreLearnTextCalc34'),learnRows=document.getElementById('scoreLearnCalc34');assert.notEqual(learnText,learnRows);assert.equal(typeof learnText.onclick,'function');assert.equal(typeof learnRows.onclick,'function');document.getElementById('studyReportCalc34').click();assert.match(document.getElementById('studyReport34').textContent,/Önceki 7 gün/);document.getElementById('studyGoalsRefresh34').click();assert.match(document.getElementById('studyGoals34').textContent,/Mevcut seri: 0 gün/);
console.log('PASS Score Center target and study optimizer smoke test');

const source='Kloroplastlar ışık enerjisinin kimyasal enerjiye dönüşmesini sağlar. Ribozomlar protein sentezinde görev alan hücresel yapılardır. Mitokondri hücrede enerji üretiminde önemli bir organeldir. Golgi aygıtı sentezlenen proteinleri düzenler ve paketler. Lizozomlar hücre içerisindeki moleküllerin enzimlerle parçalanmasını sağlar. Endoplazmik retikulum moleküllerin sentezinde ve taşınmasında rol oynar. Hücre çekirdeği genetik materyali barındırır ve gen ifadesini düzenler. Peroksizomlar yağ asitlerinin yıkımında işlev görür. Hücre zarı madde alışverişini denetleyen seçici geçirgen yapıdır.';
document.getElementById('bookletText7').value=source;document.getElementById('bookletTitle7').value='Test kitapçığı';document.getElementById('bookletFormat7').value='mcq';document.getElementById('bookletOptions12').value='5';document.getElementById('bookletQuestionCount7').value='5';
await document.getElementById('bookletCreate7').onclick();
assert.ok(vm.runInContext('booklet7.questions.length>=1&&booklet7.questions.every(q=>q.options.length===5)',ctx));
await document.getElementById('bookletHall12').onclick();document.getElementById('bookletHallForm12').onsubmit({preventDefault(){}});document.getElementById('preflightReady11').checked=true;document.getElementById('preflightReady11').onchange({target:document.getElementById('preflightReady11')});document.getElementById('preflightNow11').click();
assert.ok(vm.runInContext('v4.active&&hallMode10==="bank"',ctx));vm.runInContext('hallSelect10(0,v4.active.questions[0].answer)',ctx);document.getElementById('hallFinish10').click();document.getElementById('hallYes10').click();assert.equal(vm.runInContext('v4.attempts.at(-1).correct',ctx),1);assert.equal(vm.runInContext('v11.journal.at(-1).score.correct',ctx),1);
await vm.runInContext('loadRecovery12()',ctx);assert.ok(vm.runInContext('recoveryQuestions12.length>=1',ctx));
await vm.runInContext('saveDraft13(true)',ctx);document.getElementById('bookletText7').value='temporary';await vm.runInContext('restoreDraft13()',ctx);assert.equal(document.getElementById('bookletText7').value,source);
let portable=await vm.runInContext('collectPortable13(false)',ctx);assert.equal(portable.format,'bilvion-portable-workspace-v1');assert.equal(portable.draft.text,source);await ctx.validatePortable13(portable);
console.log('PASS synthetic DOM learning flow: five-option booklet → preflight → hall answer → result/journal → recovery → draft restore → portable archive');

// Compass regressions: real data, single timer, task/plan/review priority and nav persistence.
vm.runInContext("v5.profile.name='Test Berk'; v5.profile.goal='Clinical revision'; data.settings.goal=100; data.sessions=[{id:'s15',day:day(),date:new Date().toISOString(),minutes:35,task:'Study'}]; render()",ctx);
assert.match(document.getElementById('welcomeTitle15').textContent,/Test/);
assert.match(document.getElementById('welcomeCopy15').textContent,/Clinical revision/);
assert.equal(document.getElementById('goalTrack15').getAttribute('aria-valuenow'),'35');
assert.equal(document.getElementById('goalTotal15').textContent,'35 / 100 dk');
vm.runInContext("navigate('tasks')",ctx);
assert.ok(document.getElementById('miniFocus15').classList.contains('show15'));
document.getElementById('miniPlay15').click();
assert.equal(vm.runInContext('running',ctx),true);
assert.equal(document.getElementById('miniClock15').textContent,document.getElementById('clock').textContent);
document.getElementById('miniPlay15').click();assert.equal(vm.runInContext('running',ctx),false);
document.getElementById('miniOpen15').click();assert.ok(!document.getElementById('miniFocus15').classList.contains('show15'));
vm.runInContext("setMode('focus'); data.cards=[]; learning3.blocks=[]; v4.active=null; paper10=null; renderCompass15()",ctx);
assert.equal(document.getElementById('nextTitle15').textContent,'Test task');
vm.runInContext("data.cards.push({id:'c15',question:'Test?',answer:'Answer',due:day()});renderCompass15()",ctx);
assert.match(document.getElementById('nextTitle15').textContent,/1 kart/);
vm.runInContext("addBlock('Plan 15','Science','08:00',day(),30); renderCompass15()",ctx);
assert.equal(document.getElementById('nextTitle15').textContent,'Plan 15');
const groupBtn=document.querySelector('[data-group15="learning"]');groupBtn.click();assert.equal(groupBtn.getAttribute('aria-expanded'),'false');
assert.ok(document.getElementById('nav15-learning').classList.contains('collapsed15'));
assert.equal(JSON.parse(localStorage.getItem('bilvion-focus-nav-v15')).learning,false);
document.getElementById('navSearch6').value='Ders kütüphanesi';document.getElementById('navSearch6').dispatchEvent({type:'input'});
assert.equal(groupBtn.getAttribute('aria-expanded'),'true');
document.getElementById('navSearch6').value='';document.getElementById('navSearch6').dispatchEvent({type:'input'});assert.equal(groupBtn.getAttribute('aria-expanded'),'false');
vm.runInContext("navigate('library')",ctx);assert.equal(groupBtn.getAttribute('aria-expanded'),'true');
vm.runInContext("data.sessions=[{id:'goal15',day:day(),date:new Date().toISOString(),minutes:150,task:'Study'}]; learning3.blocks=[];data.cards=[];data.tasks=[];renderCompass15()",ctx);
assert.equal(document.getElementById('goalTrack15').getAttribute('aria-valuenow'),'100');document.getElementById('nextAction15').click();assert.ok(document.getElementById('stats').classList.contains('active'));
console.log('PASS Compass: profile and goal, timer sharing, recommendation priority, collapsed navigation/search, analytics link');

// Momentum: 30-day aggregation, daily route and seat, session journal and backup.
vm.runInContext("navigate('momentum')",ctx);
assert.equal(document.getElementById('momentumTotal16').textContent,'150 dk');
assert.equal(document.getElementById('momentumHeat16').children.length,30);
document.getElementById('momentumRange16').value='7';document.getElementById('momentumRange16').dispatchEvent({type:'change'});assert.equal(document.getElementById('momentumHeat16').children.length,7);
vm.runInContext("addBlock('Existing','Science','09:25',day(),20);save3()",ctx);
document.getElementById('momentumStart16').value='09:00';document.getElementById('momentumWindow16').value='90';document.getElementById('momentumRouteForm16').onsubmit({preventDefault(){}});
assert.ok(vm.runInContext('routePreview16.rows.length>0',ctx));
assert.ok(vm.runInContext("routePreview16.rows.every(r=>{let [h,m]=r.time.split(':').map(Number),a=h*60+m;return a+r.duration<=565||a>=585})",ctx));document.getElementById('momentumAdd16').click();
assert.ok(vm.runInContext("learning3.blocks.length>1&&learning3.blocks.some(b=>b.title==='Existing')",ctx));
document.getElementById('momentumSession16').value='goal15';document.getElementById('momentumSession16').dispatchEvent({type:'change'});document.getElementById('momentumRating16').value='5';document.getElementById('momentumReflection16').value='Learned new concepts';document.getElementById('momentumJournalForm16').onsubmit({preventDefault(){}});
assert.equal(vm.runInContext("v16.journal[0].rating",ctx),5);assert.equal(vm.runInContext("validateBackup(snapshot()).momentum.journal[0].note",ctx),'Learned new concepts');
document.querySelector('[data-seat16="window"]').click();assert.equal(vm.runInContext('v16.seat',ctx),'window');assert.equal(document.getElementById('immersiveStage10').dataset.seat16,'window');
console.log('PASS Momentum: real daily totals, heatmap range, collision-safe route, journal backup, desk selection');

assert.equal(document.getElementById('orbitTask17').textContent,'0');
assert.equal(document.getElementById('orbitPlan17').textContent,String(vm.runInContext("byDay(day()).filter(b=>!b.done).length",ctx)));
vm.runInContext("navigate('home')",ctx);document.getElementById('orbitDeep17').click();assert.ok(document.getElementById('focusOverlay').classList.contains('open'));document.getElementById('focusClose').click();
vm.runInContext("setMode('focus'); navigate('planner')",ctx);assert.equal(document.getElementById('miniProgress17').style.width,'0%');
console.log('PASS Orbit integration: quick counters, immersive entry, mini timer progress');

// Atlas: real text resource, note, progress, search, favorite, exact source handoff.
const atlasText='Hemoglobin oksijeni taşır. '+('Ayrıntılı çalışma notu. '.repeat(100))+' Son bölümde hemoglobin tekrar edilir.';
ctx.atlasTestText=atlasText;
await vm.runInContext("addResource('Atlas hematology','Pediatric',atlasTestText,null)",ctx);
assert.equal(document.getElementById('libReader18').disabled,false);
await vm.runInContext('openReader18(libSelected)',ctx);
assert.ok(document.getElementById('atlas').classList.contains('active'));assert.equal(vm.runInContext('reading18.kind',ctx),'text');
assert.equal(vm.runInContext('reading18.total>1',ctx),true);
document.getElementById('atlasBookmark18').click();document.getElementById('atlasFavorite18').click();
document.getElementById('atlasNote18').value='Important observation';document.getElementById('atlasNote18').dispatchEvent({type:'input'});document.getElementById('atlasSaveNote18').click();
assert.equal(vm.runInContext("currentEntry18().notes[0].body",ctx),'Important observation');
await vm.runInContext('goPage18(2)',ctx);assert.equal(vm.runInContext("currentEntry18().page",ctx),2);assert.equal(vm.runInContext("currentEntry18().visited.length",ctx),2);
await vm.runInContext('goPage18(1)',ctx);assert.equal(document.getElementById('atlasNote18').value,'Important observation');
document.getElementById('atlasNotebook18').click();assert.ok(vm.runInContext("v6.notes.some(n=>n.body==='Important observation')",ctx));
document.getElementById('atlasQuery18').value='hemoglobin';await document.getElementById('atlasSearchForm18').onsubmit({preventDefault(){}});
assert.ok(document.getElementById('atlasResults18').children.length>=1);
document.getElementById('atlasDone18').click();assert.equal(vm.runInContext('currentEntry18().completed',ctx),true);
document.getElementById('atlasBooklet18').click();assert.equal(vm.runInContext('sourceAll9[0].page',ctx),null);assert.ok(document.getElementById('booklet').classList.contains('active'));
assert.equal(vm.runInContext("validateBackup(snapshot()).atlas.entries[0].notes[0].body",ctx),'Important observation');
vm.runInContext("navigate('library')",ctx);await vm.runInContext("loadLibrary()",ctx);
document.getElementById('libFilter18').value='favorites';document.getElementById('libFilter18').dispatchEvent({type:'change'});assert.match(document.getElementById('libList').textContent,/Atlas hematology/);
console.log('PASS Atlas text: saved resource, reading progress, bookmarks, favorite/filter, persistent note, notebook, search, source handoff and backup');
// Simulated PDF document explicitly tests view integration, not the PDF.js rendering engine.
Node.prototype.getContext=()=>({drawImage(){}});
let originalLoad=ctx.loadModule;ctx.loadModule=async p=>p==='pdf.min.mjs'?{GlobalWorkerOptions:{},getDocument:()=>({promise:Promise.resolve({numPages:3,async getPage(n){return {getViewport:({scale})=>({width:600*scale,height:800*scale}),getTextContent:async()=>({items:[{str:'Atlas PDF page '+n+' Hemoglobin',hasEOL:true}]}),render:()=>({promise:Promise.resolve()}),cleanup(){}}},async destroy(){}})})}:originalLoad(p);
const testPdf=new Blob(['mock PDF for integration'],{type:'application/pdf'});Object.defineProperty(testPdf,'name',{value:'atlas-test.pdf'});ctx.testPdf=testPdf;
const pdfResource=await vm.runInContext("addResource('Atlas PDF','Study','Extracted text',testPdf)",ctx);
await vm.runInContext('openReader18(libSelected)',ctx);assert.equal(vm.runInContext('reading18.kind',ctx),'pdf');
await vm.runInContext('goPage18(2)',ctx);assert.match(document.getElementById('atlasExtract18').textContent,/Atlas PDF page 2/);assert.ok(!document.getElementById('atlasCanvas18').classList.contains('hidden'));
document.getElementById('atlasBookmark18').click();document.getElementById('atlasBooklet18').click();
assert.equal(vm.runInContext('sourceAll9[0].page',ctx),2);assert.equal(vm.runInContext('sourceAll9[0].source',ctx),'atlas-test.pdf');
ctx.loadModule=originalLoad;
console.log('PASS Atlas PDF integration (stub): rendering state, extracted text, page navigation and exact page attribution');

ctx.loadedPdf=pdfResource;await vm.runInContext("openReader18(loadedPdf,true)",ctx);
assert.equal(vm.runInContext('reading18.kind',ctx),'text');assert.match(vm.runInContext('reading18.key',ctx),/::text$/);
assert.equal(vm.runInContext("atlasEntry18(loadedPdf.id).bookmarks.includes(2)",ctx),true);
console.log('PASS Atlas original-PDF and extracted-text progress remain separate');

// Viva: custom source, a complete self-graded session, pause/resume and real due card.
vm.runInContext("navigate('viva')",ctx);
document.getElementById('vivaCustomTopic19').value='Physiology';document.getElementById('vivaCustomQuestion19').value='What transports oxygen?';document.getElementById('vivaCustomAnswer19').value='Hemoglobin transports oxygen.';document.getElementById('vivaCustomRef19').value='Study notes p. 2';
document.getElementById('vivaCustomForm19').onsubmit({preventDefault(){},target:document.getElementById('vivaCustomForm19')});
assert.equal(vm.runInContext('v19.custom.length',ctx),1);
document.getElementById('vivaSource19').value='custom';document.getElementById('vivaSource19').dispatchEvent({type:'change'});document.getElementById('vivaCount19').value='1';document.getElementById('vivaSeconds19').value='60';document.getElementById('vivaAutoCards19').checked=true;
document.getElementById('vivaForm19').onsubmit({preventDefault(){}});
assert.ok(vm.runInContext('v19.active',ctx));assert.equal(document.getElementById('vivaReferenceAnswer19').textContent,'');
document.getElementById('vivaAnswer19').value='My own explanation';document.getElementById('vivaAnswer19').dispatchEvent({type:'input'});
document.getElementById('vivaPause19').click();assert.ok(vm.runInContext('v19.active.pausedAt!==null',ctx));assert.equal(vm.runInContext('v19.active.draft',ctx),'My own explanation');
document.getElementById('vivaHomeBtn19').click();assert.equal(vm.runInContext('v19.active.pausedAt',ctx),null);assert.equal(document.getElementById('vivaAnswer19').value,'My own explanation');
document.getElementById('vivaReveal19').click();assert.equal(document.getElementById('vivaReferenceAnswer19').textContent,'Hemoglobin transports oxygen.');assert.equal(document.getElementById('vivaSubmit19').disabled,true);
for(let i=0;i<4;i++){const sel=document.getElementById('vivaRating'+i+'19');sel.value='2';sel.dispatchEvent({type:'change'})}
assert.equal(document.getElementById('vivaScore19').textContent,'50 / 100');
document.getElementById('vivaSubmit19').click();assert.equal(vm.runInContext('v19.active',ctx),null);assert.equal(vm.runInContext('v19.history[0].results[0].score',ctx),50);
assert.ok(vm.runInContext("data.cards.some(c=>c.question==='What transports oxygen?'&&c.due===day())",ctx));
assert.equal(vm.runInContext('validateBackup(snapshot()).viva.history[0].results[0].score',ctx),50);
assert.match(document.getElementById('vivaReportTitle19').textContent,/50\/100/);
document.getElementById('vivaWeakStart19').click();assert.equal(document.getElementById('vivaSource19').value,'weak');
assert.equal(vm.runInContext('selectedPool19().length',ctx),1);
console.log('PASS Viva: closed-book answer, persisted draft, paused timer, explicit rubric, weak review card, report and backup');
// Actual Atlas text to oral practice through source-grounded booklet engine.
await vm.runInContext("libRequest('getAll').then(rs=>openReader18(rs.find(r=>r.title==='Atlas hematology')))",ctx);
await document.getElementById('vivaAtlas19').onclick();
assert.equal(document.getElementById('vivaSource19').value,'atlas');assert.ok(vm.runInContext('vivaAtlasPool19.length',ctx)>0);
assert.ok(vm.runInContext("vivaAtlasPool19.every(q=>q.evidence&&q.source)",ctx));
console.log('PASS Viva Atlas page source-derived oral questions');
// Voice recording uses a fake permission/media stream to verify lifecycle, never real microphone.
let micRequests=0,micStops=0;ctx.navigator.mediaDevices={getUserMedia:async()=>{micRequests++;return{getTracks:()=>[{stop:()=>micStops++}]}}};ctx.MediaRecorder=class{constructor(){this.state='inactive';this.mimeType='audio/webm'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['mock-audio'],{type:'audio/webm'})});this.onstop?.()}};
assert.equal(micRequests,0);
document.getElementById('vivaSource19').value='custom';document.getElementById('vivaSource19').dispatchEvent({type:'change'});document.getElementById('vivaCount19').value='1';document.getElementById('vivaForm19').onsubmit({preventDefault(){}});
await document.getElementById('vivaRecord19').onclick();assert.equal(micRequests,1);assert.equal(document.getElementById('vivaStopRecord19').disabled,false);
document.getElementById('vivaStopRecord19').click();assert.ok(micStops>0);assert.ok(!document.getElementById('vivaAudio19').classList.contains('hidden'));
document.getElementById('vivaReveal19').click();assert.equal(document.getElementById('vivaRecord19').disabled,true);
for(let i=0;i<4;i++){const sel=document.getElementById('vivaRating'+i+'19');sel.value='4';sel.dispatchEvent({type:'change'})}
document.getElementById('vivaSubmit19').click();
assert.equal(vm.runInContext('v19.history[0].results[0].score',ctx),100);
assert.ok(document.getElementById('vivaAudio19').classList.contains('hidden'));
assert.equal(vm.runInContext('weakPool19().length',ctx),0);
assert.match(document.getElementById('vivaTopics19').textContent,/Physiology.*100\/100/);
console.log('PASS Viva simulated microphone permission, local audio playback/cleanup, latest score and per-topic progress');

// Nexus: backing account has unique remote records and a same-ID task conflict.
vm.runInContext("navigate('nexus');addTask('Nexus local task','Test')",ctx);
const localNexus=await vm.runInContext("JSON.parse(JSON.stringify(snapshot()))",ctx);const remoteNexus=JSON.parse(JSON.stringify(localNexus));
const task=remoteNexus.core.tasks.find(t=>t.title==='Nexus local task');task.title='Nexus remote task';remoteNexus.core.tasks.push({id:'remote20',title:'Remote unique task',category:'Test',priority:'Normal',done:false});
let revision20=100,cloudWrites20=0,oldFetch20=ctx.fetch,cloud20=remoteNexus;
ctx.fetch=async(path,options={})=>{if(path==='/api/backup/history')return{ok:true,json:async()=>({versions:[]})};if(path==='/api/backup'&&options.method==='POST'){const b=JSON.parse(options.body);if(b.expected_updated!==revision20)return{ok:false,json:async()=>({error:'Stale version'})};cloudWrites20++;cloud20=b.backup;revision20++;return{ok:true,json:async()=>({ok:true,updated:revision20})}}if(path==='/api/backup')return{ok:true,json:async()=>({backup:cloud20,updated:revision20})};return oldFetch20(path,options)};
await vm.runInContext("compareCloud20()",ctx);
assert.equal(vm.runInContext("nexusPlan20.total.cloudOnly",ctx),1);assert.equal(vm.runInContext("nexusPlan20.unresolved",ctx),1);assert.equal(document.getElementById('nexusCommit20').disabled,true);assert.equal(cloudWrites20,0);
vm.runInContext("nexusChoices20[nexusPlan20.conflicts[0].key]='cloud';renderNexusPlan20()",ctx);
assert.equal(document.getElementById('nexusCommit20').disabled,false);
await vm.runInContext("commitNexus20(true)",ctx);
assert.equal(cloudWrites20,1);assert.ok(vm.runInContext("data.tasks.some(t=>t.title==='Nexus remote task')&&data.tasks.some(t=>t.id==='remote20')",ctx));assert.ok(!vm.runInContext("data.tasks.some(t=>t.title==='Nexus local task')",ctx));assert.equal((await vm.runInContext("checkpointIO20('getAll')",ctx)).length,1);
console.log('PASS Nexus preview, unresolved conflict guard, explicit remote choice, CAS, merged device application, local recovery checkpoint');
// Paper exam scores and match exercise payloads survive validation.
const qBackup=JSON.parse(JSON.stringify(await vm.runInContext('snapshot()',ctx)));qBackup.examExperience.journal.push({id:'paper20',mode:'paper',title:'Paper',created:Date.now(),duration:60,count:2,answers:{'0':'A','1':'C'},flags:['1'],split:0,penalty:.25,visits:[],score:{rows:[{number:1,answer:'A'},{number:2,answer:'B'}]},questions:[]});
qBackup.bookletPractice.wrong.push({id:'match20',question:'Match',answer:'1–A, 2–B',ref:'Source',topic:'Test',matching:{left:['x','y'],right:['a','b'],pairs:['1–A','2–B'],refs:['p1','p2']}});
ctx.qBackup=qBackup;assert.equal(vm.runInContext("validateBackup(qBackup).examExperience.journal.find(x=>x.id==='paper20').score.net",ctx),.75);assert.deepEqual(Array.from(vm.runInContext("validateBackup(qBackup).examExperience.journal.find(x=>x.id==='paper20').flags",ctx)),['1']);assert.equal(vm.runInContext("validateBackup(qBackup).bookletPractice.wrong.find(x=>x.id==='match20').matching.pairs.length",ctx),2);
console.log('PASS legacy backup preserves verified paper-key result, flags and matching exercise');
// Local storage rollback if one of several synchronized modules fails to persist.
const beforeData20=ctx.localStorage.getItem('focus-studio-v1'),beforeLearning20=ctx.localStorage.getItem('studio-v2');
const setStorage20=ctx.localStorage.setItem;ctx.localStorage.setItem=(key,value)=>{if(key==='studio-v2'&&String(value).includes('2030-01-01'))throw Error('simulated quota error');setStorage20(key,value)};
assert.throws(()=>vm.runInContext("(()=>{let st=Object.fromEntries(Object.entries(stateRegistry20).map(([k,r])=>[k,N20.copy(r.get())]));st.data.tasks.push({id:'rollback20',title:'Must not persist',done:false});st.v2.dates.YKS='2030-01-01';persistStage20(st)})()",ctx),/önceki kayıtlar geri yüklendi/);
ctx.localStorage.setItem=setStorage20;
assert.equal(ctx.localStorage.getItem('focus-studio-v1'),beforeData20);assert.equal(ctx.localStorage.getItem('studio-v2'),beforeLearning20);assert.equal(vm.runInContext("data.tasks.some(t=>t.id==='rollback20')",ctx),false);
console.log('PASS Nexus multi-store rollback retains prior browser records and live state');

// Sanctuary audio preferences and lifecycle using a simulated Web Audio context.
let audioStarts21=0,audioStops21=0;
const param21=()=>({value:0,setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}});
const node21=()=>({gain:param21(),frequency:param21(),Q:param21(),connect(to){return to},disconnect(){},start(){audioStarts21++},stop(){audioStops21++;this.onended?.()}});
ctx.AudioContext=class{constructor(){this.currentTime=0;this.sampleRate=800;this.destination=node21();this.state='running'}createGain(){return node21()}createBiquadFilter(){return node21()}createBufferSource(){return node21()}createOscillator(){return node21()}createBuffer(c,n,r){return{getChannelData:()=>new Float32Array(n)}}resume(){return Promise.resolve()}};
vm.runInContext("navigate('immersiveLibrary');choosePreset21('rain')",ctx);
assert.equal(audioStarts21,0);assert.equal(vm.runInContext("libraryTheme10",ctx),'rain');assert.equal(vm.runInContext("v16.seat",ctx),'window');
document.getElementById('sanctuaryPlay21').click();assert.ok(audioStarts21>0);assert.equal(vm.runInContext("ambienceOwner10",ctx),'library');assert.ok(vm.runInContext("audioAmbient10.rain.track.gain.value>.5",ctx));
const rainRange21=document.querySelector('[data-mix21="rain"]');rainRange21.value='20';rainRange21.dispatchEvent({type:'input'});assert.equal(vm.runInContext("audioAmbient10.rain.track.gain.value",ctx),.2);
document.getElementById('sanctuaryMute21').click();assert.equal(vm.runInContext("Object.keys(audioAmbient10).length",ctx),0);assert.ok(audioStops21>0);assert.equal(vm.runInContext("v21.prefs.levels.rain",ctx),20);
document.getElementById('sanctuaryZen21').click();assert.ok(document.getElementById('immersiveStage10').classList.contains('zen21'));
console.log('PASS Sanctuary simulated Web Audio: explicit playback, independent volume, scene preset, stop cleanup and saved preferences');
// Actual focus session and parked distraction are linked by real session id.
vm.runInContext("setMode('focus')",ctx);
document.getElementById('sanctuaryIntent21').value='Review clinical lecture';document.getElementById('sanctuaryDuration21').value='25,5,15';document.getElementById('sanctuaryRitualForm21').onsubmit({preventDefault(){}});
assert.ok(vm.runInContext('running&&v21.active.phase===phaseStarted',ctx));
document.getElementById('sanctuaryParkingInput21').value='Check email later';document.getElementById('sanctuaryParkingForm21').onsubmit({preventDefault(){}});
assert.equal(vm.runInContext('v21.parking.at(-1).phase',ctx),vm.runInContext('phaseStarted',ctx));
vm.runInContext('complete()',ctx);assert.equal(vm.runInContext('v21.records.at(-1).id',ctx),vm.runInContext('data.sessions.at(-1).id',ctx));assert.equal(vm.runInContext('v21.records.at(-1).intention',ctx),'Review clinical lecture');assert.equal(vm.runInContext('v21.records.at(-1).parked',ctx),1);assert.equal(vm.runInContext('v21.parking.at(-1).sessionId',ctx),vm.runInContext('data.sessions.at(-1).id',ctx));
vm.runInContext("changeParking21(v21.parking.at(-1).id,'task')",ctx);assert.ok(vm.runInContext("data.tasks.some(t=>t.title==='Check email later')",ctx));
assert.equal(vm.runInContext('validateBackup(snapshot()).sanctuary.records.at(-1).intention',ctx),'Review clinical lecture');
console.log('PASS Sanctuary actual completed focus log, intention, parking, task conversion and backup');
let wakeReleased21=0;ctx.navigator.wakeLock={request:async()=>({release:async()=>{wakeReleased21++},addEventListener(){}})};
document.getElementById('wakeLibrary21').checked=true;document.getElementById('wakeLibrary21').dispatchEvent({type:'change'});await new Promise(r=>setTimeout(r,5));
assert.equal(vm.runInContext('wakeOwner21',ctx),'library');vm.runInContext("navigate('home')",ctx);assert.ok(wakeReleased21>0);
vm.runInContext("paper10={id:'mobile-hall21',count:5,answers:{'0':'A','1':'B'},flags:['2'],start:Date.now(),end:Date.now()+120000};showHall10('paper')",ctx);
const endBefore21=vm.runInContext('paper10.end',ctx);vm.runInContext("setHallLayout21('optical')",ctx);assert.equal(document.getElementById('examExperience10').dataset.desk21,'optical');assert.equal(document.getElementById('hallBlankCount21').textContent,'3');assert.equal(document.getElementById('hallMarkedCount21').textContent,'1');
vm.runInContext('hallMove10(3)',ctx);assert.equal(document.getElementById('examExperience10').dataset.desk21,'paper');assert.equal(vm.runInContext('paper10.end',ctx),endBefore21);assert.equal(vm.runInContext("paper10.answers['0']",ctx),'A');
document.getElementById('hallQuickFinish21').click();assert.ok(document.getElementById('hallConfirm10').classList.contains('show'));document.getElementById('hallNo10').click();
vm.runInContext("closeHall10();paper10=null;savePaper10()",ctx);
console.log('PASS Sanctuary simulated wake lock, mobile exam layout, answer counts, unchanged deadline and existing confirmation');

// Voyager: goal, bulk preview, sources, preview/commit, and actual linked completion.
vm.runInContext("navigate('voyager');setMode('focus');data.settings.auto=false",ctx);
document.getElementById('voyagerProjectTitle22').value='Pediatrics study';document.getElementById('voyagerDeadline22').value=vm.runInContext("V22.nextDay(day(),5)",ctx);document.getElementById('voyagerProjectForm22').onsubmit({preventDefault(){}});
assert.equal(vm.runInContext('v22.projects.length',ctx),1);
document.getElementById('voyagerBulk22').value='Clinical lecture | 90 | high\nSecond lecture | 60 | normal\nClinical lecture | 60 | low';document.getElementById('voyagerCheckBulk22').click();assert.equal(vm.runInContext('v22.topics.length',ctx),0);assert.match(document.getElementById('voyagerBulkResult22').textContent,/2 geçerli konu/);
document.getElementById('voyagerAddBulk22').click();assert.equal(vm.runInContext('v22.topics.length',ctx),2);
await vm.runInContext("libRequest('put',{id:'voyager-source',title:'Voyager study source',topic:'Clinical lecture',text:'Clinical source text for Atlas reading. '.repeat(25),filename:'notes.txt',created:Date.now()})",ctx);
vm.runInContext('beginTopic22(v22.topics[0].id)',ctx);await new Promise(r=>setTimeout(r,35));document.getElementById('voyagerResource22').value='voyager-source';document.getElementById('voyagerLink22').click();assert.equal(vm.runInContext('v22.topics[0].resources[0]',ctx),'voyager-source');
document.getElementById('voyagerStartDate22').value=vm.runInContext("V22.nextDay(day(),1)",ctx);
const oldCount22=vm.runInContext('learning3.blocks.length',ctx);
document.getElementById('voyagerPlanForm22').onsubmit({preventDefault(){}});assert.ok(vm.runInContext('routePreview22.rows.length>0',ctx));assert.equal(vm.runInContext('learning3.blocks.length',ctx),oldCount22);
const oldBlocks22=ctx.localStorage.getItem('bilvion-focus-v3'),oldVoyager22=ctx.localStorage.getItem('bilvion-voyager-v22'),set22=ctx.localStorage.setItem;
ctx.localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v3')throw Error('quota');set22(k,v)};document.getElementById('voyagerApply22').click();ctx.localStorage.setItem=set22;
assert.equal(ctx.localStorage.getItem('bilvion-focus-v3'),oldBlocks22);assert.equal(ctx.localStorage.getItem('bilvion-voyager-v22'),oldVoyager22);assert.equal(vm.runInContext('learning3.blocks.length',ctx),oldCount22);
document.getElementById('voyagerApply22').click();assert.ok(vm.runInContext('learning3.blocks.length',ctx)>oldCount22);
vm.runInContext("const blockTest22=learning3.blocks.find(b=>b.id===v22.planLinks[0].id);voyagerPlanStarted22(blockTest22)",ctx);
assert.ok(vm.runInContext('running&&v22.activeLink.phase===phaseStarted',ctx));
vm.runInContext('startTimer()',ctx);const pausedPhase22=vm.runInContext('phaseStarted',ctx);vm.runInContext('beginFocus22(v22.topics[1])',ctx);assert.equal(vm.runInContext('phaseStarted',ctx),pausedPhase22);assert.equal(vm.runInContext('running',ctx),false);
vm.runInContext('startTimer();complete()',ctx);assert.equal(vm.runInContext('v22.sessionLinks.at(-1).id',ctx),vm.runInContext('data.sessions.at(-1).id',ctx));assert.equal(vm.runInContext('learning3.blocks.find(b=>b.id===blockTest22.id).done',ctx),true);assert.equal(vm.runInContext('v22.topics[0].status',ctx),'new');
assert.equal(vm.runInContext('validateBackup(snapshot()).voyager.topics[0].resources[0]',ctx),'voyager-source');assert.ok(vm.runInContext("N20.specs.some(s=>s[0]==='voyager.topics')&&groupMap20.voyager==='v22'",ctx));
vm.runInContext("navigate('voyager');quickStatus22(v22.topics[0].id,'done')",ctx);assert.equal(vm.runInContext('topicStats22(currentProject22()).done',ctx),1);
console.log('PASS Voyager goal, duplicate-aware bulk import, source link, preview, atomic rollback, calendar commit, paused timer protection, completed focus and backup');

// Voice: device TTS and browser recognition are simulated, not actual hardware.
let speechMessages23=[],currentRecognition23=null;
ctx.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
ctx.speechSynthesis={speak(u){speechMessages23.push(u.text);u.onstart?.();u.onend?.()},cancel(){},getVoices(){return [{name:'Test Turkish',lang:'tr-TR',voiceURI:'test-tr'}]},addEventListener(){}};
ctx.SpeechRecognition=class{constructor(){currentRecognition23=this}start(){this.onstart?.()}stop(){this.onend?.()}abort(){}};
vm.runInContext("v19.custom.push(BILVIONViva.canonical({question:'Voice question',answer:'The precise reference answer from a source document.',topic:'Voice test',kind:'custom'}));navigate('vivaVoice')",ctx);
await new Promise(r=>setTimeout(r,30));
document.getElementById('voiceSource23').value='custom';document.getElementById('voiceSource23').dispatchEvent({type:'change'});
document.getElementById('voiceTopic23').value='Voice test';document.getElementById('voiceCount23').value='1';document.getElementById('voiceEngine23').value='local';document.getElementById('voiceFollow23').value='1';document.getElementById('voiceSetupForm23').onsubmit({preventDefault(){}});
assert.equal(vm.runInContext('v23.active.questions.length',ctx),1);assert.ok(speechMessages23.some(s=>s.includes('Voice question')));
document.getElementById('voiceMic23').click();assert.ok(currentRecognition23);currentRecognition23.onresult({results:[Object.assign([{transcript:'Sesli yanıtım'}],{isFinal:true})]});document.getElementById('voiceMicStop23').click();assert.equal(document.getElementById('voiceDraft23').value,'Sesli yanıtım');
await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.turns.length',ctx),1);assert.match(document.getElementById('voiceQuestion23').textContent,/mekanizmasını/);
document.getElementById('voiceDraft23').value='Bir mekanizma açıklaması.';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});await vm.runInContext('submitVoice23()',ctx);
assert.equal(vm.runInContext('v23.active.review.method',ctx),'local');assert.equal(vm.runInContext('Voice23.score(v23.active.review)',ctx),null);assert.match(document.getElementById('voiceReference23').textContent,/precise reference/);
document.getElementById('voiceSelf23').value='80';document.getElementById('voiceSelf23').dispatchEvent({type:'change'});document.getElementById('voiceNext23').click();
assert.equal(vm.runInContext('v23.history[0].results[0].self',ctx),80);assert.equal(vm.runInContext('v23.history[0].results[0].turns.length',ctx),2);assert.equal(vm.runInContext('validateBackup(snapshot()).vivaVoice.history[0].results[0].self',ctx),80);
console.log('PASS Voice local dialogue: simulated Turkish speech/recognition, 2 turns, no fake AI score, self grade, report and backup');
// AI round uses a mocked API response and confirms that the actual answer is retained on error.
const oldFetch23=ctx.fetch;let apiCalls23=0,failOnce23=true;
ctx.fetch=async(url,opts)=>{if(url==='/api/status')return{ok:true,json:async()=>({ai:true,social:true})};if(url==='/api/ai/viva'){apiCalls23++;let b=JSON.parse(opts.body);assert.equal(b.consent,true);assert.equal(b.turns.length,1);if(failOnce23){failOnce23=false;return{ok:false,json:async()=>({error:'Simulated API error'})}}return{ok:true,json:async()=>({kind:'assess',message:'Kaynağa dayanarak kısa değerlendirme.',quote:'precise reference answer',ratings:[4,3,2,4]})}}return oldFetch23(url,opts)};
await vm.runInContext('refreshAI23()',ctx);document.getElementById('voiceEngine23').value='ai';document.getElementById('voiceConsent23').checked=true;document.getElementById('voiceFollow23').value='0';document.getElementById('voiceSetupForm23').onsubmit({preventDefault(){}});
document.getElementById('voiceDraft23').value='My spoken answer';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.draft',ctx),'My spoken answer');assert.match(document.getElementById('voiceError23').textContent,/Simulated API error/);
await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.review.method',ctx),'ai');assert.equal(vm.runInContext('Voice23.score(v23.active.review)',ctx),83);document.getElementById('voiceNext23').click();assert.equal(vm.runInContext('v23.history[0].results[0].method',ctx),'ai');assert.equal(apiCalls23,2);ctx.fetch=oldFetch23;
console.log('PASS Voice mocked AI assessment, explicit consent, request failure preserves draft, source-validated weighted grading');

// Session-only credential input and per-request use. No real credential is used.
const demoKey24='sk-test_'+ 'Z'.repeat(48);let byokCalls24=0;const previousFetch24=ctx.fetch;
ctx.fetch=async(url,opts)=>{if(url==='/api/status')return{ok:true,json:async()=>({ai:false,social:true})};if(url==='/api/ai/viva/check'){assert.equal(opts.headers['X-Bilvion-Voice-Key'],demoKey24);byokCalls24++;return{ok:true,json:async()=>({connected:true,hosted:false,model:'gpt-4.1-mini'})}}if(url==='/api/ai/viva'){assert.equal(opts.headers['X-Bilvion-Voice-Key'],demoKey24);byokCalls24++;return{ok:true,json:async()=>({kind:'assess',message:'Kaynak cevabı.',quote:'precise reference answer',ratings:[4,4,4,4]})}}return previousFetch24(url,opts)};
await vm.runInContext('refreshAI23()',ctx);assert.equal(vm.runInContext('aiReady23',ctx),false);
document.getElementById('voiceKeyInput24').value=demoKey24;await vm.runInContext('connectVoiceKey24(false)',ctx);assert.equal(document.getElementById('voiceKeyInput24').value,'');assert.ok(vm.runInContext('aiReady23',ctx));assert.equal(document.getElementById('voiceEngine23').value,'ai');assert.ok(!JSON.stringify(vm.runInContext('snapshot()',ctx)).includes(demoKey24));assert.ok(!Array.from(local.values()).join('').includes(demoKey24));
document.getElementById('voiceConsent23').checked=true;document.getElementById('voiceFollow23').value='0';document.getElementById('voiceSetupForm23').onsubmit({preventDefault(){}});document.getElementById('voiceDraft23').value='Test answer';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('Voice23.score(v23.active.review)',ctx),100);document.getElementById('voiceNext23').click();assert.equal(byokCalls24,2);
document.getElementById('voiceKeyDisconnect24').click();assert.equal(vm.runInContext('voiceSessionKey24',ctx),'');assert.equal(vm.runInContext('aiReady23',ctx),false);assert.ok(!Array.from(local.values()).join('').includes(demoKey24));ctx.fetch=previousFetch24;
console.log('PASS session-only key entry, verified request, AI assessment, clear password input, no storage/snapshot leakage, disconnect');

// File picker alternative avoids clipboard access and does not upload the file.
const fileKey25='sk-proj-'+ 'W'.repeat(48);const fileInput25=document.getElementById('voiceKeyFile25');let fileReads25=0;fileInput25.files=[{size:100,text:async()=>{fileReads25++;return JSON.stringify({api_key:fileKey25})}}];await fileInput25.onchange({target:fileInput25});assert.equal(fileReads25,1);assert.equal(document.getElementById('voiceKeyInput24').value,fileKey25);assert.equal(fileInput25.value,'');assert.match(document.getElementById('voiceKeyStatus24').textContent,/Dosya sunucuya gönderilmedi/);assert.ok(!Array.from(local.values()).join('').includes(fileKey25));assert.ok(!JSON.stringify(vm.runInContext('snapshot()',ctx)).includes(fileKey25));
vm.runInContext("navigate('home')",ctx);assert.equal(document.getElementById('voiceKeyInput24').value,'');assert.equal(vm.runInContext('voiceSessionKey24',ctx),'');
console.log('PASS credential file picker: local read, masked field, no persistent key, cleanup on navigation');

// Hybrid integration: simulated worker lifecycle; no real GPU or paid requests.
let localRequests26=0,cloudRequests26=0,workerCreates26=0,workerTerminations26=0,invalidLocal26=false;
const beforeHybridFetch26=ctx.fetch;ctx.fetch=async(url,opts)=>{if(url==='/api/status')return{ok:true,json:async()=>({ai:true,social:true})};if(String(url).includes('/api/ai/viva')){cloudRequests26++;throw Error('Local mode must not call cloud')}return beforeHybridFetch26(url,opts)};
ctx.navigator.gpu={requestAdapter:async()=>({features:new Set(['shader-f16'])})};
ctx.Worker=class{constructor(url,opts){assert.equal(url,'/device-ai-worker.mjs');assert.equal(opts.type,'module');workerCreates26++}postMessage(m){if(m.op==='load'){this.model=m.model;this.onmessage?.({data:{rid:m.rid,event:'progress',progress:.5}});this.onmessage?.({data:{rid:m.rid,ok:true,value:{model:m.model}}})}else if(m.op==='chat'){localRequests26++;if(m.schema.properties.ok){this.onmessage?.({data:{rid:m.rid,ok:true,value:{text:'{"ok":true}',model:this.model}}});return}if(m.schema.properties.summary){this.onmessage?.({data:{rid:m.rid,ok:true,value:{text:JSON.stringify({summary:[{text:'Ribozom protein sentezler.',sourceId:'S1'}],questions:[{question:'Protein sentezinde hangi yapı görev alır?',sourceId:'S1'}]}),model:this.model}}});return}const phase=m.schema.properties.kind.enum[0],quote=m.schema.properties.quote.enum[0];this.onmessage?.({data:{rid:m.rid,ok:true,value:{text:JSON.stringify({kind:phase,message:phase==='followup'?'Neden böyle düşündün?':'Kaynağa göre değerlendirme.',quote:invalidLocal26?'invalid source':quote,ratings:phase==='followup'?[]:[4,3,2,4]}),model:this.model}}})}else if(m.op==='cache')this.onmessage?.({data:{rid:m.rid,ok:true,value:{cached:true}}})}terminate(){workerTerminations26++}};
vm.runInContext("navigate('vivaVoice')",ctx);await vm.runInContext('refreshAI23()',ctx);document.getElementById('deviceModel26').value='small';document.getElementById('deviceDownloadConsent26').checked=true;await vm.runInContext('loadDevice26()',ctx);
assert.ok(vm.runInContext('deviceIsReady26()',ctx));assert.equal(localRequests26,1);assert.equal(workerCreates26,1);assert.match(document.getElementById('deviceStatus26').textContent,/üretim testi başarılı/);
document.getElementById('voiceSource23').value='custom';document.getElementById('voiceSource23').dispatchEvent({type:'change'});document.getElementById('voiceTopic23').value='Voice test';document.getElementById('voiceCount23').value='1';document.getElementById('voiceFollow23').value='1';document.getElementById('voiceEngine23').value='auto';document.getElementById('voiceConsent23').checked=true;document.getElementById('voiceSetupForm23').onsubmit({preventDefault(){}});
assert.equal(vm.runInContext('v23.active.engine',ctx),'device');
document.getElementById('voiceDraft23').value='Short local answer';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.turns.length',ctx),1);assert.match(document.getElementById('voiceQuestion23').textContent,/Neden/);
document.getElementById('voiceDraft23').value='Local follow-up answer';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});invalidLocal26=true;await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.draft',ctx),'Local follow-up answer');assert.equal(vm.runInContext('v23.active.review',ctx),null);assert.equal(cloudRequests26,0);
invalidLocal26=false;await vm.runInContext('submitVoice23()',ctx);assert.equal(vm.runInContext('v23.active.review.method',ctx),'device');assert.equal(vm.runInContext('Voice23.score(v23.active.review)',ctx),83);document.getElementById('voiceNext23').click();assert.equal(vm.runInContext('v23.history[0].results[0].model',ctx),'Qwen2.5-0.5B-Instruct-q4f16_1-MLC');assert.equal(vm.runInContext('validateBackup(snapshot()).vivaVoice.history[0].results[0].method',ctx),'device');assert.equal(cloudRequests26,0);
document.getElementById('deviceStudyText26').value='Ribozomlar protein sentezinde görev alır. Mitokondri enerji üretiminde rol oynar.';document.getElementById('deviceStudyText26').dispatchEvent({type:'input'});await vm.runInContext('generateStudy26()',ctx);assert.equal(vm.runInContext('studyResult26.questions[0].evidence',ctx),'Ribozomlar protein sentezinde görev alır.');assert.match(document.getElementById('deviceStudyOutput26').textContent,/Protein sentezinde/);assert.equal(cloudRequests26,0);
document.getElementById('deviceRelease26').click();assert.equal(vm.runInContext('deviceIsReady26()',ctx),false);assert.ok(workerTerminations26>=1);document.getElementById('voiceConsent23').checked=false;assert.equal(vm.runInContext("voiceRoute23('auto')",ctx),'local');ctx.fetch=beforeHybridFetch26;
console.log('PASS hybrid mocked WebGPU load/real protocol, local-first route, adaptive question, invalid output preserves draft, zero cloud calls, report, backup, local source workshop, release and consent fallback');

// Integrated Synapse queue: actual distinct problem evidence, deduplication, objective retry,
// transactional card scheduling, resume, collision-safe planning, and oral handoff.
vm.runInContext("navigate('synapse');const synQuestionTest27={id:'syn-bank-test27',question:'Synapse unique test question?',answer:'Correct option',options:['Correct option','Wrong 1','Wrong 2','Wrong 3'],topic:'Synapse test topic',source:'Test PDF',evidence:'Correct option is in source.'};data.cards.push({id:'syn-card-test27',question:synQuestionTest27.question,answer:synQuestionTest27.answer,topic:synQuestionTest27.topic,due:day(),interval:1});v4.attempts.push({id:'syn-exam-test27',name:'Synapse test exam',created:Date.now()-5000,duration:30,correct:0,wrong:1,blank:0,penalty:0,net:0,results:[{...synQuestionTest27,result:'wrong',chosen:'Wrong 1'}]});renderSynapse27()",ctx);
assert.equal(vm.runInContext("synapseRows27.filter(x=>x.q.question===synQuestionTest27.question).length",ctx),1);assert.equal(vm.runInContext("synapseRows27.find(x=>x.q.question===synQuestionTest27.question).priority",ctx),100);
vm.runInContext("startSynapse27([synapseRows27.find(x=>x.q.question===synQuestionTest27.question)])",ctx);assert.equal(vm.runInContext("v27.active.questions.length",ctx),1);assert.equal(document.getElementById('synapseAnswer27').textContent,'');
const opt27=document.getElementById('synapseOptions27').querySelectorAll('input').find(x=>x.value==='Correct option');opt27.checked=true;opt27.dispatchEvent({type:'change'});document.getElementById('synapseReveal27').click();assert.equal(document.getElementById('synapseFeedback27').textContent,'Doğru');
const beforeSynStorage27=ctx.localStorage.getItem('bilvion-synapse-v27'),beforeCore27=ctx.localStorage.getItem('focus-studio-v1'),beforePlan27=ctx.localStorage.getItem('bilvion-focus-v3'),setSyn27=ctx.localStorage.setItem;ctx.localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v3')throw Error('simulated quota');setSyn27(k,v)};
document.getElementById('synapseObjectiveNext27').click();ctx.localStorage.setItem=setSyn27;assert.equal(vm.runInContext('v27.events.length',ctx),0);assert.equal(vm.runInContext('v27.active.phase',ctx),'review');assert.equal(ctx.localStorage.getItem('bilvion-synapse-v27'),beforeSynStorage27);assert.equal(ctx.localStorage.getItem('focus-studio-v1'),beforeCore27);assert.equal(ctx.localStorage.getItem('bilvion-focus-v3'),beforePlan27);
document.getElementById('synapseObjectiveNext27').click();assert.equal(vm.runInContext('v27.events.length',ctx),1);assert.equal(vm.runInContext('v27.events[0].result',ctx),'correct');assert.equal(vm.runInContext("data.cards.find(c=>c.id==='syn-card-test27').due",ctx),vm.runInContext('v27.events[0].due',ctx));assert.equal(vm.runInContext("synapseRows27.find(x=>x.q.question===synQuestionTest27.question).channels.objective.result",ctx),'correct');assert.equal(vm.runInContext("synapseRows27.find(x=>x.q.question===synQuestionTest27.question).priority",ctx),0);assert.equal(vm.runInContext('validateBackup(snapshot()).synapse.events[0].result',ctx),'correct');
console.log('PASS Synapse deduplicated objective/card evidence, hidden source answer, transactional rollback, verified correction, card scheduling and backup');
vm.runInContext("data.cards.push({id:'syn-self-test27',question:'Synapse open test?',answer:'Source answer',topic:'Synapse test topic',due:day()});renderSynapse27();startSynapse27([synapseRows27.find(e=>e.q.question==='Synapse open test?')])",ctx);document.getElementById('synapseDraft27').value='A saved recall draft';document.getElementById('synapseDraft27').dispatchEvent({type:'input'});document.getElementById('synapsePause27').click();assert.equal(vm.runInContext('v27.active.draft',ctx),'A saved recall draft');vm.runInContext("navigate('synapse')",ctx);assert.equal(document.getElementById('synapseDraft27').value,'A saved recall draft');document.getElementById('synapseReveal27').click();document.querySelector('[data-synapse-grade27="hard"]').click();assert.equal(vm.runInContext('v27.events.at(-1).method',ctx),'recall');assert.equal(vm.runInContext('v27.events.at(-1).result',ctx),null);assert.equal(vm.runInContext('v27.events.at(-1).interval',ctx),1);
document.getElementById('synapsePlanDate27').value=vm.runInContext('S27.plus(day(),45)',ctx);document.getElementById('synapsePlanTime27').value='10:00';document.getElementById('synapsePlanMinutes27').value='25';const oldPlanCount27=vm.runInContext('learning3.blocks.length',ctx);document.getElementById('synapsePlanForm27').onsubmit({preventDefault(){}});assert.equal(vm.runInContext('learning3.blocks.length',ctx),oldPlanCount27+1);document.getElementById('synapsePlanForm27').onsubmit({preventDefault(){}});assert.equal(vm.runInContext('learning3.blocks.length',ctx),oldPlanCount27+1);assert.match(document.getElementById('synapsePlanStatus27').textContent,/çakışıyor/);assert.equal(vm.runInContext("synapseCollision27([{date:'2026-12-14',time:'23:55',duration:35}],'2026-12-15','00:10',20)",ctx),true);
vm.runInContext("openSynapseVoice27([synapseRows27.find(e=>e.q.question==='Synapse open test?')])",ctx);assert.equal(document.getElementById('voiceSource23').value,'synapse');assert.equal(vm.runInContext("poolBySource19('synapse')[0].question",ctx),'Synapse open test?');document.querySelector('[data-dock27="synapse"]').click();assert.ok(document.getElementById('synapse').classList.contains('active'));
console.log('PASS Synapse actual recall draft resume, distinct self grading, planner collision guard including midnight, voice handoff and mobile dock');

// Batch import: local hash preview, duplicate detection, explicit commit and Voyager linkage.
vm.runInContext("navigate('library');",ctx);
const batchFileFixture27=(name,content)=>({name,type:'text/plain',size:new TextEncoder().encode(content).length,arrayBuffer:async()=>new TextEncoder().encode(content).buffer,text:async()=>content});
const fileBatchA27=batchFileFixture27('batch-med-1.txt','First study note for batch import.'),fileBatchB27=batchFileFixture27('batch-med-duplicate.txt','First study note for batch import.'),fileBatchC27=batchFileFixture27('batch-med-2.txt','Second independent study note.');
const batchInputTest27=document.getElementById('batchFiles27');batchInputTest27.files=[fileBatchA27,fileBatchB27,fileBatchC27];batchInputTest27.dispatchEvent({type:'change'});
const batchBefore27=(await vm.runInContext("libRequest('getAll')",ctx)).length;const topicBeforeBatch27=vm.runInContext('v22.topics.length',ctx);
document.getElementById('batchProject27').value=vm.runInContext('v22.projects[0].id',ctx);document.getElementById('batchEstimate27').value='45';await vm.runInContext('previewBatch27()',ctx);
assert.equal(vm.runInContext('batchPlan27.accepted',ctx),2);assert.equal(vm.runInContext("batchPlan27.rows.filter(r=>r.status==='duplicate').length",ctx),1);assert.equal((await vm.runInContext("libRequest('getAll')",ctx)).length,batchBefore27);
await vm.runInContext('applyBatch27()',ctx);assert.equal((await vm.runInContext("libRequest('getAll')",ctx)).length,batchBefore27+2);assert.equal(vm.runInContext('v22.topics.length',ctx),topicBeforeBatch27+2);assert.equal(vm.runInContext("v22.topics.find(t=>t.title==='batch-med-1').estimate",ctx),45);assert.equal(vm.runInContext("v22.topics.find(t=>t.title==='batch-med-1').resources.length",ctx),1);
const batchSaved27=(await vm.runInContext("libRequest('getAll')",ctx)).find(r=>r.title==='batch-med-1');assert.equal(batchSaved27.text,'First study note for batch import.');assert.ok(/^[a-f0-9]{64}$/.test(batchSaved27.fileHash));
batchInputTest27.files=[fileBatchB27];batchInputTest27.dispatchEvent({type:'change'});await vm.runInContext('previewBatch27()',ctx);assert.equal(vm.runInContext('batchPlan27.accepted',ctx),0);assert.match(document.getElementById('batchStatus27').textContent,/1 aynı içerik/);
console.log('PASS batch library preview, SHA-256 duplicate skip, explicit commit, saved resources and Voyager topic linkage');

// Hands-free only after explicit opt-in, natural completion, and no manual stop.
vm.runInContext("openSynapseVoice27([synapseRows27.find(e=>e.q.question==='Synapse open test?')])",ctx);
document.getElementById('voiceEngine23').value='local';document.getElementById('voiceFollow23').value='0';document.getElementById('voiceCount23').value='1';
document.getElementById('voiceHandsfree27').checked=true;document.getElementById('voiceHandsfree27').dispatchEvent({type:'change'});document.getElementById('voiceAutoSend27').checked=true;document.getElementById('voiceAutoSend27').dispatchEvent({type:'change'});
document.getElementById('voiceSetupForm23').onsubmit({preventDefault(){}});await new Promise(r=>setTimeout(r,25));assert.equal(vm.runInContext('voiceListening23',ctx),true);assert.equal(currentRecognition23.continuous,false);
currentRecognition23.onresult({results:[Object.assign([{transcript:'Elle durdurulan cevap'}],{isFinal:true})]});document.getElementById('voiceMicStop23').click();await new Promise(r=>setTimeout(r,20));assert.equal(vm.runInContext('v23.active.review',ctx),null);assert.equal(document.getElementById('voiceDraft23').value,'Elle durdurulan cevap');
document.getElementById('voiceDraft23').value='';document.getElementById('voiceDraft23').dispatchEvent({type:'input'});document.getElementById('voiceListen23').click();await new Promise(r=>setTimeout(r,25));assert.equal(vm.runInContext('voiceListening23',ctx),true);currentRecognition23.onresult({results:[Object.assign([{transcript:'Doğal sona eren cevap'}],{isFinal:true})]});currentRecognition23.onend();await new Promise(r=>setTimeout(r,25));assert.equal(vm.runInContext('v23.active.review.turns[0].answer',ctx),'Doğal sona eren cevap');document.getElementById('voiceNext23').click();vm.runInContext("navigate('home')",ctx);assert.equal(document.getElementById('voiceHandsfree27').checked,false);assert.equal(document.getElementById('voiceAutoSend27').checked,false);
console.log('PASS opt-in hands-free TTS-to-recognition, manual-stop safety, natural-final auto-submit and cleanup');
await vm.runInContext('runHealth7()',ctx);assert.match(document.getElementById('healthResults7').textContent,/Gerçek cihaz içi AI/);assert.match(document.getElementById('healthResults7').textContent,/Konuşma tanıma/);assert.match(document.getElementById('healthResults7').textContent,/Canlı bulut AI testi/);
let updates27=0;ctx.navigator.serviceWorker={getRegistration:async()=>({update:async()=>{updates27++},installing:null,waiting:null})};await document.getElementById('healthUpdate27').onclick();assert.equal(updates27,1);assert.match(document.getElementById('healthUpdateStatus27').textContent,/denetimi tamamlandı/);
vm.runInContext("navigate('synapse');readSynapse27();startSynapse27([synapseRows27.find(e=>e.q.question==='Synapse open test?')])",ctx);document.getElementById('healthReload27').click();assert.match(document.getElementById('healthUpdateStatus27').textContent,/Aktif çalışma/);document.getElementById('synapseEnd27').click();
console.log('PASS expanded hybrid health status, update check and active-session refresh guard');
// The global search includes the integrated learning records and direct handoff actions.
let searchable27=vm.runInContext('localRecords13()',ctx);
assert.ok(searchable27.some(x=>x.type==='goal'&&x.id.startsWith('project:')));
assert.ok(searchable27.some(x=>x.type==='review'&&x.title==='Synapse open test?'));
assert.ok(searchable27.some(x=>x.type==='voice'&&x.id.startsWith('viva-voice:')));
let reviewSearch27=searchable27.find(x=>x.type==='review'&&x.title==='Synapse open test?');reviewSearch27.action();assert.ok(document.getElementById('synapse').classList.contains('active'));assert.match(document.getElementById('synapseQueue27').textContent,/Synapse open test/);
console.log('PASS unified search for Voyager, Synapse and voice reports with direct navigation');

// Polaris: all menus, consistent selected navigation, no unbound enabled controls.
const menuMatrix28=document.querySelectorAll('.sidebar [data-view]'),viewMatrix28=document.querySelectorAll('.view');
assert.equal(menuMatrix28.length,59);assert.equal(viewMatrix28.length,menuMatrix28.length);
const allIds28=flatten(root).map(n=>n.id).filter(Boolean);assert.equal(new Set(allIds28).size,allIds28.length);
for(const nav of menuMatrix28){nav.click();await new Promise(r=>setTimeout(r,3));const section=document.getElementById(nav.dataset.view);assert.ok(section?.classList.contains('active'),nav.dataset.view+' failed to activate');assert.equal(document.querySelectorAll('.view.active').length,1);assert.equal(nav.getAttribute('aria-current'),'page');for(const b of section.querySelectorAll('button')){let form=b.parentElement;while(form&&form.tagName!=='FORM')form=form.parentElement;let bound=typeof b.onclick==='function'||(b.handlers.click||[]).length||((b.getAttribute('type')||'submit')==='submit'&&form&&typeof form.onsubmit==='function');if(!b.disabled&&!b.hidden&&!Object.hasOwn(b.attrs,'hidden'))assert.ok(bound,section.id+': '+b.id+' '+b.textContent+' unbound button')}}
assert.ok(document.getElementById('voiceConfig28').tagName==='DETAILS');assert.ok(!document.getElementById('voiceConfig28').getAttribute('open'));document.getElementById('voiceConfigure28').click();assert.ok(document.getElementById('voiceConfig28').open);
assert.ok(document.querySelector('.discovery14').querySelectorAll('.synapse-home27').length===1);
console.log('PASS Polaris: 59/59 menu navigation, selected state, no duplicate DOM IDs or unbound enabled buttons, discoverable voice settings and dashboard priority');

// Strict validation, legacy midnight collision, all-or-none scheduling, quota failure recovery.
vm.runInContext("learning3.blocks=[];save3()",ctx);
const day28='2026-12-15';
const row28=(time,duration=25,date=day28)=>({title:'Polaris plan',subject:'Medical',time,duration,date});
const commit28=rows=>vm.runInContext('commitPlan28('+JSON.stringify(rows)+')',ctx);
assert.equal(commit28([row28('25:00')]),false);assert.equal(commit28([row28('08:60')]),false);assert.equal(commit28([row28('08:00',25,'2026-02-30')]),false);assert.equal(commit28([row28('23:50')]),false);
assert.equal(commit28([row28('08:00')]),true);assert.equal(commit28([row28('09:00'),row28('08:15')]),false);assert.equal(vm.runInContext('learning3.blocks.length',ctx),1);assert.equal(commit28([row28('08:25')]),true);
vm.runInContext("learning3.blocks.push({id:'legacy-midnight',title:'old',subject:'General',date:'2026-12-14',time:'23:45',duration:45,done:false});save3()",ctx);assert.equal(commit28([row28('00:15')]),false);assert.equal(commit28([row28('00:30')]),true);
const previousPlan28=localStorage.getItem('bilvion-focus-v3'),beforePlanCount28=vm.runInContext('learning3.blocks.length',ctx),put28=localStorage.setItem;
localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v3')throw Error('Quota');put28(k,v)};
assert.equal(commit28([row28('10:00')]),false);assert.equal(vm.runInContext('learning3.blocks.length',ctx),beforePlanCount28);assert.equal(localStorage.getItem('bilvion-focus-v3'),previousPlan28);localStorage.setItem=put28;
console.log('PASS Polaris: planner invalid date/time, midnight bounds, equal-edge scheduling, multi-block atomicity, quota rollback');

// Storage errors leave task form, cards and exam attempt recoverable, with no false result journal.
const taskCount28=vm.runInContext('data.tasks.length',ctx),cardCount28=vm.runInContext('data.cards.length',ctx);
localStorage.setItem=(k,v)=>{if(k==='focus-studio-v1')throw Error('Quota');put28(k,v)};
document.getElementById('quickTitle').value='Unsaved task';
document.getElementById('quickTask').onsubmit({preventDefault(){}});
assert.equal(document.getElementById('quickTitle').value,'Unsaved task');assert.equal(vm.runInContext('data.tasks.length',ctx),taskCount28);
document.getElementById('cardQuestion').value='Unsaved question';document.getElementById('cardAnswer').value='Unsaved answer';document.getElementById('cardForm').onsubmit({preventDefault(){},target:{reset(){throw Error('Must not reset failed form')}}});assert.equal(vm.runInContext('data.cards.length',ctx),cardCount28);
document.getElementById('notesInput').value='Unsaved note';document.getElementById('notesInput').oninput({target:document.getElementById('notesInput')});assert.match(document.getElementById('noteSaved').textContent,/Kaydedilemedi/);assert.equal(vm.runInContext('data.notes',ctx),'Unsaved note');localStorage.setItem=put28;
vm.runInContext("v4.active=null;paper10=null;startExam4('Polaris safe submit',[{id:'safe28',question:'Test?',answer:'Yes',options:['Yes','No'],topic:'Test'}],10,0);v4.active.answers.safe28='Yes';save4()",ctx);
let attempts28=vm.runInContext('v4.attempts.length',ctx);
localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v4')throw Error('Quota');put28(k,v)};
assert.equal(vm.runInContext('finishExam4(false)',ctx),false);assert.equal(vm.runInContext('v4.attempts.length',ctx),attempts28);assert.equal(vm.runInContext('v4.active.answers.safe28',ctx),'Yes');
localStorage.setItem=put28;assert.equal(vm.runInContext('finishExam4(false)',ctx),true);assert.equal(vm.runInContext('v4.attempts.length',ctx),attempts28+1);
vm.runInContext("paper10={id:'paper28',count:4,minutes:20,start:Date.now(),end:Date.now()+1200000,answers:{'0':'A'},flags:[]};savePaper10()",ctx);
let beforePaper28=localStorage.getItem('bilvion-paper-result-v10');
localStorage.setItem=(k,v)=>{if(k==='bilvion-paper-exam-v10')throw Error('Quota');put28(k,v)};
assert.equal(vm.runInContext('finishPaper10(false)',ctx),false);assert.equal(vm.runInContext("paper10.answers['0']",ctx),'A');assert.equal(localStorage.getItem('bilvion-paper-result-v10'),beforePaper28);
localStorage.setItem=put28;assert.equal(vm.runInContext('finishPaper10(false)',ctx),true);assert.equal(vm.runInContext('paper10',ctx),null);
console.log('PASS Polaris: failed core storage preserves form/draft; failed bank and optical hand-in retain active answers and support successful retry');
// A locked/expired answer sheet cannot be edited, and paper/bank cannot overlap.
vm.runInContext("paper10={id:'paper-lock28',count:4,minutes:20,start:Date.now(),end:Date.now()+1200000,answers:{'0':'A'},flags:[]};savePaper10();hallMode10='paper'",ctx);
assert.equal(vm.runInContext("startExam4('Conflict',[{id:'c',question:'Q?',answer:'A',options:['A','B'],topic:'T'}],10,0)",ctx),false);
localStorage.setItem=(k,v)=>{if(k==='bilvion-paper-exam-v10')throw Error('Quota');put28(k,v)};
vm.runInContext("hallSelect10(0,'B')",ctx);assert.equal(vm.runInContext("paper10.answers['0']",ctx),'A');
localStorage.setItem=put28;vm.runInContext("paper10.end=Date.now()-1000;paperRetry28=Date.now()+60000;hallSelect10(0,'C')",ctx);assert.equal(vm.runInContext("paper10.answers['0']",ctx),'A');assert.equal(vm.runInContext('finishPaper10(false)',ctx),true);
console.log('PASS Polaris: mutually exclusive bank/paper exams, failed marking preserves prior choice and elapsed deadline locks answers');
// Leaving a room synchronously cancels pending permission and stops any late stream.
let permissionResolve28,lateStops28=0,permissionCalls28=0;
ctx.navigator.mediaDevices={getUserMedia:()=>{permissionCalls28++;return new Promise(r=>permissionResolve28=r)}};
vm.runInContext("room={code:'QA28',name:'QA room',role:'owner',scene:'night'};roomUI()",ctx);
const pendingRoom28=vm.runInContext('startRoomMedia28(true)',ctx);
assert.equal(vm.runInContext('roomMediaPending28',ctx),true);assert.equal(document.getElementById('startAudioOnly').disabled,true);
await vm.runInContext('startRoomMedia28(false)',ctx);assert.equal(permissionCalls28,1);
const leaveRoomTask28=document.getElementById('leaveRoom').onclick();
assert.equal(vm.runInContext('room',ctx),null);assert.equal(vm.runInContext('media',ctx),null);
permissionResolve28({getTracks:()=>[{stop(){lateStops28++}}]});await pendingRoom28;await leaveRoomTask28;
assert.equal(lateStops28,1);assert.equal(vm.runInContext('media',ctx),null);assert.equal(vm.runInContext('roomMediaPending28',ctx),false);
console.log('PASS Polaris: concurrent media permission guarded, leave cancels pending access, late microphone/camera stream stops immediately');

// Ultra Pro: scoped source evidence and atomic linked route integration.
const ultraDateTest29=vm.runInContext('V22.nextDay(day(),1)',ctx),ultraDeadlineTest29=vm.runInContext('V22.nextDay(day(),30)',ctx);
vm.runInContext(`v4.active=null;paper10=null;v19.active=null;v23.active=null;v27.active=null;practice9=null;nexusCrossTab20=false;v22=V22.sanitize({projects:[{id:'ultra-project29',title:'Pediatri Ultra QA',deadline:'${ultraDeadlineTest29}'}],topics:[{id:'ultra-topic29',projectId:'ultra-project29',title:'Pediatri QA',estimate:95,priority:'high',status:'new',resources:['ultra-resource29']}]});learning3.blocks=[{id:'occupied29',title:'Existing appointment',subject:'Other',date:'${ultraDateTest29}',time:'09:00',duration:20,done:false}];data.cards=[{id:'ultra-card29',question:'Pediatri QA soru?',answer:'Kaynak cevap',topic:'Pediatri QA',due:day()},{id:'unlinked-card29',question:'Different subject?',answer:'Answer',topic:'Physics',due:day()}]`,ctx);
await vm.runInContext("libRequest('put',{id:'ultra-resource29',title:'Pediatri QA TXT',topic:'Pediatri QA',created:Date.now(),text:'Kaynak çalışma notu.',file:null})",ctx);
vm.runInContext("navigate('ultra')",ctx);await vm.runInContext('ultraRefresh29()',ctx);
document.getElementById('ultraGoal29').value='ultra-project29';document.getElementById('ultraMode29').value='curriculum';document.getElementById('ultraGoal29').onchange();
assert.equal(vm.runInContext("ultraState29.scopeSources.length",ctx),1);assert.ok(vm.runInContext("ultraRows29.every(r=>r.q.topic==='Pediatri QA')",ctx));assert.match(document.getElementById('ultraSourceList29').textContent,/Pediatri QA TXT/);
document.getElementById('ultraDate29').value=ultraDateTest29;document.getElementById('ultraTime29').value='09:00';document.getElementById('ultraWindow29').value='120';document.getElementById('ultraGap29').value='5';vm.runInContext('ultraPreviewRoute29()',ctx);
assert.ok(vm.runInContext("ultraPreview29.result.rows.some(r=>r.kind==='curriculum')",ctx));assert.equal(vm.runInContext("ultraPreview29.result.rows[0].time",ctx),'09:20');assert.equal(vm.runInContext('learning3.blocks.length',ctx),1);
let ultraBefore29=vm.runInContext('ultraPreview29.result.rows.length',ctx);await vm.runInContext('ultraApply29()',ctx);assert.equal(vm.runInContext('learning3.blocks.length',ctx),1+ultraBefore29);assert.equal(vm.runInContext('v22.planLinks.length',ctx),1);assert.ok(vm.runInContext("learning3.blocks.some(b=>b.id===v22.planLinks[0].id&&b.title.startsWith('Ultra · '))",ctx));assert.equal(vm.runInContext('ultraPreview29',ctx),null);
assert.match(document.getElementById('ultraSavedDate29').textContent,new RegExp(ultraDateTest29));assert.ok(document.getElementById('ultraSaved29').querySelectorAll('input').length>=1);
const savedUltraCheck29=document.getElementById('ultraSaved29').querySelectorAll('input')[0];savedUltraCheck29.checked=true;savedUltraCheck29.onchange();assert.ok(vm.runInContext("learning3.blocks.some(b=>b.title.startsWith('Ultra · ')&&b.done)",ctx));assert.equal(JSON.parse(localStorage.getItem('bilvion-ultra-preferences-v29')).goal,'ultra-project29');
document.getElementById('ultraDate29').value=vm.runInContext('V22.nextDay(day(),2)',ctx);vm.runInContext('ultraPreviewRoute29()',ctx);document.getElementById('ultraWindow29').onchange();assert.ok(vm.runInContext('ultraPreview29!==null',ctx));document.getElementById('ultraWindow29').value='125';document.getElementById('ultraWindow29').oninput();assert.equal(vm.runInContext('ultraPreview29',ctx),null);vm.runInContext('ultraPreviewRoute29()',ctx);
const oldUltraPut29=localStorage.setItem,beforeUltraBlocks29=vm.runInContext('learning3.blocks.length',ctx),beforeUltraLinks29=vm.runInContext('v22.planLinks.length',ctx);
localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v3')throw Error('Quota');oldUltraPut29(k,v)};await vm.runInContext('ultraApply29()',ctx);localStorage.setItem=oldUltraPut29;assert.equal(vm.runInContext('learning3.blocks.length',ctx),beforeUltraBlocks29);assert.equal(vm.runInContext('v22.planLinks.length',ctx),beforeUltraLinks29);
console.log('PASS Ultra Pro scoped source and question evidence, collision-safe preview, atomic linked planner commit, quota rollback');

// APEX: confidence stays attached to the answer, survives backup and requires actual objective results.
const apexQAQuestions30=[{id:'apex-q1',topic:'Pediatri APEX',question:'Pediatri confidence test 1?',options:['A','B','C','D'],answer:'A',evidence:'QA source evidence',source:'QA source'},{id:'apex-q2',topic:'Pediatri APEX',question:'Pediatri confidence test 2?',options:['A','B','C','D'],answer:'B',evidence:'QA source evidence 2',source:'QA source'},{id:'apex-q3',topic:'Nefroloji APEX',question:'Renal test?',options:['A','B','C','D'],answer:'C',evidence:'QA source renal',source:'QA source'}];
vm.runInContext("v4.active=null;paper10=null;v19.active=null;v23.active=null;v27.active=null;practice9=null;nexusCrossTab20=false;v4.bank="+JSON.stringify(apexQAQuestions30)+";startExam4('APEX objective test',v4.bank.slice(0,2),10,0)",ctx);
assert.equal(vm.runInContext("writeExamConfidence30(v4.active,'apex-q1',95)",ctx),false);
assert.equal(vm.runInContext("writeExamAnswer30(v4.active,'apex-q1','B')&&writeExamConfidence30(v4.active,'apex-q1',95)",ctx),true);
assert.equal(vm.runInContext("BILVIONApex.confidence(v4.active,'apex-q1')",ctx),95);
let putApex30=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v4')throw Error('Quota');putApex30(k,v)};
assert.equal(vm.runInContext("writeExamAnswer30(v4.active,'apex-q1','A')",ctx),false);assert.equal(vm.runInContext("BILVIONApex.confidence(v4.active,'apex-q1')",ctx),95);
localStorage.setItem=putApex30;assert.equal(vm.runInContext("writeExamAnswer30(v4.active,'apex-q1','A')",ctx),true);assert.equal(vm.runInContext("BILVIONApex.confidence(v4.active,'apex-q1')",ctx),null);
vm.runInContext("writeExamAnswer30(v4.active,'apex-q1','B');writeExamConfidence30(v4.active,'apex-q1',95);showHall10('bank');hallSelect10(1,'B');writeExamConfidence30(v4.active,'apex-q2',25);renderHall10()",ctx);assert.match(document.getElementById('hallConfidence30').textContent,/Bu cevaptan ne kadar eminsin/);
assert.equal(vm.runInContext('finishExam4(false)',ctx),true);assert.deepEqual(Array.from(vm.runInContext('v4.attempts.at(-1).results.map(q=>q.confidence)',ctx)),[95,25]);
const safeApex30=vm.runInContext('validateBackup(snapshot()).assessment.attempts.at(-1)',ctx);assert.deepEqual(Array.from(safeApex30.results.map(q=>q.confidence)),[95,25]);assert.match(document.getElementById('simCalibration30').textContent,/2 güven tahmini/);
vm.runInContext("navigate('apex')",ctx);document.getElementById('apexTopic30').value='Pediatri APEX';document.getElementById('apexTopic30').onchange();
assert.equal(vm.runInContext('apexStats30.n',ctx),2);assert.equal(vm.runInContext('apexStats30.highWrong',ctx),1);assert.equal(vm.runInContext('apexStats30.lowCorrect',ctx),1);assert.equal(vm.runInContext('apexStats30.accuracy',ctx),50);
document.getElementById('apexMode30').value='risk';document.getElementById('apexCount30').value='5';document.getElementById('apexForm30').onsubmit({preventDefault(){}});assert.equal(vm.runInContext('apexPreview30.p.questions.length',ctx),2);assert.equal(document.getElementById('apexStart30').disabled,false);document.getElementById('apexStart30').click();assert.match(vm.runInContext('v4.active.name',ctx),/APEX/);vm.runInContext("finishExam4(false)",ctx);
console.log('PASS APEX: confidence setting, answer-change reset, quota rollback, immersive mode, atomic hand-in, validated backup, dashboard and real targeted exam');

// Exact quotes from local text, archived pages and an explicit page-indexed PDF scan.
await vm.runInContext("libRequest('put',{id:'apex-evidence-txt',title:'APEX notes',topic:'Pediatri',text:'Kaynak cümlesi. Hemoglobin ve solunum değerlendirmesi. Başka not.',created:Date.now(),file:null})",ctx);
await vm.runInContext("chapterReq10('put',{id:'apex-evidence-chapter',title:'APEX chapter',source:'APEX indexed PDF',first:7,last:7,pages:[{source:'APEX indexed PDF',page:7,text:'Hemoglobin and oxygen delivery source passage.'}],created:Date.now()})",ctx);
vm.runInContext("navigate('apexEvidence')",ctx);await vm.runInContext('apexLoadSources30()',ctx);
vm.runInContext("apexSelected30=new Set(['resource:apex-evidence-txt','chapter:apex-evidence-chapter']);apexRenderSources30()",ctx);
document.getElementById('apexQuery30').value='Hemoglobin';document.getElementById('apexSearchMode30').value='text';await vm.runInContext('apexRunEvidence30()',ctx);
assert.ok(vm.runInContext("apexHits30.some(h=>h.sourceId==='resource:apex-evidence-txt'&&h.page===null&&h.quote.includes('Hemoglobin'))",ctx));assert.ok(vm.runInContext("apexHits30.some(h=>h.sourceId==='chapter:apex-evidence-chapter'&&h.page===7)",ctx));assert.match(document.getElementById('apexHitList30').textContent,/Gerçek sayfa: 7/);
await vm.runInContext("libRequest('put',{id:'apex-evidence-pdf',title:'APEX page PDF',topic:'Pediatri',filename:'apex.pdf',file:{name:'apex.pdf',type:'application/pdf',arrayBuffer:async()=>new Uint8Array([1,2,3]).buffer},text:'',created:Date.now()})",ctx);
const actualApexLoad30=ctx.loadModule;let apexPDFDestroyed30=0;ctx.loadModule=async p=>p==='pdf.min.mjs'?{GlobalWorkerOptions:{},getDocument:()=>({promise:Promise.resolve({numPages:2,getPage:async n=>({getTextContent:async()=>({items:[{str:n===1?'First page unrelated':'Hemoglobin actual page 2',hasEOL:true}]})}),destroy:async()=>{apexPDFDestroyed30++}})})}:actualApexLoad30(p);
await vm.runInContext('apexLoadSources30()',ctx);vm.runInContext("apexSelected30=new Set(['resource:apex-evidence-pdf']);apexRenderSources30()",ctx);
document.getElementById('apexSearchMode30').value='pdf';document.getElementById('apexPdfFrom30').value='2';document.getElementById('apexPdfTo30').value='2';await vm.runInContext('apexRunEvidence30()',ctx);ctx.loadModule=actualApexLoad30;assert.equal(apexPDFDestroyed30,1);assert.equal(vm.runInContext('apexHits30[0].page',ctx),2);assert.equal(vm.runInContext('apexHits30[0].quote',ctx),'Hemoglobin actual page 2');assert.equal(vm.runInContext('apexSearchMeta30.pages',ctx),1);assert.match(document.getElementById('apexSourceStatus30').textContent,/1 PDF sayfası/);
console.log('PASS APEX evidence: selected text and archived page retrieval, no fabricated page numbers, explicit PDF page scan, exact quote and resource cleanup (PDF parser stub)');

// Retention recording is a two-store transaction; failed writes cannot change due dates or create phantom observations.
vm.runInContext("data.cards=[{id:'apex-ret-card',topic:'APEX',question:'Retention QA?',answer:'Source',due:day()}];learning3.reviews=[];save();save3();reviewCurrent=data.cards[0];reviewFlipped=true",ctx);
const oldRetCore30=localStorage.getItem('focus-studio-v1'),oldRetPlan30=localStorage.getItem('bilvion-focus-v3'),retPut30=localStorage.setItem;
localStorage.setItem=(k,v)=>{if(k==='bilvion-focus-v3')throw Error('Quota');retPut30(k,v)};assert.equal(vm.runInContext("commitReview30(data.cards[0],'again',0)",ctx),false);localStorage.setItem=retPut30;assert.equal(localStorage.getItem('focus-studio-v1'),oldRetCore30);assert.equal(localStorage.getItem('bilvion-focus-v3'),oldRetPlan30);assert.equal(vm.runInContext('learning3.reviews.length',ctx),0);assert.equal(vm.runInContext('data.cards[0].reviews',ctx),undefined);
assert.equal(vm.runInContext("commitReview30(data.cards[0],'good',3)",ctx),true);assert.equal(vm.runInContext('learning3.reviews.length',ctx),1);assert.equal(vm.runInContext("BILVIONApex.retention(learning3.reviews,data.cards,day()).rate",ctx),100);
console.log('PASS APEX review retention transaction, cross-store rollback and observed rate');
// Cancel a PDF scan while getPage is pending. Late text must not leak into results; document must close.
let pageResolveApex30,scanEnteredApex30=false,cancelDestroyedApex30=0;
ctx.loadModule=async p=>p==='pdf.min.mjs'?{GlobalWorkerOptions:{},getDocument:()=>({promise:Promise.resolve({numPages:2,getPage:()=>{scanEnteredApex30=true;return new Promise(r=>pageResolveApex30=r)},destroy:async()=>{cancelDestroyedApex30++}})})}:actualApexLoad30(p);
document.getElementById('apexQuery30').value='cancel test';document.getElementById('apexPdfFrom30').value='1';document.getElementById('apexPdfTo30').value='2';let pendingScanApex30=vm.runInContext('apexRunEvidence30()',ctx);
for(let i=0;i<30&&!scanEnteredApex30;i++)await new Promise(r=>setTimeout(r,5));assert.ok(scanEnteredApex30);document.getElementById('apexCancelSearch30').click();pageResolveApex30({getTextContent:async()=>({items:[{str:'cancel test text',hasEOL:true}]})});await pendingScanApex30;ctx.loadModule=actualApexLoad30;
assert.equal(cancelDestroyedApex30,1);assert.equal(vm.runInContext('apexHits30.length',ctx),0);assert.equal(vm.runInContext('apexSearchMeta30.cancelled',ctx),true);assert.match(document.getElementById('apexSourceStatus30').textContent,/durduruldu/);
console.log('PASS APEX: cancel during pending PDF page, no late evidence result, document cleanup');

// Device Lab: a real UI path with simulated GPU/worker for deterministic verification.
// These synthetic assertions cannot establish physical GPU or mobile device performance.
vm.runInContext("v4.active=null;paper10=null;v19.active=null;v23.active=null;v27.active=null;practice9=null;nexusCrossTab20=false;room=null;media=null;terminateDevice26('',false);navigate('deviceLab');labNew31('Synthetic QA, not physical')",ctx);
ctx.performance={now:()=>Date.now()};ctx.GPUBufferUsage={STORAGE:1,COPY_SRC:2,MAP_READ:4,COPY_DST:8};ctx.GPUMapMode={READ:1};
let labDestroyedGPU31=0,gpuMockResults31=true;
const fakeGPU31={info:{vendor:'nvidia',description:'Synthetic adapter',isFallbackAdapter:false},features:new Set(['shader-f16'])};
ctx.navigator.gpu={requestAdapter:async()=>fakeGPU31};
// Use precomputed output rather than VM calls for each element.
const expectedVM31=vm.runInContext('Array.from({length:BILVIONDeviceLab.GPU_N},(_,i)=>BILVIONDeviceLab.expected(i))',ctx);
fakeGPU31.requestDevice=async()=>{let activeBuffer;return{createBuffer({size}){let buf=new ArrayBuffer(size);return{buf,mapAsync:async()=>{},getMappedRange:()=>buf,unmap(){},destroy(){}}},pushErrorScope(){},popErrorScope:async()=>null,createShaderModule:()=>({getCompilationInfo:async()=>({messages:[]})}),createComputePipelineAsync:async()=>({getBindGroupLayout:()=>({})}),createBindGroup({entries}){activeBuffer=entries[0].resource.buffer;return{}},createCommandEncoder(){let copy;return{beginComputePass(){return{setPipeline(){},setBindGroup(){},dispatchWorkgroups(){let a=new Uint32Array(activeBuffer.buf);a.set(expectedVM31);if(!gpuMockResults31)a[1]^=1},end(){}}},copyBufferToBuffer(src,so,dst,to,size){copy=()=>new Uint8Array(dst.buf).set(new Uint8Array(src.buf))},finish(){return copy}}},queue:{submit(cmds){cmds.forEach(fn=>fn())}},destroy(){labDestroyedGPU31++}}};
await vm.runInContext("labRun31('gpu',labGPU31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.gpu.state",ctx),'pass');assert.equal(vm.runInContext("labCurrent31.tests.gpu.metrics.mismatches",ctx),0);assert.equal(labDestroyedGPU31,1);
gpuMockResults31=false;await vm.runInContext("labRun31('gpu',labGPU31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.gpu.state",ctx),'fail');assert.ok(vm.runInContext("labCurrent31.tests.gpu.metrics.mismatches",ctx)>0);assert.equal(labDestroyedGPU31,2);
ctx.navigator.gpu={requestAdapter:async()=>null};await vm.runInContext("labRun31('gpu',labGPU31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.gpu.state",ctx),'unsupported');
gpuMockResults31=true;let compatibilityCalls32=[];
ctx.navigator.gpu={requestAdapter:async o=>{compatibilityCalls32.push(o?.featureLevel||o?.powerPreference||'default');return o?.featureLevel==='compatibility'?fakeGPU31:null}};
await vm.runInContext("labRun31('gpu',labGPU31)",ctx);assert.deepEqual(compatibilityCalls32,['high-performance','default','compatibility']);assert.equal(vm.runInContext("labCurrent31.tests.gpu.state",ctx),'pass');assert.equal(vm.runInContext("labCurrent31.tests.gpu.metrics.requestedCompatibility",ctx),true);
let noDownload32=0;ctx.Worker=class{constructor(){noDownload32++}};
document.getElementById('labConsent31').checked=true;document.getElementById('labModel31').value='small';await vm.runInContext("labRun31('ai',labAI31)",ctx);assert.equal(noDownload32,0);assert.equal(vm.runInContext("labCurrent31.tests.ai.state",ctx),'unsupported');assert.equal(vm.runInContext("labCurrent31.tests.ai.metrics.gpuCoreAvailable",ctx),false);
ctx.navigator.gpu={requestAdapter:async()=>fakeGPU31};let qaCalls31=0;
ctx.Worker=class{constructor(){this.model=''}postMessage(m){if(m.op==='load'){this.model=m.model;this.onmessage?.({data:{rid:m.rid,event:'progress',progress:.5}});this.onmessage?.({data:{rid:m.rid,ok:true,value:{model:m.model}}})}else if(m.op==='chat'){let answer=m.schema.properties.ok?'{"ok":true}':m.schema.properties.summary?JSON.stringify({summary:['a','b','c','d','e']}):JSON.stringify({answer:['7','S2','XZ-42'][qaCalls31++]});this.onmessage?.({data:{rid:m.rid,ok:true,value:{text:answer,model:this.model,metrics:{workerMs:85,promptTokens:44,completionTokens:8,decodeTokensPerSecond:32,prefillTokensPerSecond:80,engineFirstTokenSeconds:.2}}}})}}terminate(){}};
document.getElementById('labConsent31').checked=true;document.getElementById('labModel31').value='small';await vm.runInContext("labRun31('ai',labAI31)",ctx);assert.equal(qaCalls31,3);assert.equal(vm.runInContext("labCurrent31.tests.ai.state",ctx),'pass');assert.equal(vm.runInContext("labCurrent31.tests.ai.metrics.correct",ctx),3);assert.equal(vm.runInContext("labCurrent31.tests.ai.metrics.longFormat",ctx),true);assert.equal(vm.runInContext("labCurrent31.tests.ai.metrics.medianDecodeTokensPerSecond",ctx),32);assert.equal(vm.runInContext('deviceOp26',ctx),'');assert.equal(vm.runInContext('labOp31',ctx),null);assert.equal(vm.runInContext("BILVIONDeviceLab.sanitizeReport(JSON.parse(JSON.stringify(labCurrent31))).tests.ai.metrics.samples.length",ctx),3);
console.log('PASS Device Lab simulated GPU actual-value verification and mismatch detection, adapter denial, three fixed worker inference samples, metrics and cleanup (NOT physical GPU)');
// User-initiated media tests: late permission is stopped, TTS requires explicit audible confirmation.
let resolveMic31,lateTrackStops31=0,acClosed31=0;
ctx.AudioContext=class{resume(){return Promise.resolve()}close(){acClosed31++;return Promise.resolve()}};
ctx.navigator.mediaDevices={getUserMedia:()=>new Promise(r=>{resolveMic31=r})};
let micTask31=vm.runInContext("labRun31('mic',labMic31)",ctx);
assert.equal(vm.runInContext("labOp31.id",ctx),'mic');vm.runInContext("labCancel31('QA stop')",ctx);resolveMic31({getTracks:()=>[{stop(){lateTrackStops31++}}]});await micTask31;assert.ok(lateTrackStops31>=1);assert.equal(acClosed31,1);assert.equal(vm.runInContext("labCurrent31.tests.mic.state",ctx),'cancelled');
ctx.SpeechSynthesisUtterance=class{constructor(text){this.text=text}};ctx.speechSynthesis={getVoices:()=>[{lang:'tr-TR',localService:true}],speak(u){u.onend?.()},cancel(){}};
await vm.runInContext("labRun31('tts',labSpeak31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.tts.state",ctx),'manual');document.getElementById('labHeard31').click();assert.equal(vm.runInContext("labCurrent31.tests.tts.state",ctx),'pass');assert.equal(vm.runInContext("labCurrent31.tests.tts.metrics.heard",ctx),true);
ctx.SpeechRecognition=class{start(){this.onstart?.();this.onaudiostart?.();this.onspeechstart?.();this.onresult?.({results:[Object.assign([{transcript:'Merhaba dünya'}],{isFinal:true})]});this.onend?.()}abort(){}};document.getElementById('labSttConsent31').checked=true;await vm.runInContext("labRun31('stt',labSTT31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.stt.metrics.matchedWords",ctx),2);assert.equal(vm.runInContext("labCurrent31.tests.stt.state",ctx),'pass');assert.equal(vm.runInContext("JSON.stringify(labCurrent31).includes('Merhaba dünya')",ctx),false);
console.log('PASS Device Lab simulated late microphone cancellation, explicit TTS heard confirmation and transcript-free STT result');

assert.equal(vm.runInContext("labCurrent31.tests.stt.metrics.audioStarted",ctx),true);
ctx.SpeechRecognition=class{start(){this.onstart?.();this.onresult?.({results:[Object.assign([{transcript:'Merhaba dünya'}],{isFinal:false})]});this.onend?.()}abort(){}};await vm.runInContext("labRun31('stt',labSTT31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.stt.state",ctx),'warn');assert.equal(vm.runInContext("labCurrent31.tests.stt.metrics.finalResults",ctx),0);assert.equal(vm.runInContext("labCurrent31.tests.stt.metrics.matchedWords",ctx),0);
ctx.SpeechRecognition=class{start(){this.onerror?.({error:'network'});this.onend?.()}abort(){}};await vm.runInContext("labRun31('stt',labSTT31)",ctx);assert.equal(vm.runInContext("labCurrent31.tests.stt.metrics.errorCode",ctx),'network');assert.match(vm.runInContext("labCurrent31.tests.stt.detail",ctx),/ağ hatası/);
console.log('PASS Android recovery: compatibility GPU probe, no model download without core adapter, interim-only STT cannot pass, error-specific STT metrics');
