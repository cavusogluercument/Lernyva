import assert from 'node:assert/strict';
import '../web/pdf-question-import.js';
const P=globalThis.BILVIONPDFIMPORT;
const sample='1. 2 + 2 kaçtır?\r\nA) 1\r\nB) 2\r\nC) 3\r\nD) 4\r\nE) 5\r\nCevap: D\r\n2. Eksik soru\r\nA) 1';
const rows=P.parse(sample,'TYT','Matematik');assert.equal(rows.length,1);assert.equal(rows[0].answer,3);assert.equal(rows[0].stem,'2 + 2 kaçtır?');assert.equal(rows[0].options.length,5);assert.throws(()=>P.parse(sample,'TYT',null));
