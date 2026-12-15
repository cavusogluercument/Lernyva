import {test} from 'node:test';import assert from 'node:assert/strict';import '../web/multi-exam-bank.js';import '../web/multi-exam-quality.js';
const Q=globalThis.BILVIONQUALITY34,q={id:'q',exam:'TYT',topic:'Math',prompt:'2+2?',options:['3','4'],answer:1,explanation:'Addition',difficulty:'easy'};
test('review prompt hides keyed answer',()=>{assert.equal(JSON.stringify(Q.request(q)).includes('"answer":1'),false);});
test('review accepts fenced JSON and flags mismatch',()=>{const raw={text:'\`\`\`json\\n{"answer":0,"steps":["Check"],"options":["Wrong","Right"],"issues":[]}\\n\`\`\`'};assert.equal(Q.review(raw,q).agreesWithKey,false);});
test('review rejects incomplete or malformed options',()=>{assert.throws(()=>Q.review({text:JSON.stringify({answer:1,steps:[],options:['3','4'],issues:[]})},q));assert.throws(()=>Q.review({text:JSON.stringify({answer:1,steps:['ok'],options:['3',3],issues:[]})},q));});
