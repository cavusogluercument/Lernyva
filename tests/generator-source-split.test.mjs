import assert from 'node:assert/strict';
import '../web/multi-exam-generator.js';
const G=globalThis.BILVIONGENERATOR34;for(const s of ['x'.repeat(24001),'Ders notu.\n'.repeat(9000),'😀'.repeat(30000)]){const chunks=G.splitSource(s);assert.equal(chunks.join(''),s.trim());assert.ok(chunks.every(c=>c.length<=24000&&c.length>=100));}assert.throws(()=>G.splitSource('x'.repeat(200001)));
