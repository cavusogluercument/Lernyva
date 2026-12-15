import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});
vm.runInContext(readFileSync(new URL('../web/mistake-performance-core.js',import.meta.url),'utf8'),ctx);
const P=ctx.BILVIONMISTAKEPERFORMANCE,now=Date.UTC(2026,11,15);
test('weighted accuracy and exam filtering',()=>{const r=P.summarize([{exam:'TUS',at:now,correct:1,wrong:0,blank:0},{exam:'TUS',at:now,correct:0,wrong:9,blank:0},{exam:'DUS',at:now,correct:9,wrong:0,blank:0}],{exam:'TUS',now});assert.equal(r.accuracy,.1);assert.equal(r.sessions,2);assert.equal(r.trend.length,1);});
test('empty and out-of-window results',()=>{assert.equal(P.summarize([{exam:'TUS',at:now-86400001,correct:1,wrong:0,blank:0}],{days:1,now}).accuracy,null);assert.throws(()=>P.summarize([],{days:0,now}));});
