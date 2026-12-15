import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-bank.js';import '../web/multi-exam-bank-storage.js';
const S=globalThis.BILVIONBANKSTORAGE34;
function storage(){let raw=null;return {getItem:()=>raw,setItem:(_k,v)=>{raw=v},removeItem:()=>{raw=null}}}
const q={id:'custom-1',exam:'TYT',topic:'Math',prompt:'2+2?',options:['4','5'],answer:0,explanation:'Addition',difficulty:'easy',tags:[]};
test('explicit save load clear and invalid save preserves previous data',()=>{const s=storage();assert.deepEqual(S.load(s),[]);S.save(s,[q]);assert.equal(S.load(s)[0].id,q.id);assert.throws(()=>S.save(s,[{...q,answer:9}]));assert.equal(S.load(s)[0].id,q.id);S.clear(s);assert.deepEqual(S.load(s),[])});
test('reject malformed and oversized storage',()=>{const s=storage();for(const raw of ['null','{','{"version":2,"rows":[]}','x'.repeat(2000001)]){s.setItem('',raw);assert.throws(()=>S.load(s));}});
