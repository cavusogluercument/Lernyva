import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../web/learning-insights-core.js',import.meta.url),'utf8');
const context={};vm.runInNewContext(source,context);
const engine=context.BILVIONLearningInsights;
assert.ok(engine,'learning insights API is exposed');
assert.equal(engine.wilsonLowerBound(0,0),null);
assert.ok(engine.wilsonLowerBound(8,10)<0.8);
assert.ok(engine.wilsonLowerBound(80,100)>engine.wilsonLowerBound(8,10));
const report=engine.analyze([
 {topic:'Kardiyoloji',total:20,due:4,objective:{n:10,correct:4},recall:{n:5,good:2},viva:{n:2,sum:180},voiceCloud:{n:1,sum:95}},
 {topic:'Nefroloji',total:12,due:0,objective:{n:20,correct:18},recall:{n:4,good:4}},
 {topic:'Yenidoğan',total:5,due:1,objective:{n:0,correct:0},voiceSelf:{n:2,sum:180}}
],{today:'2026-12-15',examDate:'2027-01-20',targetMinutes:90});
assert.equal(report.summary.objectiveQuestions,30);
assert.equal(report.summary.objectiveAccuracy,22/30);
assert.equal(report.summary.daysRemaining,36);
assert.equal(report.topics[0].topic,'Kardiyoloji');
assert.equal(report.topics.find(x=>x.topic==='Yenidoğan').objective.lowerBound,null);
assert.equal(report.topics.find(x=>x.topic==='Yenidoğan').oral.voiceSelf.mean,90);
assert.ok(report.plan.reduce((s,x)=>s+x.minutes,0)<=90);
assert.ok(report.topics.every(x=>!('question' in x)));
const empty=engine.analyze([],{targetMinutes:60});
assert.equal(empty.summary.objectiveAccuracy,null);
assert.equal(empty.summary.readiness,'Başarı tahmini için yeterli nesnel yanıt yok. Önce ölçüm yap.');
console.log('PASS learning insights: Wilson confidence bounds, sample-aware evidence, objective/subjective separation, exam horizon, privacy-safe output and bounded daily plan');
