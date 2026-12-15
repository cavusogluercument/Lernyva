(function(root){'use strict';
// FSRS-5 forgetting curve only; not a complete FSRS scheduler.
function retention(elapsedDays,stabilityDays){if(!Number.isFinite(elapsedDays)||elapsedDays<0||!Number.isFinite(stabilityDays)||stabilityDays<=0)throw Error('Invalid memory parameters');return Math.pow(1+(19/81)*(elapsedDays/stabilityDays),-.5);}
function interval(stabilityDays,target=.9){if(!Number.isFinite(stabilityDays)||stabilityDays<=0||!Number.isFinite(target)||target<.7||target>.99)throw Error('Invalid scheduling parameters');return stabilityDays*(Math.pow(target,-2)-1)/(19/81);}
// Experimental heuristic scheduler; these update rules are not FSRS-5 weights.
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
function update(previous,rating,now=Date.now(),target=.9){
if(!Number.isInteger(rating)||rating<1||rating>4||!Number.isSafeInteger(now)||now<0)throw Error('Invalid review');
if(previous&&(!Number.isFinite(previous.stability)||previous.stability<=0||!Number.isFinite(previous.difficulty)||previous.difficulty<1||previous.difficulty>10||!Number.isSafeInteger(previous.at)||previous.at<0||previous.at>now))throw Error('Invalid memory state');
const r=previous?retention((now-previous.at)/86400000,previous.stability):null;
const difficulty=clamp(previous?previous.difficulty+(.6*(3-rating)):[8,6,5,3][rating-1],1,10);
const stability=clamp(previous?(rating===1?previous.stability*.35:previous.stability*(1+([0,.15,.6,1][rating-1])*(1+(1-r))*(11-difficulty)/5)):[.1,.5,1,3][rating-1],.01,36500);
const days=interval(stability,target);
const due=now+Math.round((rating===1?Math.min(days,10/1440):days)*86400000);
if(!Number.isSafeInteger(due))throw Error('Invalid due date');
return {stability,difficulty,at:now,due,rating,retention:r};
}
function replay(events,target=.9){const states=new Map(),seen=new Set();for(const e of [...events].sort((a,b)=>a.at-b.at||String(a.id).localeCompare(String(b.id)))){if(!e||typeof e.id!=='string'||typeof e.question_id!=='string'||![true,false,0,1].includes(e.correct))throw Error('Invalid event');if(seen.has(e.id))continue;seen.add(e.id);states.set(e.question_id,update(states.get(e.question_id),e.correct?3:1,e.at,target));}return states;}
function prioritize(ids,states,now=Date.now()){if(!Array.isArray(ids)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid queue');return [...new Set(ids)].map(id=>{const s=states.get(id);return {id,retention:s?retention(Math.max(0,now-s.at)/86400000,s.stability):null,due:s?s.due<=now:false};}).sort((a,b)=>Number(b.due)-Number(a.due)||(a.retention??-1)-(b.retention??-1)||a.id.localeCompare(b.id));}
root.BILVIONMEMORY34=Object.freeze({retention,interval,update,replay,prioritize});
})(globalThis);
