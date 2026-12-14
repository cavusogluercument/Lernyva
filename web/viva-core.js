'use strict';
const BILVIONViva=(()=>{
 const weights=Object.freeze([40,30,20,10]),formats=new Set(['mcq','truefalse','cloze','open','matching','oral','mechanism','clinical','card','custom']);
 const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const norm=v=>str(v,8000).replace(/[İIı]/g,'i').toLowerCase().replace(/\s+/g,' ');
 function hash(s){let a=2166136261,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=(Math.imul(b,33)^c)>>>0}return 'q'+(a>>>0).toString(36)+'-'+b.toString(36)}
 function canonical(raw,meta={}){
  const question=str(raw?.question,1500),answer=str(raw?.answer,3500);if(!question||!answer)return null;
  const options=Array.isArray(raw.options)?raw.options.slice(0,8).map(x=>str(x,600)).filter(Boolean):[],matching=raw.matching&&Array.isArray(raw.matching.left)&&Array.isArray(raw.matching.right)?{left:raw.matching.left.slice(0,8).map(x=>str(x,600)),right:raw.matching.right.slice(0,8).map(x=>str(x,300))}:null;
  const source=str(meta.source||raw.ref||raw.source,300)||'Kişisel kaynak',topic=str(meta.topic||raw.topic,120)||'Genel',kind=formats.has(raw.kind)?raw.kind:meta.kind||'open';
  return {id:hash(norm(question)+'\u0000'+norm(answer)),question,answer,topic,kind,source,evidence:str(raw.evidence,2000),options,matching}
 }
 function prompt(q){let s=q.question;if(q.options?.length)s+='\n\n'+q.options.map((x,i)=>String.fromCharCode(65+i)+') '+x).join('\n');if(q.matching)s+='\n\n'+q.matching.left.map((x,i)=>(i+1)+'. '+x).join('\n')+'\n\n'+q.matching.right.map((x,i)=>String.fromCharCode(65+i)+') '+x).join('\n');return s}
 function dedupe(pool){const map=new Map();for(let raw of pool||[]){const q=canonical(raw);if(!q)continue;const k=norm(q.question)+'\u0000'+norm(q.answer),old=map.get(k);if(!old||q.evidence.length>old.evidence.length)map.set(k,q);if(map.size>=5000)break}return [...map.values()]}
 function score(values){if(!Array.isArray(values)||values.length!==4||values.some(n=>!Number.isInteger(n)||n<0||n>4))return null;return Math.round(values.reduce((a,v,i)=>a+v*weights[i]/4,0))}
 function dueDate(score,date){const d=new Date(date);if(!Number.isFinite(d.getTime()))return 0;d.setDate(d.getDate()+(score<50?1:score<70?2:score<85?4:7));return d.getTime()}
 function result(q,ratings,answer,elapsed,at){const s=score(ratings);if(!q||s===null)return null;let time=Number.isFinite(at)?at:Date.now();return {qid:q.id,ratings:[...ratings],score:s,answer:str(answer,2500),elapsed:Math.max(0,Math.min(86400,Math.round(Number(elapsed)||0))),at:time,due:dueDate(s,time)}}
 function cleanSession(raw,active=false){
  if(!raw||typeof raw.id!=='string'||!raw.id.length||raw.id.length>120)return null;const questions=dedupe(Array.isArray(raw.questions)?raw.questions.slice(0,20):[]);if(!questions.length)return null;
  const results=[];for(let i=0;i<Math.min(questions.length,Array.isArray(raw.results)?raw.results.length:0);i++){const x=raw.results[i],q=questions[i];if(x?.qid!==q.id)break;const r=result(q,x.ratings,x.answer,x.elapsed,x.at);if(!r)break;results.push(r)}
  if(active&&results.length>=questions.length)return null;
  const seconds=[30,60,90,120,180].includes(raw.seconds)?raw.seconds:90,started=Number.isFinite(raw.started)?raw.started:Date.now();
  const out={id:raw.id,title:str(raw.title,120)||'Sözlü prova',mode:['recall','oral','clinical'].includes(raw.mode)?raw.mode:'oral',seconds,autoCards:!!raw.autoCards,started,questions,results};
  if(active){out.qStarted=Number.isFinite(raw.qStarted)?raw.qStarted:started;out.phase=raw.phase==='grade'?'grade':'answer';out.draft=str(raw.draft,2500);out.ratings=Array.isArray(raw.ratings)&&raw.ratings.length===4?raw.ratings.map(x=>Number.isInteger(x)&&x>=0&&x<=4?x:null):[null,null,null,null];out.revealedAt=Number.isFinite(raw.revealedAt)?raw.revealedAt:null;out.pausedAt=Number.isFinite(raw.pausedAt)?raw.pausedAt:null}
  else out.finished=Number.isFinite(raw.finished)?raw.finished:started;
  return out;
 }
 function sanitize(raw){
  const history=[],ids=new Set();for(let s of (Array.isArray(raw?.history)?raw.history:[]).slice(0,60)){const q=cleanSession(s);if(q&&!ids.has(q.id)){ids.add(q.id);history.push(q)}}
  const active=cleanSession(raw?.active,true);return {custom:dedupe((Array.isArray(raw?.custom)?raw.custom:[]).slice(0,200)),history,active:active&&!ids.has(active.id)?active:null};
 }
 function latest(history){const out=new Map();for(let s of history||[])for(let i=0;i<s.results.length;i++){let r=s.results[i],q=s.questions[i],prev=out.get(q.id);if(!prev||r.at>prev.result.at)out.set(q.id,{question:q,result:r})}return out}
 function prioritize(pool,history,now=Date.now(),weakOnly=false){const last=latest(history);return dedupe(pool).filter(q=>!weakOnly||((last.get(q.id)?.result.score??100)<70)).sort((a,b)=>{let x=last.get(a.id)?.result,y=last.get(b.id)?.result;const rank=r=>!r?1:r.score<70?(r.due<=now?0:2):r.due<=now?3:4;return rank(x)-rank(y)||(x?.score??0)-(y?.score??0)||(x?.at??0)-(y?.at??0)||a.id.localeCompare(b.id)})}
 function stats(s){let count=s?.results.length||0;return{count,total:s?.questions.length||0,score:count?Math.round(s.results.reduce((n,r)=>n+r.score,0)/count):null,weak:s?.results.filter(r=>r.score<70).length||0}}
 function merge(current,incoming){const a=sanitize(current),b=sanitize(incoming),ids=new Set(a.history.map(s=>s.id));for(const s of b.history)if(!ids.has(s.id)&&a.history.length<60&&s.id!==a.active?.id){a.history.push(s);ids.add(s.id)}a.history.sort((x,y)=>y.finished-x.finished);a.custom=dedupe([...a.custom,...b.custom]).slice(0,200);if(!a.active&&b.active&&!ids.has(b.active.id))a.active=b.active;return a}
 return Object.freeze({weights,canonical,dedupe,prompt,score,result,sanitize,prioritize,latest,stats,merge});
})();
