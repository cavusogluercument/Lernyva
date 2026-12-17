import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceParts,makeStudy,beginRecall,currentQuestion,draftStudy,revealStudy,rateStudy,retryQueue,beginRetry,latestWeak,finishStudy,historyWith,normalizeStudy,summarizeStudy} from '../native/android-guided-core.mjs';
import {validateOcrBackup,OCR_BACKUP_LIMITS} from '../native/android-ocr-backup.mjs';
const source='Fotosentez sırasında klorofil ışık enerjisini soğurur. Kloroplast organeli bitkilerde fotosentezin gerçekleştiği yerdir. Mitokondri hücre solunumunda ATP üretimine katkıda bulunur. Ribozom protein sentezinin gerçekleştirildiği yapıdır. Oksijenli solunum enerji dönüşümünde görev alır.';
const make=()=>makeStudy({source:{kind:'note',id:'note-a',title:'Biyoloji',topic:'Hücre'},text:source,language:'tr',count:4,minutes:20,id:'test-session',now:1000});
test('guided recall preserves exact excerpts and rejects rating before reveal',()=>{
 let s=make();assert.ok(s.questions.length>=2);assert.equal(normalizeStudy(s),s);
 for(const q of s.questions){assert.ok(source.includes(q.evidence));assert.ok(q.evidence.includes(q.answer));}
 s=beginRecall(s);const q=currentQuestion(s);assert.ok(q);assert.equal(rateStudy(s,'known'),s);
 s=draftStudy(s,'taslak');s=revealStudy(s,'önceki cevap');assert.equal(s.draft,'önceki cevap');assert.equal(normalizeStudy(s),s);
 s=rateStudy(s,'again');assert.equal(s.attempts[0].response,'önceki cevap');assert.equal(s.attempts[0].grade,'again');assert.equal(normalizeStudy(s),s);
});
test('guided study retries only weak initial questions once and records self ratings',()=>{
 let s=beginRecall(make()),first=s.questions.length;
 while(s.phase==='recall'){s=revealStudy(s,'');s=rateStudy(s,s.index===0?'partial':'known');}
 assert.equal(s.phase,'summary');assert.deepEqual(retryQueue(s),[0]);assert.equal(summarizeStudy(s).initial.known,first-1);
 s=beginRetry(s);assert.equal(s.pass,2);assert.equal(normalizeStudy(s),s);s=rateStudy(revealStudy(s,'my response'),'known');
 assert.equal(s.phase,'summary');assert.deepEqual(latestWeak(s),[]);assert.deepEqual(retryQueue(s),[]);
 s=finishStudy(s);assert.equal(normalizeStudy(s),s);const h=historyWith([],s);assert.equal(h.length,1);assert.equal(historyWith(h,s).length,1);
 assert.equal(h[0].retry.known,1);assert.equal(h[0].initial.partial,1);
});
test('guided persisted state rejects invalid source evidence and duplicate attempts',()=>{
 const s=make();const forged={...s,questions:[{...s.questions[0],evidence:'Nonexistent excerpt'}]};
 assert.equal(normalizeStudy(forged),null);
 let next=rateStudy(revealStudy(beginRecall(s),'x'),'again');
 assert.equal(normalizeStudy({...next,attempts:[...next.attempts,...next.attempts]}),null);
 const huge=source.repeat(10000),result=sourceParts(huge);
 assert.ok(result.truncated);assert.ok(result.parts.length<=50);assert.ok(result.parts.every(p=>p.text.length<=12000&&huge.slice(p.start,p.end).trim()===p.text));
});
test('OCR backup validates exact document metadata and page limits',()=>{
 const page={page:12,text:'Taranmış sayfa metni',updated:1000};
 const doc={resourceId:'pdf-a',size:1024,sha256:'a'.repeat(64),pages:[page]};
 const bundle={format:'bilvion-ocr-17-v1',documents:[doc]};
 assert.equal(validateOcrBackup(bundle),bundle);
 assert.equal(validateOcrBackup({...bundle,documents:[{...doc,sha256:'unknown'}]}),null);
 assert.equal(validateOcrBackup({...bundle,documents:[{...doc,pages:[page,page]}]}),null);
 assert.equal(validateOcrBackup({...bundle,documents:[{...doc,pages:[{...page,page:0}]}]}),null);
 assert.equal(validateOcrBackup({...bundle,documents:[{...doc,size:OCR_BACKUP_LIMITS.pdf+1}]}),null);
 assert.equal(validateOcrBackup({...bundle,documents:[{...doc,pages:[{...page,text:'x'.repeat(OCR_BACKUP_LIMITS.text+1)}]}]}),null);
});
