/* APEX study science: objective calibration, interleaved selection and lexical evidence retrieval.
   Pure functions: no model calls, no storage, no network. */
(function(root){
'use strict';
const PROBABILITIES=Object.freeze([25,50,75,95]);
const validConfidence=x=>typeof x==='number'&&PROBABILITIES.includes(x);
const norm=s=>String(s??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
const key=q=>norm(q?.question)+'\u0001'+norm(q?.answer);
const realAnswer=q=>q&&['correct','wrong'].includes(q.result)&&typeof q.chosen==='string'&&Array.isArray(q.options)&&q.options.includes(q.chosen)&&q.options.includes(q.answer);
function confidence(a,id){if(!a||!a.answers||!a.confidence||!Object.hasOwn(a.confidence,id)||!Object.hasOwn(a.answers,id))return null;let x=a.confidence[id];return x&&validConfidence(x.value)&&typeof x.choice==='string'&&x.choice===a.answers[id]?x.value:null}
function observations(attempts,opts={}){
 const rows=[];for(const a of Array.isArray(attempts)?attempts:[]){if(!a||!Number.isFinite(a.created)||a.created<(opts.since??0)||!Array.isArray(a.results))continue;for(let q of a.results){if(!cleanQuestion(q)||opts.topic&&norm(q.topic)!==norm(opts.topic))continue;let chosen=typeof q.chosen==='string'&&q.options.includes(q.chosen)?q.chosen:null,result=chosen===null?'blank':chosen===q.answer?'correct':'wrong',safe={...q,chosen,result};const rated=realAnswer(safe)&&validConfidence(q.confidence);rows.push({q:safe,attemptId:a.id,attemptName:a.name,at:a.created,p:rated?q.confidence:null,result,correct:result==='correct',key:key(q)})}}
 return rows;
}
function latest(rows){const map=new Map();for(const r of rows){let old=map.get(r.key);if(!old||r.at>=old.at)map.set(r.key,r)}return [...map.values()]}
function calibration(rows){
 const answered=rows.filter(r=>r.result!=='blank'),rated=answered.filter(r=>validConfidence(r.p)),n=rated.length,correct=rated.filter(r=>r.correct).length,avg=n?rated.reduce((s,r)=>s+r.p,0)/n:null,accuracy=n?100*correct/n:null;
 let bins=PROBABILITIES.map(p=>{let list=rated.filter(r=>r.p===p),c=list.filter(r=>r.correct).length;return{p,n:list.length,correct:c,accuracy:list.length?100*c/list.length:null}});
 return {n,answered:answered.length,blank:rows.length-answered.length,unrated:answered.length-n,correct,accuracy,avg,bias:n?avg-accuracy:null,brier:n?rated.reduce((s,r)=>s+Math.pow(r.p/100-Number(r.correct),2),0)/n:null,highWrong:rated.filter(r=>r.p>=75&&!r.correct).length,lowCorrect:rated.filter(r=>r.p<=50&&r.correct).length,bins};
}
function risks(rows){return latest(rows).filter(r=>validConfidence(r.p)&&((!r.correct&&r.p>=75)||(r.correct&&r.p<=50))).sort((a,b)=>Number(b.correct===false)-Number(a.correct===false)||b.at-a.at)}
function cleanQuestion(q){
 if(!q||typeof q.id!=='string'||!q.id||typeof q.question!=='string'||!q.question.trim()||typeof q.answer!=='string'||!Array.isArray(q.options)||![2,4,5].includes(q.options.length)||q.options.some(x=>typeof x!=='string'||!x.trim())||new Set(q.options.map(norm)).size!==q.options.length||!q.options.includes(q.answer))return null;
 return {id:q.id,topic:q.topic||'Genel',question:q.question,answer:q.answer,options:[...q.options],evidence:q.evidence||'',source:q.source||''};
}
function diagnostic(bank,attempts,mode='mixed',topic='',count=10){
 if(!['mixed','risk','weak','unseen'].includes(mode)||!Number.isInteger(count)||count<1||count>100)throw Error('Geçerli tanı modu ve 1–100 soru seç.');
 const obs=observations(attempts),byKey=new Map(latest(obs).map(r=>[r.key,r])),pool=new Map(),ids=new Set();
 // Prefer live bank items. Past objective questions remain eligible even if absent from bank.
 for(const raw of [...(bank||[]),...latest(obs).map(r=>r.q)]){let q=cleanQuestion(raw);if(!q||topic&&norm(q.topic)!==norm(topic)||ids.has(q.id)||pool.has(key(q)))continue;ids.add(q.id);pool.set(key(q),q)}
 let selected=[];for(const [k,q] of pool){let last=byKey.get(k),risk=last&&validConfidence(last.p)&&(!last.correct&&last.p>=75||last.correct&&last.p<=50),weak=last&&['wrong','blank'].includes(last.result);if(mode==='risk'&&!risk||mode==='weak'&&!weak||mode==='unseen'&&last)continue;
 let priority=risk?(last.correct?75:120):weak?95:!last?60:35;selected.push({q,priority,k});}
 selected.sort((a,b)=>b.priority-a.priority||a.k.localeCompare(b.k,'tr'));const groups=new Map();for(let e of selected){let t=norm(e.q.topic),g=groups.get(t)||[];g.push(e.q);groups.set(t,g)}
 const questions=[];while(questions.length<count&&[...groups.values()].some(g=>g.length)){for(let g of groups.values()){if(g.length&&questions.length<count)questions.push(g.shift())}}
 const byTopic={};for(const q of questions){let label=q.topic;Object.defineProperty(byTopic,label,{value:(Object.hasOwn(byTopic,label)?byTopic[label]:0)+1,writable:true,enumerable:true,configurable:true})}
 return{questions,available:selected.length,topics:Object.entries(byTopic),mode,requested:count};
}
function retention(reviews,cards,since){
 let cardMap=new Map((cards||[]).map(c=>[c.id,c])),seen=new Set(),days=new Map(),byCard=new Map();let total=0,pass=0;
 for(let r of reviews||[]){if(!r||!cardMap.has(r.card)||typeof r.day!=='string'||r.day<since||!['again','hard','good'].includes(r.grade))continue;let x=byCard.get(r.card)||{card:cardMap.get(r.card),again:0,n:0,days:new Set()};x.n++;if(r.grade==='again'){x.again++;x.days.add(r.day)}byCard.set(r.card,x);
 let k=r.card+'\u0000'+r.day;if(seen.has(k))continue;seen.add(k);let d=days.get(r.day)||{day:r.day,n:0,pass:0};d.n++;if(r.grade!=='again'){d.pass++;pass++}days.set(r.day,d);total++}
 return{total,pass,rate:total?100*pass/total:null,days:[...days.values()].sort((a,b)=>a.day.localeCompare(b.day)),difficult:[...byCard.values()].filter(x=>x.again>=2).map(x=>({...x,days:x.days.size})).sort((a,b)=>b.days-a.days||b.again-a.again)};
}
const STOP=new Set(['ve','veya','ile','bir','bu','su','icin','gibi','nedir','nasil','ne','olan','olarak','da','de','mi','mu','midir','the','and','for','of','what','how','is','are','a','an','in','on','to']);
function tokens(s){return (norm(s).match(/[a-z0-9]+/g)||[])}
function queryTerms(q){const raw=tokens(q),terms=[...new Set(raw.filter(t=>t.length>=2&&!STOP.has(t)))].slice(0,12);return terms.length?terms:[...new Set(raw.filter(t=>t.length>=2))].slice(0,12)}
function spans(text,max=680,overlap=90){
 text=String(text||'');const out=[];if(!text.trim())return out;
 // Offsets refer to exact saved text; always return verbatim substrings.
 for(let start=0;start<text.length;){let end=Math.min(text.length,start+max);if(end<text.length){let br=Math.max(text.lastIndexOf('\n',end),text.lastIndexOf('. ',end),text.lastIndexOf(' ',end));if(br>start+Math.floor(max*.60))end=br+1}let raw=text.slice(start,end),offset=raw.search(/\S/);if(offset>=0){let quote=raw.trim();if(quote)out.push({start:start+offset,end:start+offset+quote.length,quote})}if(end===text.length)break;start=Math.max(start+1,end-overlap)}
 return out;
}
function searchDocument(doc,query,limit=8){
 const terms=queryTerms(query);if(!terms.length)return[];const phrase=norm(query),out=[];
 for(let span of spans(doc.text)){const words=tokens(span.quote),set=new Set(words);let matches=terms.filter(t=>set.has(t)||t.length>=4&&words.some(w=>w.startsWith(t)&&w.length<=t.length+6));if(!matches.length)continue;let exact=phrase.length>=4&&norm(span.quote).includes(phrase),score=matches.length/terms.length*100+(exact?24:0)+Math.min(10,words.filter(w=>terms.includes(w)).length);
 out.push({...span,docId:doc.id,sourceId:doc.sourceId,kind:doc.kind,title:doc.title,topic:doc.topic,page:Number.isInteger(doc.page)&&doc.page>0?doc.page:null,matched:matches.length,terms:terms.length,score})}
 // Suppress overlapping quotes from the same page/text so a single paragraph does not dominate.
 out.sort((a,b)=>b.score-a.score||a.start-b.start);let keep=[];for(let h of out){if(keep.some(x=>Math.max(x.start,h.start)<Math.min(x.end,h.end)))continue;keep.push(h);if(keep.length>=limit)break}return keep;
}
function rankHits(rows,limit=24){const sorted=[...rows].sort((a,b)=>b.score-a.score||String(a.title).localeCompare(String(b.title),'tr')||(a.page||0)-(b.page||0)||a.start-b.start);let out=[],counts=new Map();for(let r of sorted){let id=r.sourceId||r.docId,c=counts.get(id)||0;if(c>=4)continue;out.push(r);counts.set(id,c+1);if(out.length>=limit)break}return out}
root.BILVIONApex=Object.freeze({PROBABILITIES,validConfidence,norm,key,confidence,observations,latest,calibration,risks,cleanQuestion,diagnostic,retention,queryTerms,spans,searchDocument,rankHits});
})(globalThis);
