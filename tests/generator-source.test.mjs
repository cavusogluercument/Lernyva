import assert from 'node:assert/strict';
import '../web/multi-exam-generator.js';
const G=globalThis.BILVIONGENERATOR34,s={exam:'TYT',topic:'Fizik',difficulty:'medium',count:2},source='Enerji korunumu. '.repeat(12);const r=G.fromSource(s,source);assert.equal(r.count,2);assert.ok(r.prompt.includes(JSON.stringify(source.trim())));assert.throws(()=>G.fromSource(s,'short'));assert.throws(()=>G.fromSource(s,'x'.repeat(24001)));
