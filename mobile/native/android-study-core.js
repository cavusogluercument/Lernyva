// Local, explainable study roadmap. No prediction of exam scores.
(function(g){
 'use strict';
 const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const dateFrom=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;const [y,m,d]=s.split('-').map(Number),t=new Date(y,m-1,d,12);return dateKey(t)===s?t:null};
 const delta=(a,b)=>{const x=dateFrom(a),y=dateFrom(b);return x&&y?Math.round((Date.UTC(y.getFullYear(),y.getMonth(),y.getDate())-Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()))/86400000):null};
 const addDays=(s,n)=>{const d=dateFrom(s);if(!d)return '';d.setDate(d.getDate()+n);return dateKey(d)};
 const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
 function normalize(raw,today=dateKey(new Date())){
  if(!raw||typeof raw!=='object')return null;
  const title=clean(raw.title,90),date=raw.date,budget=Number(raw.budget);
  if(!title||!dateFrom(date)||!Number.isInteger(budget)||budget<20||budget>360)return null;
  const topics=[],seen=new Set();
  for(const item of Array.isArray(raw.topics)?raw.topics.slice(0,60):[]){
   const name=clean(typeof item==='string'?item:item?.name,100),key=name.toLocaleLowerCase('tr');
   if(!name||seen.has(key))continue;seen.add(key);
   const score=['new','weak','okay','strong'].includes(item?.score)?item.score:'new';
   const reviews=Math.min(100,Math.max(0,Math.round(Number(item?.reviews)||0)));
   topics.push({name,score,reviews,due:dateFrom(item?.due)?item.due:today});
  }
  return topics.length?{title,date,budget,topics}:null;
 }
 function plan(raw,today,focus=25){
  const g=normalize(raw,today);if(!g)return null;
  const days=delta(today,g.date);
  const mins=Math.max(5,Math.min(90,Math.round(Number(focus)||25)));
  const remaining=g.topics.filter(t=>t.score==='new').length, reviewed=g.topics.length-remaining;
  const rank={weak:0,new:1,okay:2,strong:3};
  const due=g.topics.filter(t=>t.score==='new'||t.due<=today).sort((a,b)=>rank[a.score]-rank[b.score]||a.due.localeCompare(b.due)||a.name.localeCompare(b.name,'tr'));
  const max=Math.max(1,Math.floor(g.budget/mins));
  const daily=days<0?[]:due.slice(0,max).map(t=>({...t,minutes:Math.min(mins,g.budget)}));
  return{days,remaining,reviewed,due:due.length,daily,budget:g.budget,capacity:max,needed:Math.ceil(remaining/Math.max(1,days+1)),goal:g};
 }
 function rate(raw,name,score,today){
  const g=normalize(raw,today);if(!g||!['weak','okay','strong'].includes(score)||!dateFrom(today))return null;
  const t=g.topics.find(x=>x.name===name);if(!t)return null;
  const next=score==='weak'?1:score==='okay'?2:[3,7,14,21][Math.min(3,t.reviews)];
  t.score=score;t.reviews=Math.min(100,t.reviews+1);t.due=addDays(today,next);
  return g;
 }
 function revise(raw,old,today){const g=normalize(raw,today);if(!g)return null;const prev=normalize(old,today);if(prev&&prev.title===g.title){for(const t of g.topics){const match=prev.topics.find(x=>x.name.toLocaleLowerCase('tr')===t.name.toLocaleLowerCase('tr'));if(match)Object.assign(t,{score:match.score,due:match.due,reviews:match.reviews})}}return g;}
 const api=Object.freeze({dateKey,dateFrom,delta,addDays,normalize,plan,rate,revise});g.BilvionStudyCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
