import assert from 'node:assert/strict';
import '../web/multi-exam-core.js';
import '../web/multi-exam-practice.js';
const P=globalThis.BILVIONPRACTICE34,C=globalThis.BILVIONEXAMS34.catalog;
const ids=new Set();let count=0;
for(const exam of Object.keys(C)){for(const q of P.questions(exam)){assert.ok(!ids.has(q.id));ids.add(q.id);if(!q.id.startsWith('expansion-1-'))continue;count++;assert.ok(C[exam].includes(q.topic));assert.equal(new Set(q.options).size,q.options.length);assert.equal(P.evaluate(q.id,q.answer).correct,true);assert.equal(P.evaluate(q.id,(q.answer+1)%q.options.length).correct,false);assert.ok(q.explanation.length>0);}}
assert.equal(count,11);
