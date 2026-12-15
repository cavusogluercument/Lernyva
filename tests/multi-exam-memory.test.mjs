import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('web/multi-exam-memory.js','utf8'),ctx);const M=ctx.BILVIONMEMORY34;
assert.equal(M.retention(0,10),1);assert.ok(Math.abs(M.retention(10,10)-.9)<1e-12);
assert.ok(M.retention(20,10)<M.retention(10,10));assert.ok(M.retention(10,20)>M.retention(10,10));
for(const s of [1,10,100])for(const t of [.7,.8,.9,.95,.99])assert.ok(Math.abs(M.retention(M.interval(s,t),s)-t)<1e-12);
assert.throws(()=>M.retention(-1,1));assert.throws(()=>M.retention(1,0));assert.throws(()=>M.interval(1,1));assert.throws(()=>M.interval(NaN,.9));
console.log('PASS memory curve and inverse interval');
