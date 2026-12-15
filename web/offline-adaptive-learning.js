(function(root){
'use strict';
function plan(exam,topics,analytics,minutes){
 if(typeof exam!=='string'||!exam.trim()||!Array.isArray(topics)||!Array.isArray(analytics?.topics))throw Error('Invalid plan input');
 const engine=root.BILVIONADAPTIVE34;if(!engine)throw Error('Adaptive engine unavailable');
 const allowed=new Set(topics);
 const evidence=analytics.topics.filter(x=>x.exam===exam&&allowed.has(x.topic)).map(x=>({topic:x.topic,correct:x.correct,wrong:x.wrong}));
 return {exam,minutes,partial:analytics.truncated===true,tasks:engine.topicPlan(topics,evidence,minutes)};
}
async function fromHistory(store,exam,topics,minutes,now=Date.now()){
 return plan(exam,topics,await root.BILVIONOfflineAnalytics.load(store,now),minutes);
}
root.BILVIONOfflineAdaptive=Object.freeze({plan,fromHistory});
})(globalThis);
