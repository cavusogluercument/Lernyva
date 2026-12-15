import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-adaptive.js';
const A=globalThis.BILVIONADAPTIVE34;
const plan=[{date:'2027-01-01',minutes:60,tasks:[{topic:'A',minutes:40},{topic:'B',minutes:20}]},{date:'2027-01-02',minutes:60,tasks:[{topic:'C',minutes:60}]},{date:'2027-01-03',minutes:0,tasks:[]},{date:'2027-01-04',minutes:60,tasks:[{topic:'D',minutes:60}]}];
test('recovery respects capacity and completion',()=>{const r=A.recoveryPlan(plan,[JSON.stringify(['2027-01-01','B'])],'2027-01-02',75);assert.deepEqual(r.allocations,[{date:'2027-01-02',topic:'A',minutes:15},{date:'2027-01-04',topic:'A',minutes:15}]);assert.deepEqual(r.remaining,[{topic:'A',minutes:10}]);});
test('no spare capacity leaves backlog intact',()=>{const r=A.recoveryPlan(plan,[],'2027-01-02',60);assert.equal(r.allocations.length,0);assert.equal(r.remaining.reduce((n,t)=>n+t.minutes,0),60);});
