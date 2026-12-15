import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const ctx=vm.createContext({});
vm.runInContext(readFileSync(new URL('../web/mistake-study-planner.js',import.meta.url),'utf8'),ctx);
const P=ctx.BILVIONMISTAKEPLAN;
const c=(id,topic,extra={})=>({id,topic,exam:'TUS',origin:'wrong-answer',dueAt:0,...extra});
test('prioritizes largest due topic without exceeding budget',()=>{const r=P.plan([c('a','A'),c('b','B'),c('c','B'),c('d','B'),c('e','A',{exam:'DUS'}),c('f','A',{dueAt:20}),c('a','A')],{exam:'TUS',minutes:5,now:10});assert.equal(r.due,4);assert.equal(r.tasks[0].topic,'B');assert.equal(r.tasks[0].count,2);assert.equal(r.allocated,4);assert.equal(r.remaining,1);});
test('empty and invalid inputs',()=>{assert.equal(P.plan([]).allocated,0);assert.throws(()=>P.plan([],{minutes:0}));});

test('adaptive pace requires ten measured cards and respects bounds',()=>{const cards=Array.from({length:20},(_,i)=>c(String(i),'A'));assert.equal(P.plan(cards,{minutes:5,averageMsPerQuestion:1000,timedQuestions:9}).secondsPerCard,120);const r=P.plan(cards,{minutes:5,averageMsPerQuestion:1000,timedQuestions:10});assert.equal(r.secondsPerCard,30);assert.equal(r.tasks[0].count,10);assert.equal(r.allocated,5);assert.equal(P.plan(cards,{minutes:5,averageMsPerQuestion:999999,timedQuestions:10}).secondsPerCard,300);});

test('review urgency grows with elapsed time and unknown history stays unknown',()=>{const a={lastReviewedAt:0,interval:1};assert.equal(P.risk(a,0),0);assert.ok(P.risk(a,172800000)>P.risk(a,86400000));assert.equal(P.risk({},0),null);const r=P.plan([c('a','A',{lastReviewedAt:86400000,interval:1}),c('b','B',{lastReviewedAt:0,interval:1})],{now:172800000,minutes:5});assert.equal(r.tasks[0].topic,'B');});

test('topic coverage separates unknown review history and exam scope',()=>{const rows=P.topics([c('a','A',{lastReviewedAt:0,interval:1}),c('b','A'),c('c','A',{exam:'DUS'}),c('d','B')],{exam:'TUS',now:86400000});assert.equal(rows.length,2);assert.equal(rows[0].coverage,.5);assert.equal(rows[0].measured,1);assert.equal(rows[1].urgency,null);});

test('calendar respects due dates, deadline and unique allocation',()=>{const r=P.calendar([c('a','A'),c('b','A',{dueAt:86400000}),c('c','A',{dueAt:172800000}),c('a','A')],{now:0,days:7,minutes:5,deadline:86400000});assert.equal(r.days.length,2);assert.equal(r.days[0].tasks[0].cardIds[0],'a');assert.equal(r.days[1].tasks[0].cardIds[0],'b');assert.equal(r.remainingCards,1);});
