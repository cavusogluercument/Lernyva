import assert from 'node:assert/strict';
import '../web/multi-exam-adaptive.js';
const A=globalThis.BILVIONADAPTIVE34,pool=[{id:'q1',topic:'Math'}],e={id:'a',question_id:'q1',correct:false,at:10};
const rows=A.topicEvidence(pool,[e,e,{...e,id:'b',correct:true},{...e,id:'c',at:101},{...e,id:'d',correct:'false'},{...e,id:'e',question_id:'unknown'}],100);
assert.deepEqual(rows,[{topic:'Math',correct:1,wrong:1}]);
const plan=A.topicPlan(['Math','Physics'],rows,60);assert.equal(plan.reduce((s,x)=>s+x.minutes,0),60);assert.equal(plan.find(x=>x.topic==='Math').attempted,2);
