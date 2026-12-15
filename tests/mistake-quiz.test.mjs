import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});
for(const f of ['mistake-quiz-core','mistake-notebook-core'])vm.runInContext(readFileSync(new URL('../web/'+f+'.js',import.meta.url),'utf8'),ctx);
const Q=ctx.BILVIONMISTAKEQUIZ,N=ctx.BILVIONMISTAKES;
const card=(id,dueAt,extra={})=>({id,dueAt,exam:'TUS',topic:'A',front:'Q',back:'A',origin:'wrong-answer',reviewCount:0,...extra});
test('quiz filters, deduplicates and prioritizes due cards',()=>{
 const cards=[card('a',100),card('b',0),card('b',0),card('c',0,{exam:'DUS'}),card('d',0,{topic:'B'}),card('e',0,{origin:'blank-answer'})];
 assert.equal(Q.build(cards,{exam:'TUS',topic:'A',limit:1,now:10})[0].id,'b');
 assert.equal(Q.build(cards,{exam:'TUS',topic:'A',now:10}).length,2);
 assert.throws(()=>Q.build(cards,{limit:0}));
});
test('score counts missing ratings and rejects invalid ratings',()=>{
 const cards=[card('a',0),card('b',0),card('c',0)];
 const r=Q.score(cards,{a:5,b:0});assert.equal(r.correct,1);assert.equal(r.wrong,1);assert.equal(r.blank,1);assert.equal(r.accuracy,1/3);
 assert.throws(()=>Q.score(cards,{a:6}));
});
test('notebook counts reviewed and due wrong cards only',()=>{
 const r=N.summarize([card('a',0,{reviewCount:1}),card('b',20),card('c',0,{origin:'blank-answer'})],{now:10});
 assert.equal(r.total,2);assert.equal(r.due,1);assert.equal(r.topics[0].reviewed,1);
});
