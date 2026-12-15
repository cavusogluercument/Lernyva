import test from 'node:test';
import assert from 'node:assert/strict';
import {measureOCR} from '../scripts/ocr-metrics.mjs';
test('exact Turkish text and normalized whitespace',()=>assert.deepEqual(measureOCR('Üç Dört','Üç\n Dört'),{cer:0,wer:0}));
test('one substitution',()=>assert.deepEqual(measureOCR('abc def','abc dex'),{cer:1/7,wer:1/2}));
test('empty recognition',()=>assert.deepEqual(measureOCR('abc def',''),{cer:1,wer:1}));
test('reject empty reference',()=>assert.throws(()=>measureOCR('','abc'),RangeError));
test('canonical Unicode equivalence',()=>assert.equal(measureOCR('ü','u\u0308').cer,0));
