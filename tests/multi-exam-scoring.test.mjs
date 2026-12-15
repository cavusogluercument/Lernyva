import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-core.js';import '../web/multi-exam-scoring.js';const S=globalThis.BILVIONSCORE34;
test('language raw score ignores wrong answer penalty',()=>{assert.equal(S.result('YDS',{correct:56,wrong:20,blank:4,penalty:.25}).score,70);assert.throws(()=>S.result('YÖKDİL-Fen',{correct:56,wrong:0,blank:0}));});
test('DUS net is not represented as official score',()=>{const r=S.result('DUS',{correct:80,wrong:20,blank:20,penalty:.25});assert.equal(r.net,75);assert.equal(r.score,null);});
test('IELTS quarter and three-quarter rounding',()=>{assert.equal(S.ielts([6.5,6.5,6,6]).overall,6.5);assert.equal(S.ielts([7,7,6.5,6.5]).overall,7);assert.throws(()=>S.ielts([10,7,7,7]));});

test('provisional defaults and manual overrides',()=>{assert.equal(S.rule('DUS').verifiedYear,null);assert.equal(S.result('DUS',{correct:20,wrong:4,blank:0}).net,19);assert.equal(S.result('DUS',{correct:20,wrong:4,blank:0,penalty:0}).net,20);assert.equal(S.rule('YDS').penalty,0);});

test('weighted standardized index is explicitly unofficial',()=>{const sections=[{name:'A',net:30,mean:20,sd:5,weight:.4},{name:'B',net:40,mean:40,sd:10,weight:.6}];const r=S.weightedEstimate({year:2026,source:'synthetic fixture',sections});assert.equal(r.index,58);assert.equal(r.official,false);assert.throws(()=>S.weightedEstimate({year:2026,source:'synthetic',sections:[sections[0]]}));assert.throws(()=>S.standardize(10,10,0));});

test('provisional academic achievement formulas',()=>{assert.equal(S.obp(80).obp,400);assert.equal(S.obp(80).contribution,48);assert.equal(S.obp(80,{reduced:true}).contribution,24);assert.equal(S.obp(40).obp,250);assert.equal(S.obpPlacement(350,80).placement,398);assert.equal(S.dgsObp(80).obp,64);assert.throws(()=>S.obp(101));});

test('YKS score types require matching test coverage',()=>{for(const type of Object.keys(S.yksTests)){const names=S.yksTests[type],sections=names.map(name=>({name,net:20,mean:20,sd:5,weight:1/names.length}));const model={year:2026,source:'synthetic',sections};assert.ok(Math.abs(S.yksIndex(type,model).index-50)<1e-9);assert.throws(()=>S.yksIndex(type,{...model,sections:sections.slice(1)}));assert.equal(S.yksIndex(type,model).official,false);}});
