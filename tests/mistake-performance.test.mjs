import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});
vm.runInContext(readFileSync(new URL('../web/mistake-performance-core.js',import.meta.url),'utf8'),ctx);
const P=ctx.BILVIONMISTAKEPERFORMANCE,now=Date.UTC(2026,11,15);
test('weighted accuracy and exam filtering',()=>{const r=P.summarize([{exam:'TUS',at:now,correct:1,wrong:0,blank:0},{exam:'TUS',at:now,correct:0,wrong:9,blank:0},{exam:'DUS',at:now,correct:9,wrong:0,blank:0}],{exam:'TUS',now});assert.equal(r.accuracy,.1);assert.equal(r.sessions,2);assert.equal(r.trend.length,1);});
test('empty and out-of-window results',()=>{assert.equal(P.summarize([{exam:'TUS',at:now-86400001,correct:1,wrong:0,blank:0}],{days:1,now}).accuracy,null);assert.throws(()=>P.summarize([],{days:0,now}));});

test('duration averages exclude legacy sessions',()=>{const r=P.summarize([{exam:'TUS',at:now,correct:2,wrong:0,blank:0,activeMs:60000},{exam:'TUS',at:now,correct:8,wrong:0,blank:0}],{now});assert.equal(r.activeMs,60000);assert.equal(r.timedSessions,1);assert.equal(r.averageMsPerQuestion,30000);assert.equal(r.trend[0].activeMs,60000);});

test('readiness indicator distinguishes sample size and missing evidence',()=>{const at=Date.now(),record=n=>({exam:'TUS',at,correct:n,wrong:0,blank:0});const a=P.readiness([record(1)],{now:at}),b=P.readiness([record(100)],{now:at});assert.equal(a.accuracy,1);assert.ok(a.lowerBound<b.lowerBound);assert.equal(a.evidence,'limited');assert.equal(b.evidence,'substantial');assert.equal(P.readiness([],{now:at}).lowerBound,null);});

test('progress uses local days and excludes other exams',()=>{const now=Date.UTC(2026,11,15,22),rec=(at,exam='TUS')=>({at,exam,correct:2,wrong:0,blank:0,activeMs:1800000});const r=P.progress([rec(now),rec(now-86400000),rec(now-172800000,'DUS')],{now,exam:'TUS',offsetMinutes:180,targetMinutes:30});assert.equal(r.streak,2);assert.equal(r.week[6].day,'2026-12-16');assert.equal(r.today.cards,2);assert.equal(r.targetReached,true);});
