(function(root){
'use strict';
function createExamStore(repository){
 if(!repository||typeof repository.write!=='function'||typeof repository.read!=='function')throw Error('Storage unavailable');
 function validate(a){
 if(!a||typeof a.exam!=='string'||!a.exam.trim()||a.exam.length>120||typeof a.topic!=='string'||!a.topic.trim()||a.topic.length>200||typeof a.questionId!=='string'||!a.questionId.length||a.questionId.length>200||!['correct','wrong','blank'].includes(a.outcome)||!Number.isSafeInteger(a.durationMs)||a.durationMs<0||a.durationMs>86400000||!Number.isSafeInteger(a.timestamp)||a.timestamp<0)throw Error('Invalid attempt');
 return {exam:a.exam,topic:a.topic,questionId:a.questionId,outcome:a.outcome,durationMs:a.durationMs,timestamp:a.timestamp};
 }
 return Object.freeze({
 async record(id,attempt){const value=validate(attempt);const r=await repository.write('exam-attempts',id,value,0);if(r.ok)return {status:'recorded'};const old=await repository.read('exam-attempts',id);return {status:old&&JSON.stringify(validate(old.value))===JSON.stringify(value)?'already-recorded':'conflict'};},
 async page(after=''){const p=await repository.listKeys('exam-attempts',after);const attempts=[];for(const id of p.keys){const r=await repository.read('exam-attempts',id);if(r)attempts.push({id,...validate(r.value)});}return {attempts,more:p.more,next:p.next};}
 });
}
root.BILVIONOfflineExam=Object.freeze({createExamStore});
})(globalThis);
