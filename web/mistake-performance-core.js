(function(root){
'use strict';
function summarize(records,{exam,days=30,now=Date.now()}={}){
 if(!Array.isArray(records)||!Number.isInteger(days)||days<1||days>365||!Number.isSafeInteger(now))throw Error('Invalid analytics input');
 const start=now-days*86400000,groups=new Map();let correct=0,total=0,sessions=0;
 for(const r of records){
 if(!r||!Number.isSafeInteger(r.at)||r.at<start||r.at>now||(exam&&r.exam!==exam)||typeof r.exam!=='string'||![r.correct,r.wrong,r.blank].every(n=>Number.isInteger(n)&&n>=0&&n<=100))continue;
 const n=r.correct+r.wrong+r.blank;if(!n||n>100)continue;
 const day=new Date(r.at).toISOString().slice(0,10),g=groups.get(day)||{day,correct:0,total:0,sessions:0};g.correct+=r.correct;g.total+=n;g.sessions++;groups.set(day,g);correct+=r.correct;total+=n;sessions++;
 }
 return {sessions,correct,total,accuracy:total?correct/total:null,trend:[...groups.values()].sort((a,b)=>a.day.localeCompare(b.day)).map(g=>({...g,accuracy:g.correct/g.total}))};
}
root.BILVIONMISTAKEPERFORMANCE={summarize};
})(globalThis);
