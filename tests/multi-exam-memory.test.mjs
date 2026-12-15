import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('web/multi-exam-memory.js','utf8'),ctx);const M=ctx.BILVIONMEMORY34;
assert.equal(M.retention(0,10),1);assert.ok(Math.abs(M.retention(10,10)-.9)<1e-12);
assert.ok(M.retention(20,10)<M.retention(10,10));assert.ok(M.retention(10,20)>M.retention(10,10));
for(const s of [1,10,100])for(const t of [.7,.8,.9,.95,.99])assert.ok(Math.abs(M.retention(M.interval(s,t),s)-t)<1e-12);
assert.throws(()=>M.retention(-1,1));assert.throws(()=>M.retention(1,0));assert.throws(()=>M.interval(1,1));assert.throws(()=>M.interval(NaN,.9));
console.log('PASS memory curve and inverse interval');

const now=1700000000000,first=M.update(null,3,now);const next=now+86400000;const again=M.update(first,1,next),hard=M.update(first,2,next),good=M.update(first,3,next),easy=M.update(first,4,next);assert.ok(again.stability<first.stability);assert.ok(hard.stability<good.stability&&good.stability<easy.stability);assert.ok(again.difficulty>easy.difficulty);assert.ok(again.due<=next+600000);assert.throws(()=>M.update(first,5,next));assert.throws(()=>M.update(first,3,now-1));

const e1={id:'a',question_id:'q',correct:true,at:now},e2={id:'b',question_id:'q',correct:false,at:next};const profile=M.replay([e2,e1,e1]);assert.equal(profile.size,1);assert.equal(profile.get('q').rating,1);assert.equal(profile.get('q').stability,again.stability);assert.throws(()=>M.replay([{...e1,correct:2}]));

const queue=M.prioritize(['fresh','q','fresh'],profile,next+86400000);assert.equal(queue.length,2);assert.equal(queue[0].id,'q');assert.equal(queue[0].due,true);assert.equal(queue[1].retention,null);assert.equal(M.prioritize(['fresh','q'],profile,next)[0].id,'fresh');
