import assert from 'node:assert/strict';
import {generateBooklet} from '../web/booklet-engine.mjs';
import {grade,sanitizeBooklet,quality} from '../web/booklet-lab.mjs';
const pages=[{source:'Ders.pdf',page:2,text:'Kloroplastlar ışık enerjisinin kimyasal enerjiye dönüşmesini sağlar. Ribozomlar protein sentezinde görev alan hücresel yapılardır.'},{source:'Ders.pdf',page:3,text:'Mitokondri hücrede enerji üretiminde önemli bir organeldir. Golgi aygıtı sentezlenen proteinleri düzenler ve paketler.'},{source:'Ders.pdf',page:4,text:'',edited:true}];
assert.deepEqual(quality(pages),{pages:3,empty:1,readable:2,chars:pages[0].text.length+pages[1].text.length});
for(let kind of ['oral','mechanism','clinical']){let b=generateBooklet(pages,{title:'Kaynak',format:kind,questionCount:4});assert.ok(b.questions.length>0);for(let q of b.questions){assert.equal(q.kind,kind);assert.ok(q.answer.includes(q.evidence));assert.ok(q.ref.includes('s.'));assert.equal(grade(q,'test').mode,'self')}}
let b=generateBooklet(pages,{title:'Kaynak',format:'mixed',questionCount:4});let safe=sanitizeBooklet(b);assert.equal(safe.questions.length,b.questions.length);assert.equal(safe.extracts[0].ref,b.extracts[0].ref);
assert.equal(grade({kind:'cloze',answer:'İstanbul'},'istanbul.').correct,true);
assert.equal(grade({kind:'mcq',answer:'A'},'B').correct,false);
assert.equal(grade({kind:'matching',matching:{pairs:['1–B','2–A']}},['B','A']).correct,true);
assert.equal(grade({kind:'matching',matching:{pairs:['1–B','2–A']}},['A','B']).correct,false);
assert.equal(grade({kind:'open',answer:'Kaynak'},'Kaynak').correct,null);
assert.throws(()=>sanitizeBooklet({...b,questions:[{kind:'mcq',question:'q',answer:'x',options:['A','B','C','D']}]}));
console.log('PASS page quality, source-grounded oral/mechanism/clinical modes, grading, matching, strict import validation');
