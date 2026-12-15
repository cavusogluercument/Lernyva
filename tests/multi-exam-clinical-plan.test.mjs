import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-clinical-plan.js';
const P=globalThis.BILVIONCLINICALPLAN34,g=[{kind:'oral',topic:'Pediatri',count:3,average:40},{kind:'osce',topic:'Muayene',count:4,average:60},{kind:'oral',topic:'Nefroloji',count:2,average:20}];
test('budget conserved and weaker topics prioritized',()=>{const r=P.plan(g,120);assert.equal(r.tasks.length,2);assert.equal(r.tasks.reduce((n,t)=>n+t.minutes,0),120);assert.ok(r.tasks[0].minutes>r.tasks[1].minutes);});
test('insufficient evidence leaves budget unallocated',()=>{assert.equal(P.plan(g.slice(2),60).unallocated,60);assert.throws(()=>P.plan(g,0));});
