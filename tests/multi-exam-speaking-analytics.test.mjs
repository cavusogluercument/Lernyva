import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-speaking-analytics.js';
const A=globalThis.BILVIONSPEAKANALYTICS34;
test('counts words, diversity and explicit filler tokens',()=>{const m=A.analyze("Um, I like tea. I like coffee.",30);assert.equal(m.words,7);assert.equal(m.uniqueWords,5);assert.equal(m.wordsPerMinute,14);assert.equal(m.fillerTokens,1);assert.equal(m.diversity,71.4);});
test('unknown duration is not fabricated',()=>{assert.equal(A.analyze('hello').wordsPerMinute,null);assert.throws(()=>A.analyze('hello',0));assert.equal(A.analyze('').diversity,0);});
test('history retains 100 entries without raw transcript',()=>{let h=[];for(let i=0;i<105;i++)h=A.append(h,1,A.analyze('hello',1),i);assert.equal(h.length,100);assert.equal(h[0].at,5);assert.equal('transcript' in h[0],false);});
