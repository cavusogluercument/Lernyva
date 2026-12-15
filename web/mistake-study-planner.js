(function(root){
'use strict';
function risk(c,now=Date.now()){
 if(!Number.isSafeInteger(now)||!c)throw Error('Invalid risk input');
 if(!Number.isSafeInteger(c.lastReviewedAt)||!Number.isFinite(c.interval)||c.interval<=0)return null;
 return Math.max(0,Math.min(1,1-Math.exp(-Math.max(0,now-c.lastReviewedAt)/(c.interval*86400000))));
}
function plan(cards,{exam,minutes=30,now=Date.now(),averageMsPerQuestion=null,timedQuestions=0}={}){
 if(!Array.isArray(cards)||!Number.isInteger(minutes)||minutes<5||minutes>180||!Number.isSafeInteger(now))throw Error('Invalid study plan input');
 const seen=new Set(),groups=new Map();
 for(const c of cards){if(!c||c.origin!=='wrong-answer'||typeof c.id!=='string'||seen.has(c.id)||typeof c.exam!=='string'||typeof c.topic!=='string'||!Number.isSafeInteger(c.dueAt)||c.dueAt>now||(exam&&c.exam!==exam))continue;seen.add(c.id);const key=JSON.stringify([c.exam,c.topic]);const g=groups.get(key)||{exam:c.exam,topic:c.topic,due:0,oldest:c.dueAt,riskSum:0,riskCount:0};g.due++;const score=risk(c,now);if(score!==null){g.riskSum+=score;g.riskCount++;}g.oldest=Math.min(g.oldest,c.dueAt);groups.set(key,g);}
 const ranked=[...groups.values()].sort((a,b)=>b.due-a.due||(b.riskCount?b.riskSum/b.riskCount:0)-(a.riskCount?a.riskSum/a.riskCount:0)||a.oldest-b.oldest||a.topic.localeCompare(b.topic,'tr'));
 const secondsPerCard=Number.isFinite(averageMsPerQuestion)&&averageMsPerQuestion>0&&timedQuestions>=10?Math.max(30,Math.min(300,Math.ceil(averageMsPerQuestion/1000))):120;let remaining=minutes*60;const tasks=[];
 for(const g of ranked){const count=Math.min(g.due,Math.floor(remaining/secondsPerCard));if(!count)break;tasks.push({...g,risk:g.riskCount?g.riskSum/g.riskCount:null,count,minutes:count*secondsPerCard/60});remaining-=count*secondsPerCard;}
 return {minutes,allocated:minutes-remaining/60,remaining:remaining/60,secondsPerCard,tasks,due:seen.size};
}
function topics(cards,{exam,now=Date.now()}={}){
 if(!Array.isArray(cards)||!Number.isSafeInteger(now))throw Error('Invalid topic input');
 const groups=new Map(),seen=new Set();
 for(const c of cards){if(!c||typeof c.id!=='string'||seen.has(c.id)||typeof c.exam!=='string'||typeof c.topic!=='string'||(exam&&c.exam!==exam))continue;seen.add(c.id);const key=JSON.stringify([c.exam,c.topic]),g=groups.get(key)||{exam:c.exam,topic:c.topic,total:0,due:0,measured:0,sum:0};g.total++;if(Number.isSafeInteger(c.dueAt)&&c.dueAt<=now)g.due++;const x=risk(c,now);if(x!==null){g.measured++;g.sum+=x;}groups.set(key,g);}
 return [...groups.values()].map(({sum,...g})=>({...g,urgency:g.measured?sum/g.measured:null,coverage:g.measured/g.total})).sort((a,b)=>b.due-a.due||a.topic.localeCompare(b.topic,'tr'));
}
function calendar(cards,{days=7,minutes=30,now=Date.now(),exam,averageMsPerQuestion=null,timedQuestions=0,deadline=null}={}){
 if(!Array.isArray(cards)||![7,14,30].includes(days)||!Number.isSafeInteger(now)||now<0||(deadline!==null&&(!Number.isSafeInteger(deadline)||deadline<now)))throw Error('Invalid calendar input');
 const pending=new Map();for(const c of cards)if(c&&c.origin==='wrong-answer'&&typeof c.id==='string'&&!pending.has(c.id)&&typeof c.exam==='string'&&typeof c.topic==='string'&&Number.isSafeInteger(c.dueAt)&&(!exam||c.exam===exam))pending.set(c.id,c);
 const result=[];
 for(let day=0;day<days;day++){
 const at=now+day*86400000;if(deadline!==null&&at>deadline)break;
 const p=plan([...pending.values()],{exam,minutes,now:at,averageMsPerQuestion,timedQuestions});
 for(const task of p.tasks){const chosen=[...pending.values()].filter(c=>c.exam===task.exam&&c.topic===task.topic&&c.dueAt<=at).sort((a,b)=>a.dueAt-b.dueAt||a.id.localeCompare(b.id)).slice(0,task.count);task.cardIds=chosen.map(c=>c.id);for(const c of chosen)pending.delete(c.id);}
 result.push({at,...p});
 }
 return {days:result,remainingCards:pending.size};
}
root.BILVIONMISTAKEPLAN={plan,risk,topics,calendar};
})(globalThis);
