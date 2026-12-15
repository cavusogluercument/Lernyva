import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../web/multi-exam-mock.js';
const M=globalThis.BILVIONMOCK34;
const pool=['easy','medium','hard'].flatMap(level=>Array.from({length:10},(_,i)=>({id:level+i,difficulty:level})));
test('balanced 30/40/30',()=>{const selected=M.balanced(pool,10);assert.equal(new Set(selected.map(q=>q.id)).size,10);for(const [level,n] of [['easy',3],['medium',4],['hard',3]])assert.equal(selected.filter(q=>q.difficulty===level).length,n);});
test('unrated fallback and bounds',()=>{assert.equal(M.balanced([{id:'a'},{id:'b'}],2).length,2);assert.throws(()=>M.balanced(pool,31));});
test('personal history requires 20 unique valid attempts',()=>{const q=pool[0],events=Array.from({length:20},(_,i)=>({id:String(i),question_id:q.id,correct:false,at:1}));assert.equal(M.difficulty(q,events.slice(0,19),2).level,'easy');assert.equal(M.difficulty(q,[...events,events[0]],2).level,'hard');assert.equal(M.difficulty(q,events,2).attempts,20);});
