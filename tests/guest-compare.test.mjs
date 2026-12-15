import test from 'node:test';import assert from 'node:assert/strict';import '../web/guest-compare.js';
const {compare}=globalThis.BILVIONGUESTCOMPARE;
const row=(exam,correct,wrong,at)=>({exam,correct,wrong,blank:0,at});
test('compares same exam and question count',()=>{const r=compare([row('TUS',50,50,1),row('TUS',30,20,2),row('DUS',90,10,3),row('TUS',70,30,4)],'TUS');assert.equal(r.delta,20);assert.equal(r.count,3);});
test('no comparable prior',()=>{assert.equal(compare([row('TUS',5,5,1)],'TUS').delta,null);assert.equal(compare([],'TUS'),null);});
test('reject invalid counts',()=>assert.throws(()=>compare([row('TUS',-1,5,1)],'TUS')));