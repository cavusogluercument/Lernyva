import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
const storageMap=new Map();
const storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,String(v)),removeItem:k=>storageMap.delete(k)};
const ctx=vm.createContext({crypto:webcrypto});
for(const file of ['guest-session-core.js','guest-study-store.js','guest-adaptive.js'])vm.runInContext(readFileSync(new URL('../web/'+file,import.meta.url),'utf8'),ctx);
const session=ctx.BILVIONGUEST.create(storage),store=ctx.BILVIONGUESTSTUDY.create(storage,session),adaptive=ctx.BILVIONADAPTIVE.create(storage,session,store);
test('guest session is random, stable, and isolated',()=>{const a=session.start();assert.match(a.id,/^guest:[a-f0-9]{32}$/);assert.equal(session.start().id,a.id);session.end();assert.equal(session.current(),null);const b=session.start();assert.notEqual(a.id,b.id);});
test('question bank validates, edits, and removes records',()=>{const q=store.addQuestion({exam:'TUS',topic:'Fizyoloji',stem:'Soru?',options:['a','b','c','d','e'],answer:0});assert.equal(store.questions().length,1);store.addQuestion({...q,stem:'Güncel soru'},q.id);assert.equal(store.questions()[0].stem,'Güncel soru');assert.throws(()=>store.addQuestion({...q,answer:8}));store.removeQuestion(q.id);assert.equal(store.questions().length,0);});
test('result validation and adaptive review scheduling',()=>{assert.throws(()=>store.save({exam:'TUS',correct:-1,wrong:0,blank:0}));store.save({exam:'TUS',topic:'Fizyoloji',correct:2,wrong:3,blank:0});const plan=adaptive.plan(1000);assert.equal(plan[0].priority,'high');const review=adaptive.complete('TUS','Fizyoloji',false);assert.equal(review.interval,1);assert.ok(review.dueAt>1000);});
test('ending guest session prevents access to previous data',()=>{const count=store.list().length;session.end();assert.throws(()=>store.list());session.start();assert.equal(store.list().length,0);assert.equal(count,1);});

test('backup import validates all records before changing current data',()=>{session.start();store.save({exam:'ALES',topic:'Mantık',correct:1,wrong:0,blank:0});const beforeResults=store.list().length,beforeQuestions=store.questions().length;const good={exam:'TUS',topic:'Kardiyoloji',stem:'Kalp?',options:['a','b','c','d','e'],answer:0};assert.throws(()=>store.importBackup([{exam:'TUS',topic:'Kardiyoloji',correct:1,wrong:0,blank:0}],[good,{...good,answer:9}]));assert.equal(store.list().length,beforeResults);assert.equal(store.questions().length,beforeQuestions);const result=store.importBackup([{exam:'TUS',topic:'Kardiyoloji',correct:1,wrong:0,blank:0}],[good]);assert.deepEqual({...result},{results:1,questions:1});assert.equal(store.list().length,beforeResults+1);assert.equal(store.questions().length,beforeQuestions+1);});
