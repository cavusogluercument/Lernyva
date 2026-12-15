import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
if(!globalThis.crypto)globalThis.crypto=webcrypto;
import '../web/guest-session-core.js';
import '../web/guest-study-store.js';
function setup(){const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};const session=globalThis.BILVIONGUEST.create(storage,webcrypto),store=globalThis.BILVIONGUESTSTUDY.create(storage,session);return {session,store,storage};}
const record={exam:'TUS',correct:12,wrong:3,blank:5};
test('guest history requires active session and persists',()=>{const {session,store,storage}=setup();assert.throws(()=>store.list(),/Guest session required/);session.start();const item=store.save(record);assert.equal(item.correct,12);assert.deepEqual(globalThis.BILVIONGUESTSTUDY.create(storage,session).list(),[item]);});
test('new guest cannot read previous guest history',()=>{const {session,store}=setup();session.start();store.save(record);session.end();assert.throws(()=>store.list());session.start();assert.deepEqual(store.list(),[]);});
test('invalid results rejected without modifying history',()=>{const {session,store}=setup();session.start();for(const r of [{...record,correct:-1},{...record,wrong:1.5},{...record,blank:1001},{...record,exam:''}])assert.throws(()=>store.save(r));assert.deepEqual(store.list(),[]);});
test('clear and bounded history',()=>{const {session,store}=setup();session.start();for(let i=0;i<500;i++)store.save(record);assert.throws(()=>store.save(record),/limit reached/);assert.equal(store.list().length,500);store.clear();assert.deepEqual(store.list(),[]);});
