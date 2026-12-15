import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-intelligence.js';
const I=globalThis.BILVIONINTELLIGENCE34;
test('weak topics rank above strong topics; unseen is not zero accuracy',()=>{const r=I.assess(['weak','strong','new'],[{topic:'weak',correct:10,wrong:90},{topic:'strong',correct:90,wrong:10}]);assert.deepEqual(r.map(x=>x.topic),['weak','new','strong']);assert.equal(r[1].accuracy,null);assert.equal(r[1].status,'insufficient');});
test('small samples have lower evidence',()=>{const r=I.assess(['a','b'],[{topic:'a',correct:1,wrong:1},{topic:'b',correct:50,wrong:50}]);assert.ok(r.find(x=>x.topic==='a').evidence<r.find(x=>x.topic==='b').evidence);});
test('allocation preserves exact budget',()=>{const rows=I.assess(['a','b','c'],[]);assert.equal(I.allocate(rows,121).reduce((s,r)=>s+r.minutes,0),121);assert.throws(()=>I.allocate(rows,0));assert.throws(()=>I.assess(['a'],[{topic:'a',correct:-1,wrong:0}]));});
