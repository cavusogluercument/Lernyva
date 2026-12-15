(function(root){
'use strict';
function createCalendarStore(repository,engine=root.BILVIONADAPTIVE34){
 const ns='study-calendars';
 function validate(v){let raw=null;const s=engine.calendarStorage({setItem(k,x){raw=x;},getItem(){return raw;}},'0'.repeat(64),'local');s.save(v);return s.load();}
 return Object.freeze({
 async read(exam){const r=await repository.read(ns,exam);return r?{value:validate(r.value),revision:r.revision}:null;},
 async generate(exam,topics,analytics,settings,revision=0){
 if(typeof exam!=='string'||!exam.trim()||exam.length>120)throw Error('Invalid exam');
 const allowed=new Set(topics),records=analytics.topics.filter(x=>x.exam===exam&&allowed.has(x.topic)).map(x=>({topic:x.topic,correct:x.correct,wrong:x.wrong}));
 const value=validate({version:1,plan:engine.calendar(topics,records,settings),completed:[]});
 return repository.write(ns,exam,value,revision);
 },
 async complete(exam,date,topic,done,revision){
 if(typeof done!=='boolean')throw Error('Invalid completion');
 const r=await repository.read(ns,exam);if(!r||r.revision!==revision)return {ok:false,conflict:true};
 const v=validate(r.value),key=JSON.stringify([date,topic]);
 if(!v.plan.some(row=>row.date===date&&row.tasks.some(t=>t.topic===topic)))throw Error('Unknown task');
 const completed=new Set(v.completed);if(done)completed.add(key);else completed.delete(key);
 return repository.write(ns,exam,validate({...v,completed:[...completed]}),revision);
 },
 async recovery(exam,today,dailyLimit){const r=await repository.read(ns,exam);if(!r)return null;const v=validate(r.value);return engine.recoveryPlan(v.plan,v.completed,today,dailyLimit);}
 });
}
root.BILVIONOfflineCalendar=Object.freeze({createCalendarStore});
})(globalThis);
