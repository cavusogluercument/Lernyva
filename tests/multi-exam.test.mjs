import assert from 'node:assert/strict';
import '../web/multi-exam-core.js';
const E=globalThis.BILVIONEXAMS34;
assert.equal(Object.keys(E.catalog).length,21);
assert.equal(E.catalog.DUS.length,16);
assert.equal(E.dusSection('Anatomi'),'basic');
assert.equal(E.summarize(20,4,2,.25).net,19);
assert.equal(E.summarize(20,4,2,0).net,20);
assert.throws(()=>E.summarize(-1,0,0,0));
assert.throws(()=>E.plan('constructor',[]));
const rows=[{exam:'TYT',topic:'Türkçe',correct:2,wrong:3},{exam:'AYT',topic:'Türkçe',correct:99,wrong:0}];
assert.equal(E.plan('TYT',rows).find(x=>x.topic==='Türkçe').accuracy,.4);
console.log('PASS multi-exam catalog and isolated analytics');

for(const exam of ["KPSS-Lisans","KPSS-Önlisans","KPSS-Ortaöğretim"])assert.equal(E.plan(exam,[]).length,7);

assert.equal(E.plan('KPSS-A',[]).length,9);

assert.equal(E.plan('MEB-AGS',[]).length,6);

for(const exam of ["IELTS-Academic","IELTS-General","TOEFL-iBT"])assert.equal(E.plan(exam,[]).length,6);
