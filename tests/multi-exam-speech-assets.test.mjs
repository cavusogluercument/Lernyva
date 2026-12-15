import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../web/'+name,import.meta.url),'utf8');
test('speaking assets exist and are precached',()=>{const sw=read('sw.js');for(const name of ['multi-exam-voice.js','multi-exam-speech.js','multi-exam-speech-ui.js']){assert.ok(read(name).length);assert.ok(sw.includes('"/'+name+'"'));}});
test('speech scripts load in dependency order',()=>{const html=read('index.html');const names=['multi-exam-speech.js','multi-exam-ui.js','multi-exam-speech-ui.js'];let previous=-1;for(const name of names){const index=html.indexOf('src="/'+name+'"');assert.ok(index>previous);previous=index;}});
test('transcription controls are unique',()=>{const html=read('index.html');for(const id of ['multiSpeechConsent34','multiSpeechStart34','multiSpeechStop34','multiSpeechStatus34','multiSpeakingText34'])assert.equal(html.split('id="'+id+'"').length-1,1);});
