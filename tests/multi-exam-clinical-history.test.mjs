import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-clinical-history.js';
const H=globalThis.BILVIONCLINICALHISTORY34,e={id:'1',kind:'oral',topic:'Pediatri',score:60,at:1};
test('deduplication and validation',()=>{const a=H.record([],e);assert.equal(H.record(a,e).length,1);assert.throws(()=>H.record(a,{...e,score:101}));});
test('weakness requires three attempts',()=>{let a=[];for(let i=0;i<3;i++)a=H.record(a,{...e,id:String(i)});assert.equal(H.summarize(a)[0].needsPractice,true);assert.equal(H.summarize(a.slice(0,2))[0].needsPractice,false);});
test('bounded history',()=>{let a=[];for(let i=0;i<201;i++)a=H.record(a,{...e,id:String(i)});assert.equal(a.length,200);assert.equal(a[0].id,'1');});
