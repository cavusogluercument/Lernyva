import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-voice.js';
const voice=globalThis.BILVIONVOICE34;
test('speech metrics',()=>{assert.deepEqual(voice.metrics('one two three',30),{words:3,seconds:30,wordsPerMinute:6});assert.equal(voice.metrics('  ',30).words,0);assert.throws(()=>voice.metrics('a',0));});
test('consent required before microphone access',async()=>{let calls=0;const recorder=voice.create({navigator:{mediaDevices:{getUserMedia(){calls++;}}}});await assert.rejects(recorder.start(false),/consent/);assert.equal(calls,0);});
test('unsupported browser and inactive stop',async()=>{const recorder=voice.create({});await assert.rejects(recorder.start(true),/unavailable/);await assert.rejects(recorder.stop(),/No active/);});
