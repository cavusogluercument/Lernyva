import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-tasks.js';
const T=globalThis.BILVIONTASKS34,rows=[{date:'2026-12-15',tasks:[{topic:'Matematik',minutes:30},{topic:'Fizik',minutes:90}]}];
test('completion is immutable and weighted by minutes',()=>{const items=T.tasks('TYT',rows),old=new Set(),next=T.toggle(items,old,items[0].id,true);assert.equal(old.size,0);assert.equal(T.progress(items,next).percent,25);assert.equal(T.toggle(items,next,items[0].id,false).size,0);});
test('exam isolation and unknown task rejection',()=>{const a=T.tasks('TYT',rows),b=T.tasks('AYT',rows);assert.notEqual(a[0].id,b[0].id);assert.throws(()=>T.toggle(a,new Set(),b[0].id,true));assert.equal(T.progress([],new Set()).percent,null);});
