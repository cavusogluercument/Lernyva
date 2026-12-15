(function(root){
'use strict';
function summarize(cards,{exam,now=Date.now()}={}){
 if(!Array.isArray(cards)||!Number.isSafeInteger(now))throw Error('Invalid notebook input');
 const rows=cards.filter(c=>c&&c.origin==='wrong-answer'&&(!exam||c.exam===exam));
 const groups=new Map();
 for(const c of rows){const key=JSON.stringify([c.exam,c.topic]);const g=groups.get(key)||{exam:c.exam,topic:c.topic,total:0,due:0,reviewed:0};g.total++;if(c.dueAt<=now)g.due++;if(c.reviewCount>0)g.reviewed++;groups.set(key,g);}
 return {total:rows.length,due:rows.filter(c=>c.dueAt<=now).length,topics:[...groups.values()].sort((a,b)=>b.due-a.due||b.total-a.total||a.topic.localeCompare(b.topic,'tr'))};
}
root.BILVIONMISTAKES={summarize};
})(globalThis);
