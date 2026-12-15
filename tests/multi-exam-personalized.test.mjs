import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-adaptive.js';
import '../web/multi-exam-mock.js';
const M=globalThis.BILVIONMOCK34;
const pool=[{id:'a',topic:'weak'},{id:'b',topic:'strong'},{id:'c',topic:'weak'}];
const events=Array.from({length:20},(_,i)=>[{id:'a'+i,question_id:'a',correct:false,at:1},{id:'b'+i,question_id:'b',correct:true,at:1}]).flat();
test('weak topics prioritized',()=>{assert.equal(M.personalized(pool,1,events,2)[0].id,'a');});
test('unique questions and cold start',()=>{assert.equal(new Set(M.personalized(pool,3,[],2).map(q=>q.id)).size,3);assert.throws(()=>M.personalized(pool,4));});
