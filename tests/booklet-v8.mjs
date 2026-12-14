import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {generateBooklet} from '../web/booklet-engine.mjs';
import {makeBookletPDF} from '../web/pdf-export.mjs';
const pages=[
{source:'Ders-A.pdf',page:2,text:'Fotosentez kloroplastlarda gerçekleşen ışık enerjisinin kimyasal enerjiye dönüşümüdür. Pigmentler ışığı emer ve kimyasal tepkimelerin gerçekleşmesini destekler.'},
{source:'Ders-A.pdf',page:3,text:'Mitokondri hücrede oksidatif fosforilasyon yoluyla enerji üretiminde görevlidir. Ribozomlar protein sentezinin yürütüldüğü hücresel yapılardır.'},
{source:'Ders-B.pdf',page:7,text:'Lizozomlar hücre içindeki moleküllerin enzimlerle parçalanmasını sağlar. Golgi aygıtı proteinleri düzenler ve salgı paketlerine yönlendirir. Endoplazmik retikulum moleküllerin sentezinde ve taşınmasında rol oynar.'},
{source:'Ders-B.pdf',page:8,text:'Hücre çekirdeği genetik materyali barındırır ve gen ifadesini düzenler. Peroksizomlar belirli yağ asitlerinin yıkımında işlev görür. Hücre zarı madde alışverişini denetleyen seçici geçirgen yapıdır.'}
];
const b=generateBooklet(pages,{title:'Türkçe çalışma kitapçığı: ışık, hücre ve öğrenme',summaryCount:8,questionCount:10,format:'mixed'});
assert.equal(b.extracts.length,8);assert.equal(b.sources.length,2);
assert.ok(b.extracts.every(x=>pages.some(p=>x.source===p.source&&x.page===p.page&&p.text.includes(x.text))));
assert.ok(b.questions.some(q=>q.kind==='mcq'));assert.ok(b.questions.some(q=>q.kind==='cloze'));assert.ok(b.questions.some(q=>q.kind==='truefalse'));assert.ok(b.questions.some(q=>q.kind==='open'));assert.ok(b.questions.some(q=>q.kind==='matching'));
for(let q of b.questions){assert.ok(q.ref.includes('s.'));if(q.kind==='mcq'){assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));}if(q.kind==='matching'){assert.equal(q.matching.pairs.length,3);assert.equal(q.matching.refs.length,3)}}
for(const layout of ['study','exam','summary']){let bytes=makeBookletPDF(b,{layout,fontSize:11,evidence:true});assert.ok(bytes.length>10000);assert.equal(Buffer.from(bytes.slice(0,8)).toString(),'%PDF-1.7');fs.writeFileSync(path.join(os.tmpdir(),'bilvion-test-'+layout+'.pdf'),bytes)}
console.log('PASS multi-document sources, exact page attribution, five formats, three PDF layouts');
