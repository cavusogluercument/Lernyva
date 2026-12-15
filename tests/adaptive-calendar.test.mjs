import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-adaptive.js';
const A=globalThis.BILVIONADAPTIVE34;
test('calendar excludes exam day and respects rest days',()=>{const rows=A.calendar(['A','B','C'],[],{start:'2027-01-01',end:'2027-01-05',minutes:121,restDays:[0]});assert.equal(rows.length,4);assert.equal(rows[2].date,'2027-01-03');assert.equal(rows[2].minutes,0);for(const r of rows)assert.equal(r.tasks.reduce((s,t)=>s+t.minutes,0),r.minutes);});
test('rotates topics',()=>{const rows=A.calendar(['A','B','C','D','E','F'],[],{start:'2027-01-01',end:'2027-01-08',minutes:60});assert.equal(new Set(rows.flatMap(r=>r.tasks.map(t=>t.topic))).size,6);});
test('rejects invalid dates and duration',()=>{assert.throws(()=>A.calendar(['A'],[],{start:'2027-02-30',end:'2027-03-05'}));assert.throws(()=>A.calendar(['A'],[],{start:'2027-01-01',end:'2027-01-01'}));});
