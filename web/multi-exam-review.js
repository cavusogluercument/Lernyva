(function(root){'use strict';
const DAY=86400000;
function record(previous,id,correct,now=Date.now()){if(typeof id!=='string'||!id||typeof correct!=='boolean'||!Number.isSafeInteger(now)||now<0)throw Error('Invalid review');const streak=correct?Math.min(6,(previous?.streak||0)+1):0;return {id,streak,attempts:(previous?.attempts||0)+1,wrong:(previous?.wrong||0)+(correct?0:1),due:now+(correct?[1,2,4,7,14,30][streak-1]*DAY:600000)};}
function due(rows,now=Date.now()){return rows.filter(r=>r.due<=now).sort((a,b)=>a.due-b.due||b.wrong-a.wrong);}
function replay(events){const map=new Map(),seen=new Set();for(const e of [...events].sort((a,b)=>a.at-b.at||String(a.id).localeCompare(String(b.id)))){if(seen.has(e.id))continue;seen.add(e.id);if(![true,false,0,1].includes(e.correct))throw Error('Invalid event');map.set(e.question_id,record(map.get(e.question_id),e.question_id,Boolean(e.correct),e.at));}return map;}
root.BILVIONREVIEW34=Object.freeze({record,due,replay});
})(globalThis);