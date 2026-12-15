(function(root){
'use strict';
function summarize(records,{exam,days=30,now=Date.now()}={}){
 if(!Array.isArray(records)||!Number.isInteger(days)||days<1||days>365||!Number.isSafeInteger(now))throw Error('Invalid analytics input');
 const start=now-days*86400000,groups=new Map();let correct=0,total=0,sessions=0,activeMs=0,timedQuestions=0,timedSessions=0;
 for(const r of records){
 if(!r||!Number.isSafeInteger(r.at)||r.at<start||r.at>now||(exam&&r.exam!==exam)||typeof r.exam!=='string'||![r.correct,r.wrong,r.blank].every(n=>Number.isInteger(n)&&n>=0&&n<=100))continue;
 const n=r.correct+r.wrong+r.blank;if(!n||n>100)continue;
 const day=new Date(r.at).toISOString().slice(0,10),g=groups.get(day)||{day,correct:0,total:0,sessions:0,activeMs:0,timedQuestions:0};g.correct+=r.correct;g.total+=n;g.sessions++;if(Number.isSafeInteger(r.activeMs)&&r.activeMs>=0){activeMs+=r.activeMs;timedQuestions+=n;timedSessions++;g.activeMs+=r.activeMs;g.timedQuestions+=n;}groups.set(day,g);correct+=r.correct;total+=n;sessions++;
 }
 return {sessions,correct,total,activeMs,timedSessions,timedQuestions,averageMsPerQuestion:timedQuestions?activeMs/timedQuestions:null,accuracy:total?correct/total:null,trend:[...groups.values()].sort((a,b)=>a.day.localeCompare(b.day)).map(g=>({...g,accuracy:g.correct/g.total}))};
}
function readiness(records,options={}){
 const a=summarize(records,options);
 const n=a.total;
 if(!n)return {observations:0,accuracy:null,lowerBound:null,evidence:'none'};
 const p=a.accuracy,z=1.96,d=1+z*z/n;
 const lower=Math.max(0,(p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/d);
 return {observations:n,accuracy:p,lowerBound:lower,evidence:n<30?'limited':n<100?'moderate':'substantial'};
}
function progress(records,{exam,now=Date.now(),offsetMinutes=0,targetMinutes=30}={}){
 if(!Number.isInteger(offsetMinutes)||Math.abs(offsetMinutes)>840||!Number.isInteger(targetMinutes)||targetMinutes<5||targetMinutes>180||!Number.isSafeInteger(now))throw Error('Invalid progress options');
 const a=summarize(records,{exam,now,days:365});
 const shift=offsetMinutes*60000,day=t=>Math.floor((t+shift)/86400000),today=day(now),map=new Map();
 for(const r of records){if(!r||!Number.isSafeInteger(r.at)||r.at>now||day(r.at)<today-364||(exam&&r.exam!==exam)||typeof r.exam!=='string'||![r.correct,r.wrong,r.blank].every(n=>Number.isInteger(n)&&n>=0&&n<=100))continue;const n=r.correct+r.wrong+r.blank;if(!n||n>100)continue;const k=day(r.at),g=map.get(k)||{cards:0,activeMs:0};g.cards+=n;if(Number.isSafeInteger(r.activeMs)&&r.activeMs>=0)g.activeMs+=r.activeMs;map.set(k,g);}
 let streak=0,k=map.has(today)?today:today-1;while(map.has(k)){streak++;k--;}
 const current=map.get(today)||{cards:0,activeMs:0};
 const week=Array.from({length:7},(_,i)=>{const d=today-6+i;return {day:new Date(d*86400000).toISOString().slice(0,10),...(map.get(d)||{cards:0,activeMs:0})};});
 return {streak,today:current,week,targetMinutes,targetReached:current.activeMs>=targetMinutes*60000,measuredSessions:a.timedSessions};
}
root.BILVIONMISTAKEPERFORMANCE={summarize,readiness,progress};
})(globalThis);
