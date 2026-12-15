import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});
vm.runInContext(readFileSync(new URL('../web/learning-time-core.js',import.meta.url),'utf8'),ctx);
test('pause resume and finish exclude inactive intervals',()=>{let now=0;const t=ctx.BILVIONLEARNINGTIME.create(()=>now);t.start();now=1000;t.pause();now=9000;t.resume();now=11000;assert.equal(t.finish().activeMs,3000);now=20000;t.resume();assert.equal(t.snapshot().activeMs,3000);});
test('invalid transitions and backward clock',()=>{let now=10;const t=ctx.BILVIONLEARNINGTIME.create(()=>now);assert.throws(()=>t.finish());t.start();assert.throws(()=>t.start());now=9;assert.throws(()=>t.snapshot());});
