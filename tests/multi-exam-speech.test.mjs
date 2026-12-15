import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-speech.js';
const speech=globalThis.BILVIONSPEECH34;
test('consent and unsupported recognition',()=>{assert.throws(()=>speech.recognize({},{}),/consent/);assert.throws(()=>speech.recognize({consent:true},{}),/unavailable/);});
test('recognition emits final and interim transcript',()=>{let instance,received;class R{constructor(){instance=this;}start(){}stop(){this.stopped=true;}abort(){}}const handle=speech.recognize({consent:true,onResult:r=>received=r},{SpeechRecognition:R});instance.onresult({results:[Object.assign([{transcript:'hello'}],{isFinal:true}),Object.assign([{transcript:'world'}],{isFinal:false})]});assert.deepEqual(received,{final:'hello',interim:'world'});handle.stop();assert.equal(instance.stopped,true);});
test('synthesis validates and configures utterance',()=>{let spoken,cancelled=false;class U{constructor(text){this.text=text;}}const env={SpeechSynthesisUtterance:U,speechSynthesis:{speak:u=>spoken=u,cancel:()=>cancelled=true}};assert.throws(()=>speech.speak('',{},env));const cancel=speech.speak('Merhaba',{lang:'tr-TR',rate:0.8},env);assert.equal(spoken.lang,'tr-TR');assert.equal(spoken.rate,0.8);cancel();assert.equal(cancelled,true);});
