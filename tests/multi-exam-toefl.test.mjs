import assert from 'node:assert/strict';
import '../web/multi-exam-reading.js';
import '../web/multi-exam-listening.js';
import '../web/multi-exam-toefl.js';
const T=globalThis.BILVIONTOEFL34,R=globalThis.BILVIONREADING34,L=globalThis.BILVIONLISTENING34;
assert.equal(R.grade(T.reading(),{tr1:0,tr2:1}).correct,2);
assert.equal(L.grade(T.listening(),{tl1:1,tl2:0}).correct,2);
assert.equal(R.grade(T.reading(),{}).correct,0);
assert.ok(R.reveal(T.reading()).questions.every(q=>!Object.hasOwn(q,'answer')));
assert.ok(L.revealTranscript(T.listening()).includes('Thursday'));
console.log('PASS TOEFL practice tasks');

assert.equal(T.review('writing','I support longer hours.').words,4);
assert.equal(T.review('speaking','').submitted,false);
assert.equal(T.review('speaking','A useful service.').officialScore,null);
assert.throws(()=>T.review('invalid','text'));
assert.throws(()=>T.review('writing','x'.repeat(12001)));
