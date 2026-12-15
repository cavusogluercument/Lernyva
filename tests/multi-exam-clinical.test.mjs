import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-clinical.js';
const C=globalThis.BILVIONCLINICAL34;
const fixture=()=>({history:'Fictional history',exam:'Exam findings',investigations:'Test findings',questions:C.stages.map(stage=>({stage,question:'Question',answer:'Answer',reasoning:'Reasoning'}))});
test('valid case has six stages and safety flags',()=>{const v=C.validate({text:JSON.stringify(fixture())});assert.equal(v.questions.length,6);assert.equal(v.fictional,true);assert.equal(v.requiresExpertReview,true);});
test('invalid stage order and missing answers rejected',()=>{const f=fixture();f.questions.reverse();assert.throws(()=>C.validate({text:JSON.stringify(f)}));const g=fixture();g.questions[0].answer='';assert.throws(()=>C.validate({text:JSON.stringify(g)}));});
test('request validates settings',()=>{assert.equal(C.request({topic:'Pediatri'}).schema.type,'object');assert.throws(()=>C.request({topic:''}));assert.throws(()=>C.request({topic:'Pediatri',difficulty:'unknown'}));});
