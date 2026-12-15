(function(root){
'use strict';
const DAY=86400000;
function schedule(previous,quality,now=Date.now()){
 if(!Number.isInteger(quality)||quality<0||quality>5||!Number.isSafeInteger(now)||now<0)throw new Error('Invalid review');
 const p=previous??{repetitions:0,interval:0,ease:2.5};
 if(!Number.isSafeInteger(p.repetitions)||p.repetitions<0||!Number.isSafeInteger(p.interval)||p.interval<0||p.interval>36500||!Number.isFinite(p.ease)||p.ease<1.3||p.ease>100)throw new Error('Invalid review state');
 const ease=Math.max(1.3,Math.min(100,p.ease+0.1-(5-quality)*(0.08+(5-quality)*0.02)));
 const repetitions=quality<3?0:p.repetitions+1;
 const interval=quality<3?1:repetitions===1?1:repetitions===2?6:Math.min(36500,Math.max(1,Math.round(p.interval*p.ease)));
 const dueAt=now+interval*DAY;
 if(!Number.isSafeInteger(dueAt)||!Number.isSafeInteger(repetitions))throw new Error('Review overflow');
 return {repetitions,interval,ease,dueAt,lastReviewedAt:now};
}
function due(items,now=Date.now()){return items.filter(x=>Number.isSafeInteger(x.dueAt)&&x.dueAt<=now).slice().sort((a,b)=>a.dueAt-b.dueAt);}
const api={schedule,due};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BILVIONSPACED=api;
})(globalThis);
