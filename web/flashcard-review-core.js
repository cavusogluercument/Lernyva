(function(root){
'use strict';
function create({id,exam,topic,front,back},now=Date.now()){
 if(typeof id!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(id)||![exam,topic,front,back].every(s=>typeof s==='string'&&s.trim().length>0&&s.length<=10000)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid flashcard');
 return {id,exam,topic,front,back,createdAt:now,dueAt:now,repetitions:0,interval:0,ease:2.5,reviewCount:0};
}
function review(card,quality,now=Date.now(),engine=root.BILVIONSPACED){
 if(!engine||typeof engine.schedule!=='function')throw Error('Review engine unavailable');
 if(!Number.isSafeInteger(card.reviewCount)||card.reviewCount<0||card.reviewCount>=Number.MAX_SAFE_INTEGER)throw Error('Invalid review count');
 return {...card,...engine.schedule(card,quality,now),reviewCount:card.reviewCount+1};
}
function queue(cards,{exam,now=Date.now(),limit=50}={}){
 if(!Array.isArray(cards)||!Number.isInteger(limit)||limit<1||limit>500||!Number.isSafeInteger(now))throw Error('Invalid queue');
 return cards.filter(c=>c&&(!exam||c.exam===exam)&&Number.isSafeInteger(c.dueAt)&&c.dueAt<=now).slice().sort((a,b)=>a.dueAt-b.dueAt||a.id.localeCompare(b.id)).slice(0,limit);
}
const api={create,review,queue};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BILVIONFLASHCARDS=api;
})(globalThis);
