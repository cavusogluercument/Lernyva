import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-intelligence.js';
import '../web/multi-exam-adaptive.js';
const A=globalThis.BILVIONADAPTIVE34;
const I=globalThis.BILVIONINTELLIGENCE34;
test('weak topics rank above strong topics; unseen is not zero accuracy',()=>{const r=I.assess(['weak','strong','new'],[{topic:'weak',correct:10,wrong:90},{topic:'strong',correct:90,wrong:10}]);assert.deepEqual(r.map(x=>x.topic),['weak','new','strong']);assert.equal(r[1].accuracy,null);assert.equal(r[1].status,'insufficient');});
test('small samples have lower evidence',()=>{const r=I.assess(['a','b'],[{topic:'a',correct:1,wrong:1},{topic:'b',correct:50,wrong:50}]);assert.ok(r.find(x=>x.topic==='a').evidence<r.find(x=>x.topic==='b').evidence);});
test('coach gives transparent guidance based on measured performance',()=>{const c=I.coach({correct:20,wrong:30,blank:5,studyMinutes:30},{TUS:{attempts:1,correct:20,wrong:30,blank:5}},60);assert.equal(c.attempts,50);assert.equal(c.accuracy,.4);assert.equal(c.suggestions[0].priority,'high');assert.match(c.disclaimer,/kural tabanlı/);});
test('coach avoids claiming measured accuracy when there are no attempts',()=>{const c=I.coach({correct:0,wrong:0,blank:0,studyMinutes:0},{},60);assert.equal(c.accuracy,null);assert.match(c.suggestions[0].title,/başlangıç denemesi/);});
test('coach rejects malformed data',()=>{assert.throws(()=>I.coach(null,{},60));assert.throws(()=>I.coach({correct:0,wrong:0,studyMinutes:0},{},0));});
test('allocation preserves exact budget',()=>{const rows=I.assess(['a','b','c'],[]);assert.equal(I.allocate(rows,121).reduce((s,r)=>s+r.minutes,0),121);assert.throws(()=>I.allocate(rows,0));assert.throws(()=>I.assess(['a'],[{topic:'a',correct:-1,wrong:0}]));});

test('adaptive topic plan prioritizes weak and unseen topics',()=>{const p=A.topicPlan(['weak','strong','new'],[{topic:'weak',correct:2,wrong:18},{topic:'strong',correct:18,wrong:2}],120);assert.equal(p.reduce((n,x)=>n+x.minutes,0),120);assert.ok(p.findIndex(x=>x.topic==='weak')<p.findIndex(x=>x.topic==='strong'));assert.ok(p.find(x=>x.topic==='new').minutes>=15);});
test('adaptive plan preserves minimum blocks and exact budget',()=>{for(const minutes of [15,30,45,121,720]){const p=A.topicPlan(['a','b','c','d'],[],minutes);assert.equal(p.reduce((n,x)=>n+x.minutes,0),minutes);assert.ok(p.every(x=>x.minutes>=15));}});
test('adaptive plan rejects invalid inputs',()=>{assert.throws(()=>A.topicPlan(['a','a'],[],60));assert.throws(()=>A.topicPlan(['a'],[{topic:'b',correct:1,wrong:0}],60));assert.throws(()=>A.topicPlan(['a'],[],14));});
test('question selection prefers unseen and weak questions',()=>{const p=A.select([{id:'q1',topic:'A'},{id:'q2',topic:'A'}],[{id:'e1',question_id:'q1',correct:true,at:100}],{limit:2,now:200});assert.equal(p[0].id,'q2');});
