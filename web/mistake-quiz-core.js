(function(root){
'use strict';
function build(cards,{exam,topic,limit=10,now=Date.now()}={}){
 if(!Array.isArray(cards)||!Number.isInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(now))throw Error('Invalid quiz input');
 const unique=new Map();
 for(const c of cards)if(c?.origin==='wrong-answer'&&typeof c.id==='string'&&typeof c.front==='string'&&typeof c.back==='string'&&Number.isSafeInteger(c.dueAt)&&(!exam||c.exam===exam)&&(!topic||c.topic===topic))unique.set(c.id,c);
 return [...unique.values()].sort((a,b)=>Number(b.dueAt<=now)-Number(a.dueAt<=now)||a.dueAt-b.dueAt||a.id.localeCompare(b.id)).slice(0,limit).map(c=>({...c}));
}
function score(cards,ratings){
 if(!Array.isArray(cards)||!ratings||typeof ratings!=='object')throw Error('Invalid quiz result');
 let correct=0,wrong=0,blank=0;
 for(const c of cards){if(!Object.hasOwn(ratings,c.id)){blank++;continue;}const q=ratings[c.id];if(!Number.isInteger(q)||q<0||q>5)throw Error('Invalid rating');if(q>=3)correct++;else wrong++;}
 return {correct,wrong,blank,total:cards.length,accuracy:cards.length?correct/cards.length:0};
}
root.BILVIONMISTAKEQUIZ={build,score};
})(globalThis);
