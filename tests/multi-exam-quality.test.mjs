import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-bank.js';import '../web/multi-exam-quality.js';
const Q=globalThis.BILVIONQUALITY34,q={id:'q',exam:'TYT',topic:'Math',prompt:'2+2?',options:['3','4'],answer:1,explanation:'Addition',difficulty:'easy'},r={answer:1,steps:['Add two and two'],options:['Incorrect','Correct'],issues:[]};
test('valid review requires human review',()=>{assert.equal(Q.request(q).schema.type,'object');const v=Q.review({text:JSON.stringify(r)},q);assert.equal(v.agreesWithKey,true);assert.equal(v.requiresHumanReview,true);});
test('disagreement is surfaced',()=>{assert.equal(Q.review({text:JSON.stringify({...r,answer:0})},q).agreesWithKey,false);});
test('incomplete or invalid review rejected',()=>{assert.throws(()=>Q.review({text:JSON.stringify({...r,options:[]})},q));assert.throws(()=>Q.review({text:JSON.stringify({...r,answer:3})},q));});
