'use strict';
(function(root){
function dayKey(date){const d=new Date(date);if(!Number.isFinite(d.getTime()))throw Error('Invalid review date');return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function addDays(date,days){const d=new Date(date);d.setDate(d.getDate()+days);return dayKey(d)}
function schedule(previous,grade,now=Date.now()){
 if(!Number.isInteger(grade)||grade<0||grade>3)throw Error('Grade must be 0..3');
 const p=previous&&typeof previous==='object'?previous:{};
 let repetitions=Math.max(0,Math.min(100,Number.isInteger(p.repetitions)?p.repetitions:0));
 let interval=Math.max(0,Math.min(3650,Number.isFinite(p.interval)?p.interval:0));
 let ease=Math.max(1.3,Math.min(3,Number.isFinite(p.ease)?p.ease:2.5));
 if(grade===0){repetitions=0;interval=0}
 else if(grade===1){repetitions=0;interval=1;ease=Math.max(1.3,ease-.2)}
 else {repetitions++;if(repetitions===1)interval=1;else if(repetitions===2)interval=3;else interval=Math.min(3650,Math.round(interval*ease));if(grade===3)ease=Math.min(3,ease+.15);if(grade===2)ease=Math.max(1.3,ease-.05)}
 return {repetitions,interval,ease,due:addDays(now,interval),lastReviewed:new Date(now).toISOString(),grade};
}
function isDue(record,now=Date.now()){return !record||!record.due||record.due<=dayKey(now)}
function summarize(records,now=Date.now()){const values=Object.values(records||{});return {total:values.length,due:values.filter(x=>isDue(x,now)).length,mastered:values.filter(x=>x.repetitions>=3).length}}
root.BILVIONTUSREVIEW=Object.freeze({schedule,isDue,summarize,addDays});
})(typeof globalThis!=='undefined'?globalThis:this);
