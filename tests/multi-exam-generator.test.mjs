import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-bank.js';import '../web/multi-exam-generator.js';
const G=globalThis.BILVIONGENERATOR34,req=G.request({exam:'TYT',topic:'Matematik',difficulty:'medium',count:1}),q={prompt:'2+2?',options:['3','4'],answer:1,explanation:'Toplama',tags:[]};
test('generated drafts require human review',()=>{const r=G.review(JSON.stringify([q]),req,[],()=> 'one');assert.equal(r.drafts[0].id,'generated-one');assert.equal(r.drafts[0].exam,'TYT');assert.equal(r.requiresHumanReview,true);});
test('invalid answer is rejected',()=>{const r=G.review(JSON.stringify([{...q,answer:5}]),req,[],()=> 'one');assert.equal(r.drafts.length,0);assert.equal(r.rejected.length,1);});
test('invalid generation settings and output rejected',()=>{assert.throws(()=>G.request({...req,count:11}));assert.throws(()=>G.review('[]',req));assert.throws(()=>G.review('not json',req));});
