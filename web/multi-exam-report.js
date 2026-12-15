(function(root){'use strict';
function cell(value){let s=String(value??'');if(/^[\s\u0000-\u001f]*[=+@-]/u.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(profile){if(!profile||!Array.isArray(profile.topics)||!Array.isArray(profile.daily))throw Error('Invalid profile');const rows=[['exam','period_days','type','label','correct','wrong','accuracy_percent']];for(const [type,items,key] of [['topic',profile.topics,'topic'],['day',profile.daily,'date']])for(const r of items)rows.push([profile.exam,profile.days,type,r[key],r.correct,r.wrong,r.accuracy===null?'':(r.accuracy*100).toFixed(2)]);return '\uFEFF'+rows.map(r=>r.map(cell).join(',')).join('\r\n');}
function compare(current,previous){if(!current||!previous||current.exam!==previous.exam||current.days!==previous.days)throw Error('Incompatible periods');return {attemptDelta:current.correct+current.wrong-previous.correct-previous.wrong,accuracyDeltaPoints:current.accuracy===null||previous.accuracy===null?null:Math.round((current.accuracy-previous.accuracy)*10000)/100};}
root.BILVIONREPORT34=Object.freeze({csv,compare});
})(globalThis);
