import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-adaptive.js';
const A=globalThis.BILVIONADAPTIVE34;
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};};
const date='2027-01-01',key=JSON.stringify([date,'Anatomi']);
const value={version:1,plan:[{date,minutes:30,tasks:[{topic:'Anatomi',minutes:30,reason:'Tekrar'}]}],completed:[key]};
test('account and exam isolation',()=>{const s=memory(),a=A.calendarStorage(s,'a'.repeat(64),'TUS');a.save(value);assert.deepEqual(a.load(),value);assert.equal(A.calendarStorage(s,'b'.repeat(64),'TUS').load(),null);assert.equal(A.calendarStorage(s,'a'.repeat(64),'DUS').load(),null);});
test('reject invalid scope and unknown completion',()=>{const s=memory();assert.throws(()=>A.calendarStorage(s,'guest','TUS'));const a=A.calendarStorage(s,'a'.repeat(64),'TUS');a.save(value);assert.throws(()=>a.save({...value,completed:['unknown']}));assert.deepEqual(a.load(),value);});
test('reject inconsistent duration and corrupt JSON',()=>{const s=memory(),scope='a'.repeat(64),a=A.calendarStorage(s,scope,'TUS');assert.throws(()=>a.save({...value,plan:[{...value.plan[0],minutes:31}]}));s.setItem('bilvion.calendar34.v1:'+scope+':TUS','{');assert.throws(()=>a.load());});


test('reject impossible dates and allow leap day',()=>{const a=A.calendarStorage(memory(),'a'.repeat(64),'TUS');const input=date=>({...value,plan:[{...value.plan[0],date}],completed:[]});assert.throws(()=>a.save(input('2027-02-29')));assert.throws(()=>a.save(input('2027-13-01')));a.save(input('2028-02-29'));assert.deepEqual(a.load(),input('2028-02-29'));});
