import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const source=readFileSync(new URL('../web/multi-exam-ui.js',import.meta.url),'utf8');
test('calendar UI parses',()=>assert.doesNotThrow(()=>new Script(source)));
test('calendar lock wiring',()=>{assert.ok(source.includes("navigator.locks.request(localKey"));assert.ok(source.includes("navigator.locks.request(queueKey+':network'"));assert.ok(source.includes("await sendExclusive(()=>queueExclusive("));assert.ok(source.includes("cloudStatus.textContent='Bekleyen kayıt gönderildi.';});"));});
