(function(root){'use strict';
const DAY=86400000;
function record(previous,id,correct,now=Date.now()){if(typeof id!=='string'||!id||typeof correct!=='boolean'||!Number.isSafeInteger(now)||now<0)throw Error('Invalid review');const streak=correct?Math.min(6,(previous?.streak||0)+1):0;return {id,streak,attempts:(previous?.attempts||0)+1,wrong:(previous?.wrong||0)+(correct?0:1),due:now+(correct?[1,2,4,7,14,30][streak-1]*DAY:600000)};}
function due(rows,now=Date.now()){return rows.filter(r=>r.due<=now).sort((a,b)=>a.due-b.due||b.wrong-a.wrong);}
root.BILVIONREVIEW34=Object.freeze({record,due});
})(globalThis);