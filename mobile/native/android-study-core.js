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
  const title=clean(raw.title,90),date=raw.date,budget=Number(raw.budget),target=Number(raw.target??80);
  if(!title||!dateFrom(date)||!Number.isInteger(budget)||budget<20||budget>360||!Number.isInteger(target)||target<50||target>100)return null;
  const topics=[],seen=new Set();
  for(const item of Array.isArray(raw.topics)?raw.topics.slice(0,60):[]){
   const name=clean(typeof item==='string'?item:item?.name,100),key=name.toLocaleLowerCase('tr');
   if(!name||seen.has(key))continue;seen.add(key);
   const score=['new','weak','okay','strong'].includes(item?.score)?item.score:'new';
   const reviews=Math.min(100,Math.max(0,Math.round(Number(item?.reviews)||0)));
   topics.push({name,score,reviews,due:dateFrom(item?.due)?item.due:today});
  }
  return topics.length?{title,date,budget,target,topics}:null;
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
 function smartReviewPlan(raw,today,focus=25,attempts=[]){
  const g=normalize(raw,today);if(!g||!dateFrom(today))return null;
  const days=delta(today,g.date),mins=Math.max(5,Math.min(90,Math.round(Number(focus)||25)));
  const remaining=g.topics.filter(t=>t.score==='new').length,reviewed=g.topics.length-remaining;
  const measured=evidence(attempts,g.topics.map(t=>t.name),g.target),byName=new Map(measured.map(x=>[topicKey(x.name),x]));
  const rank={weak:0,'needs-review':1,new:2,okay:3,strong:4};
  const candidates=g.topics.map(t=>{
   const ev=byName.get(topicKey(t.name)),overdue=Math.max(0,delta(t.due,today)||0),isDue=t.due<=today,isWeak=t.score==='weak',needsEvidence=ev?.status==='needs-review';
   if(!isDue&&!isWeak&&!needsEvidence&&t.score!=='new')return null;
   const reason=isWeak?'self-rated-weak':needsEvidence?'below-target':t.score==='new'?'new-topic':'scheduled-review';
   return {...t,minutes:Math.min(mins,g.budget),reason,accuracy:ev?.accuracy??null,questions:ev?.total??0,overdueDays:overdue,priority:rank[isWeak?'weak':needsEvidence?'needs-review':t.score]};
  }).filter(Boolean).sort((a,b)=>a.priority-b.priority||b.overdueDays-a.overdueDays||a.due.localeCompare(b.due)||a.name.localeCompare(b.name,'tr'));
  const capacity=Math.max(1,Math.floor(g.budget/mins)),daily=days<0?[]:candidates.slice(0,capacity);
  const nextWeek=g.topics.filter(t=>t.due>today&&t.due<=addDays(today,7)&&t.score!=='weak'&&byName.get(topicKey(t.name))?.status!=='needs-review').map(t=>({...t,reason:'scheduled-review'})).sort((a,b)=>a.due.localeCompare(b.due)||a.name.localeCompare(b.name,'tr'));
  return {days,remaining,reviewed,due:candidates.length,daily,budget:g.budget,capacity,needed:Math.ceil(remaining/Math.max(1,days+1)),goal:g,nextWeek};
 }
 function revise(raw,old,today){const g=normalize(raw,today);if(!g)return null;const prev=normalize(old,today);if(prev&&prev.title===g.title){for(const t of g.topics){const match=prev.topics.find(x=>x.name.toLocaleLowerCase('tr')===t.name.toLocaleLowerCase('tr'));if(match)Object.assign(t,{score:match.score,due:match.due,reviews:match.reviews})}}return g;}
 // Evidence is the latest *distinct question* result, not a predicted exam grade.
 const topicKey=s=>typeof s==='string'?s.trim().normalize('NFKC').toLocaleLowerCase('tr-TR'):'';
 function evidence(attempts,names,target=80){
  const threshold=Number.isFinite(target)?Math.min(100,Math.max(50,target)):80;
  const wanted=new Map((Array.isArray(names)?names:[]).map(n=>[topicKey(n),{name:n,questions:new Map()}]));
  const valid=Array.isArray(attempts)?attempts.filter(a=>a&&Number.isFinite(a.created)&&a.created>0&&Array.isArray(a.results)).sort((a,b)=>a.created-b.created):[];
  for(const a of valid)for(const q of a.results){
   const row=wanted.get(topicKey(q?.topic));if(!row||typeof q.id!=='string'||!q.id||!['correct','wrong','blank'].includes(q.result))continue;
   row.questions.set(q.id,{id:q.id,result:q.result,at:a.created});
  }
  return [...wanted.values()].map(row=>{
   const items=[...row.questions.values()],total=items.length,correct=items.filter(q=>q.result==='correct').length,wrong=items.filter(q=>q.result==='wrong').length,blank=total-correct-wrong;
   const accuracy=total?Math.round(correct/total*100):null,status=total<5?'insufficient':accuracy>=threshold?'practiced':'needs-review';
   return {name:row.name,total,correct,wrong,blank,accuracy,status,items};
  });
 }
 function diagnostic(bank,attempts,topic,count=8){
  const key=topicKey(topic);if(!key)return [];
  const observed=evidence(attempts,[topic])[0]?.items||[],history=new Map(observed.map(x=>[x.id,x]));
  const seen=new Set(),valid=[];
  for(const q of Array.isArray(bank)?bank:[]){
   if(topicKey(q?.topic)!==key||typeof q.id!=='string'||!q.id||seen.has(q.id)||typeof q.question!=='string'||!q.question.trim()||typeof q.answer!=='string'||!Array.isArray(q.options)||q.options.length<2||new Set(q.options).size!==q.options.length||!q.options.includes(q.answer))continue;
   seen.add(q.id);valid.push(q);
  }
  const priority=q=>{const v=history.get(q.id);return !v?1:v.result==='correct'?2:0};
  return valid.sort((a,b)=>priority(a)-priority(b)||(history.get(a.id)?.at||0)-(history.get(b.id)?.at||0)||a.id.localeCompare(b.id)).slice(0,Math.min(15,Math.max(3,Math.round(Number(count)||8))));
 }
 function missedQuestionQueue(bank,attempts,limit=10){
  const latest=new Map();
  const validAttempts=Array.isArray(attempts)?attempts:[];
  validAttempts.forEach((a,index)=>{
   const created=Number(a?.created);if(!Number.isFinite(created)||created<=0||!Array.isArray(a.results))return;
   for(const result of a.results){
    if(typeof result?.id!=='string'||!result.id||!['correct','wrong','blank'].includes(result.result))continue;
    const old=latest.get(result.id);
    if(!old||created>=old.created)latest.set(result.id,{result:result.result,created,index});
   }
  });
  const seen=new Set(),queue=[];
  for(const q of Array.isArray(bank)?bank:[]){
   if(typeof q?.id!=='string'||!q.id||seen.has(q.id)||typeof q.question!=='string'||!q.question.trim()||typeof q.answer!=='string'||!Array.isArray(q.options)||q.options.length<2||new Set(q.options).size!==q.options.length||!q.options.includes(q.answer))continue;
   seen.add(q.id);
   const last=latest.get(q.id);if(!last||!['wrong','blank'].includes(last.result))continue;
   queue.push({...q,reviewReason:last.result==='wrong'?'wrong':'blank',lastAttempt:last.created,attemptOrder:last.index});
  }
  return queue.sort((a,b)=>(a.reviewReason==='wrong'?0:1)-(b.reviewReason==='wrong'?0:1)||a.lastAttempt-b.lastAttempt||a.attemptOrder-b.attemptOrder||a.id.localeCompare(b.id)).slice(0,Math.min(20,Math.max(1,Math.round(Number(limit)||10)))).map(({attemptOrder,...q})=>q);
 }
 function spacedRecall(bank,attempts,today){
  if(!dateFrom(today))return [];
  const history=new Map(), intervals=[1,3,7,14,30];
  const rows=(Array.isArray(attempts)?attempts:[]).map(a=>({a,ms:Number(a?.created)*(Number(a?.created)<1e12?1000:1)})).filter(x=>Number.isFinite(x.ms)&&x.ms>0&&Number.isFinite(new Date(x.ms).getTime())&&dateKey(new Date(x.ms))<=today&&Array.isArray(x.a.results)).sort((a,b)=>a.ms-b.ms);
  for(const {a,ms} of rows){
   const seen=new Set();
   for(const q of a.results){
    if(typeof q?.id!=='string'||!q.id||seen.has(q.id)||!['correct','wrong','blank'].includes(q.result))continue;
    seen.add(q.id);
    const old=history.get(q.id),day=dateKey(new Date(ms));
    const streak=q.result!=='correct'?0:!old?1:day>=old.due?Math.min(5,old.streak+1):old.streak;
    const due=q.result!=='correct'?addDays(day,1):old&&day<old.due?old.due:addDays(day,intervals[Math.max(0,streak-1)]);
    history.set(q.id,{streak,due,lastResult:q.result});
   }
  }
  const seen=new Set(),out=[];
  for(const q of Array.isArray(bank)?bank:[]){
   if(!q||typeof q.id!=='string'||seen.has(q.id)||typeof q.question!=='string'||!q.question.trim()||typeof q.answer!=='string'||!Array.isArray(q.options)||q.options.length<2||new Set(q.options).size!==q.options.length||!q.options.includes(q.answer)||!history.has(q.id))continue;
   seen.add(q.id);out.push({...q,...history.get(q.id)});
  }
  return out.sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id));
 }
 function weeklyReport(sessions,attempts,today,target=80){
  if(!dateFrom(today))return null;
  const threshold=Number.isFinite(Number(target))?Math.min(100,Math.max(50,Number(target))):80;
  const start=addDays(today,-6),validSessions=(Array.isArray(sessions)?sessions:[]).filter(s=>dateFrom(s?.day)&&s.day>=start&&s.day<=today&&Number.isFinite(Number(s.minutes))&&Number(s.minutes)>0);
  const focusMinutes=validSessions.reduce((sum,s)=>sum+Number(s.minutes),0),activeDays=new Set(validSessions.map(s=>s.day)).size;
  const latest=new Map();
  for(const a of Array.isArray(attempts)?attempts:[]){
   const raw=Number(a?.created);if(!Number.isFinite(raw)||raw<=0||!Array.isArray(a.results))continue;
   const stamp=new Date(raw>(1e12)?raw:raw*1000),day=dateKey(stamp);if(day<start||day>today)continue;
   for(const q of a.results){
    if(typeof q?.id!=='string'||!q.id||!['correct','wrong','blank'].includes(q.result))continue;
    const previous=latest.get(q.id);if(!previous||raw>=previous.created)latest.set(q.id,{id:q.id,result:q.result,topic:topicKey(q.topic),topicLabel:typeof q.topic==='string'?q.topic.trim():'',created:raw});
   }
  }
  const rows=[...latest.values()],correct=rows.filter(q=>q.result==='correct').length,wrong=rows.filter(q=>q.result==='wrong').length,blank=rows.filter(q=>q.result==='blank').length;
  const byTopic=new Map();
  for(const q of rows){if(!q.topic)continue;const group=byTopic.get(q.topic)||{topic:q.topicLabel||q.topic,questions:0,correct:0,wrong:0,blank:0};group.questions++;group[q.result]++;byTopic.set(q.topic,group)}
  const topicBreakdown=[...byTopic.values()].map(group=>({...group,accuracy:Math.round(group.correct/group.questions*100),status:group.questions<5?'insufficient':group.correct/group.questions<threshold/100?'needs-review':'practiced'})).sort((a,b)=>(a.status==='needs-review'?-1:b.status==='needs-review'?1:a.accuracy-b.accuracy)||b.questions-a.questions||a.topic.localeCompare(b.topic,'tr'));
  return {start,today,focusMinutes,focusSessions:validSessions.length,activeDays,questions:rows.length,correct,wrong,blank,accuracy:rows.length?Math.round(correct/rows.length*100):null,measuredTopics:new Set(rows.map(q=>q.topic).filter(Boolean)).size,sampleStatus:rows.length<5?'insufficient':'measured',topicBreakdown};
 }
 const api=Object.freeze({dateKey,dateFrom,delta,addDays,normalize,plan,rate,revise,evidence,diagnostic,topicKey,weeklyReport,smartReviewPlan,missedQuestionQueue,spacedRecall});g.BilvionStudyCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
