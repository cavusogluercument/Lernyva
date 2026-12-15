import assert from 'node:assert/strict';
import '../web/multi-exam-core.js';
import '../web/multi-exam-practice.js';
const P=globalThis.BILVIONPRACTICE34;
for(const exam of Object.keys(globalThis.BILVIONEXAMS34.catalog)){const qs=P.questions(exam);assert.ok(qs.length);for(const q of qs){assert.ok(globalThis.BILVIONEXAMS34.catalog[exam].includes(q.topic));assert.equal(q.options.length,5);assert.equal(P.evaluate(q.id,q.answer).correct,true);assert.equal(P.evaluate(q.id,(q.answer+1)%5).correct,false);assert.throws(()=>P.evaluate(q.id,-1));}}
assert.deepEqual(P.questions('unknown'),[]);assert.throws(()=>P.evaluate('unknown',0));
console.log('PASS multi-exam starter practice');