(function(root){
'use strict';
function plan(cards,{exam,minutes=30,now=Date.now()}={}){
 if(!Array.isArray(cards)||!Number.isInteger(minutes)||minutes<5||minutes>180||!Number.isSafeInteger(now))throw Error('Invalid study plan input');
 const seen=new Set(),groups=new Map();
 for(const c of cards){if(!c||c.origin!=='wrong-answer'||typeof c.id!=='string'||seen.has(c.id)||typeof c.exam!=='string'||typeof c.topic!=='string'||!Number.isSafeInteger(c.dueAt)||c.dueAt>now||(exam&&c.exam!==exam))continue;seen.add(c.id);const key=JSON.stringify([c.exam,c.topic]);const g=groups.get(key)||{exam:c.exam,topic:c.topic,due:0,oldest:c.dueAt};g.due++;g.oldest=Math.min(g.oldest,c.dueAt);groups.set(key,g);}
 const ranked=[...groups.values()].sort((a,b)=>b.due-a.due||a.oldest-b.oldest||a.topic.localeCompare(b.topic,'tr'));
 let remaining=minutes;const tasks=[];
 for(const g of ranked){const count=Math.min(g.due,Math.floor(remaining/2));if(!count)break;tasks.push({...g,count,minutes:count*2});remaining-=count*2;}
 return {minutes,allocated:minutes-remaining,remaining,tasks,due:seen.size};
}
root.BILVIONMISTAKEPLAN={plan};
})(globalThis);
