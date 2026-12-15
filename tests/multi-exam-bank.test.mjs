import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-bank.js';
const B=globalThis.BILVIONBANK34,q={id:'q1',exam:'TYT',topic:'Matematik',prompt:'2 + 2?',options:['3','4'],answer:1,explanation:'Toplama',difficulty:'easy',tags:['aritmetik']};
test('validates and filters imported questions',()=>{const r=B.parseJSON(JSON.stringify([q]));assert.equal(r.rows.length,1);assert.equal(B.filter(r.rows,{exam:'TYT',difficulty:'easy',tag:'aritmetik'}).length,1);assert.equal(B.filter(r.rows,{exam:'AYT'}).length,0);});
test('rejects duplicate prompts and invalid answers',()=>{const r=B.merge([q],[{...q,id:'q2',prompt:' 2 + 2? '},{...q,id:'q3',answer:4}]);assert.equal(r.rows.length,1);assert.equal(r.rejected.length,2);});
test('rejects invalid input and duplicate options',()=>{assert.throws(()=>B.parseJSON('{}'));assert.throws(()=>B.validate({...q,options:['4',' 4 ']}));});

test('CSV roundtrip supports quotes and multiline text',()=>{const v={...q,prompt:'Soru "A",\nikinci satır'};assert.deepEqual(B.parseCSV(B.csv([v])).rows,[v]);});
test('CSV rejects invalid headers and unclosed quotes',()=>{assert.throws(()=>B.parseCSV('bad,header'));assert.throws(()=>B.parseCSV(B.csv([q])+'\r\n"unclosed'));});
test('CRUD and CSV formula protection',()=>{assert.equal(B.upsert([q],{...q,difficulty:'hard'})[0].difficulty,'hard');assert.deepEqual(B.remove([q],q.id),[]);assert.ok(B.csv([{...q,prompt:'=1+1'}]).includes("'=1+1"));});
