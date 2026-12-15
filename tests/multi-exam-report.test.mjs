import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-report.js';
const R=globalThis.BILVIONREPORT34;
test('CSV escapes quotes and neutralizes formula prefixes',()=>{const csv=R.csv({exam:'TYT',days:7,topics:[{topic:'=1+1',correct:1,wrong:0,accuracy:1},{topic:'Türkçe "A"',correct:1,wrong:1,accuracy:.5}],daily:[]});assert.ok(csv.startsWith('\uFEFF'));assert.ok(csv.includes('"\'=1+1"'));assert.ok(csv.includes('"Türkçe ""A"""'));});
test('compares accuracy in percentage points',()=>{const p={exam:'TYT',days:7,correct:3,wrong:2,accuracy:.6};assert.deepEqual(R.compare({...p,correct:8,wrong:2,accuracy:.8},p),{attemptDelta:5,accuracyDeltaPoints:20});assert.equal(R.compare({...p,accuracy:null},p).accuracyDeltaPoints,null);assert.throws(()=>R.compare({...p,days:30},p));});
