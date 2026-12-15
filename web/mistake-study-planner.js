(function(root){
'use strict';
function plan(cards,{exam,minutes=30,now=Date.now(),averageMsPerQuestion=null,timedQuestions=0}={}){
 if(!Array.isArray(cards)||!Number.isInteger(minutes)||minutes<5||minutes>180||!Number.isSafeInteger(now))throw Error('Invalid study plan input');
 const seen=new Set(),groups=new Map();
 for(const c of cards){if(!c||c.origin!=='wrong-answer'||typeof c.id!=='string'||seen.has(c.id)||typeof c.exam!=='string'||typeof c.topic!=='string'||!Number.isSafeInteger(c.dueAt)||c.dueAt>now||(exam&&c.exam!==exam))continue;seen.add(c.id);const key=JSON.stringify([c.exam,c.topic]);const g=groups.get(key)||{exam:c.exam,topic:c.topic,due:0,oldest:c.dueAt};g.due++;g.oldest=Math.min(g.oldest,c.dueAt);groups.set(key,g);}
 const ranked=[...groups.values()].sort((a,b)=>b.due-a.due||a.oldest-b.oldest||a.topic.localeCompare(b.topic,'tr'));
 const secondsPerCard=Number.isFinite(averageMsPerQuestion)&&averageMsPerQuestion>0&&timedQuestions>=10?Math.max(30,Math.min(300,Math.ceil(averageMsPerQuestion/1000))):120;let remaining=minutes*60;const tasks=[];
 for(const g of ranked){const count=Math.min(g.due,Math.floor(remaining/secondsPerCard));if(!count)break;tasks.push({...g,count,minutes:count*secondsPerCard/60});remaining-=count*secondsPerCard;}
 return {minutes,allocated:minutes-remaining/60,remaining:remaining/60,secondsPerCard,tasks,due:seen.size};
}
root.BILVIONMISTAKEPLAN={plan};
})(globalThis);
