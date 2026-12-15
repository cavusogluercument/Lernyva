import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-profile.js';
const P=globalThis.BILVIONPROFILE34,now=Date.UTC(2026,11,15),day=86400000,q=[{id:'a',topic:'Math'}];
test('deduplicates events and excludes unrelated and old records',()=>{const e={id:'1',question_id:'a',at:now-day,correct:true};const r=P.summarize('TYT',q,[e,e,{...e,id:'2',correct:false},{...e,id:'3',question_id:'b'},{...e,id:'4',at:now-8*day}],now,7);assert.equal(r.correct,1);assert.equal(r.wrong,1);assert.equal(r.accuracy,.5);assert.equal(r.topics[0].topic,'Math');assert.equal(r.daily.length,1);});
test('monthly window and empty profile',()=>{assert.equal(P.summarize('TYT',q,[{id:'1',question_id:'a',at:now-8*day,correct:true}],now,30).correct,1);assert.equal(P.summarize('TYT',q,[],now).accuracy,null);assert.throws(()=>P.summarize('TYT',q,[],now,14));});
