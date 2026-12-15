(function(root){'use strict';
function valid(r){return r&&typeof r.exam==='string'&&r.exam.length<=40&&Number.isSafeInteger(r.at)&&r.at>=0&&[r.correct,r.wrong,r.blank].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=10000)&&[0,.25,1/3].includes(r.penalty);}
function clean(rows){return Array.isArray(rows)?rows.filter(valid).slice(-500).map(r=>({exam:r.exam,at:r.at,correct:r.correct,wrong:r.wrong,blank:r.blank,penalty:r.penalty})):[];}
function append(rows,r){if(!valid(r))throw Error('Invalid history record');return clean([...clean(rows),r]);}
function trend(rows,exam){return clean(rows).filter(r=>r.exam===exam).sort((a,b)=>a.at-b.at).map(r=>({at:r.at,net:r.correct-r.wrong*r.penalty,total:r.correct+r.wrong+r.blank}));}
root.BILVIONHISTORY34=Object.freeze({clean,append,trend});
})(globalThis);