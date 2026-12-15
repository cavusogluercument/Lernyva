import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-osce.js';
const O=globalThis.BILVIONOSCE34,s={title:'Communication',minutes:5,items:[{id:'a',label:'Consent',weight:3,critical:true},{id:'b',label:'Introduction',weight:1,critical:false}]};
test('weighted score and critical omission',()=>{const r=O.score(s,{a:1,b:2});assert.equal(r.percent,62.5);assert.deepEqual(r.criticalMisses,['a']);assert.equal(r.requiresInstructorReview,true);});
test('incomplete checklist cannot receive final score',()=>{assert.equal(O.score(s,{a:2}).percent,null);assert.equal(O.score(s,{a:2,b:2}).percent,100);});
test('reject invalid rating and duplicate item',()=>{assert.throws(()=>O.score(s,{a:3}));assert.throws(()=>O.station({...s,items:[s.items[0],s.items[0]]}));});
