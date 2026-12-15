(function(root){
'use strict';
const DAY=86400000;
function schedule(previous,quality,now=Date.now()){
 if(!Number.isInteger(quality)||quality<0||quality>5||!Number.isSafeInteger(now)||now<0)throw Error('Invalid review');
 const p=previous||{repetitions:0,interval:0,ease:2.5};
 if(!Number.isSafeInteger(p.repetitions)||p.repetitions<0||!Number.isSafeInteger(p.interval)||p.interval<0||!Number.isFinite(p.ease)||p.ease<1.3||p.ease>5)throw Error('Invalid review state');
 const ease=Math.min(5,Math.max(1.3,p.ease+.1-(5-quality)*(.08+(5-quality)*.02)));
 const repetitions=quality<3?0:p.repetitions+1;
 const interval=quality<3?1:repetitions===1?1:repetitions===2?6:Math.min(3650,Math.max(1,Math.round(p.interval*p.ease)));
 return {repetitions,interval,ease,due:now+interval*DAY,lastReviewed:now};
}
function createReviewStore(repository){
 const ns='exam-reviews';
 return Object.freeze({
 async read(id){return repository.read(ns,id);},
 async review(id,quality,revision,now=Date.now()){
 const r=await repository.read(ns,id);
 if((r?.revision||0)!==revision)return {ok:false,conflict:true};
 if(r&&now<r.value.lastReviewed)throw Error('Review time moved backwards');
 return repository.write(ns,id,schedule(r?.value,quality,now),revision);
 },
 async recordAttempt(id,attempt){
 if(!attempt||typeof attempt.id!=='string'||!attempt.id||!['correct','wrong','blank'].includes(attempt.outcome)||!Number.isSafeInteger(attempt.timestamp)||attempt.timestamp<0)throw Error('Invalid attempt');
 const r=await repository.read(ns,id);
 if(r?.value.lastAttemptId===attempt.id)return {ok:true,duplicate:true};
 if(r&&attempt.timestamp<=r.value.lastReviewed)return {ok:false,stale:true};
 const next=schedule(r?.value,attempt.outcome==='correct'?4:1,attempt.timestamp);
 return repository.write(ns,id,{...next,lastAttemptId:attempt.id},r?.revision||0);
 },
 async duePage(after='',now=Date.now()){
 const p=await repository.listKeys(ns,after),rows=[];
 for(const id of p.keys){const r=await repository.read(ns,id);if(r&&r.value.due<=now)rows.push({id,revision:r.revision,...r.value});}
 rows.sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
 return {rows,more:p.more,next:p.next};
 }
 });
}
root.BILVIONOfflineReview=Object.freeze({schedule,createReviewStore});
})(globalThis);
