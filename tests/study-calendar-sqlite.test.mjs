import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {route} from '../worker/backend.mjs';

const origin='https://example.test';
const migration=readFileSync(new URL('../migrations/0008_study_calendars.sql',import.meta.url),'utf8');

function fixture(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  db.exec(migration);
  db.exec(migration); // Migration must be safe to reapply.
  const DB={prepare(sql){const statement=db.prepare(sql);return {bind(...args){return {
    async first(){return statement.get(...args)??null;},
    async run(){return {meta:{changes:Number(statement.run(...args).changes)}};}
  };}};}};
  const call=(uid,path,scope,body)=>route(new Request(origin+'/api/'+path,{
    method:body===undefined?'GET':'POST',
    headers:{Origin:origin,'Content-Type':'application/json',...(scope?{'X-Bilvion-Exam-Scope':scope}:{})},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  }),{DB},{},{kind:'account',id:uid,role:'student'});
  const scope=async uid=>(await (await call(uid,'exam-scope')).json()).scope;
  return {db,call,scope};
}
const date='2028-02-29';
const calendar={version:1,plan:[{date,minutes:30,tasks:[{topic:'Anatomi',minutes:30,reason:'Tekrar'}]}],completed:[]};
const completed={...calendar,completed:[JSON.stringify([date,'Anatomi'])]};

test('actual SQL: insert, retry, compare-and-swap, stale conflict, isolation',async t=>{
  const {db,call,scope}=fixture(t),a=await scope('alice'),b=await scope('bob');
  const post=(revision,value,exam='TUS')=>call('alice','study-calendar',a,{exam,revision,calendar:value});
  assert.deepEqual(await (await post(0,calendar)).json(),{ok:true,revision:1});
  assert.deepEqual(await (await post(0,calendar)).json(),{ok:true,revision:1});
  assert.equal((await post(0,completed)).status,409);
  assert.deepEqual(await (await post(1,completed)).json(),{ok:true,revision:2});
  assert.deepEqual(await (await post(1,completed)).json(),{ok:true,revision:2});
  assert.equal((await post(0,calendar)).status,409);
  assert.equal((await post(1,calendar)).status,409);
  assert.deepEqual(await (await call('alice','study-calendar?exam=TUS',a)).json(),{revision:2,calendar:completed});
  assert.deepEqual(await (await call('bob','study-calendar?exam=TUS',b)).json(),{revision:0,calendar:null});
  assert.equal((await call('bob','study-calendar',a,{exam:'TUS',revision:2,calendar})).status,409);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM study_calendars').get().n,1);
});

test('actual SQL: 40-calendar capacity, existing updates, account isolation',async t=>{
  const {db,call,scope}=fixture(t),a=await scope('alice'),b=await scope('bob');
  for(let i=0;i<40;i++)assert.equal((await call('alice','study-calendar',a,{exam:'exam-'+i,revision:0,calendar})).status,200);
  assert.equal((await call('alice','study-calendar',a,{exam:'exam-40',revision:0,calendar})).status,409);
  assert.equal((await call('alice','study-calendar',a,{exam:'exam-0',revision:1,calendar:completed})).status,200);
  assert.equal((await call('bob','study-calendar',b,{exam:'exam-40',revision:0,calendar})).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM study_calendars').get().n,41);
});

test('actual SQL: reject impossible dates and UTF-8 oversize without mutation',async t=>{
  const {db,call,scope}=fixture(t),a=await scope('alice');
  const post=value=>call('alice','study-calendar',a,{exam:'TUS',revision:0,calendar:value});
  assert.equal((await post({...calendar,plan:[{...calendar.plan[0],date:'2027-02-29'}]})).status,400);
  const plan=Array.from({length:170},(_,i)=>({date:new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10),minutes:30,tasks:[{topic:'Anatomi',minutes:30,reason:'ş'.repeat(280)}]}));
  // Choose a valid calendar that crosses the 110 kB UTF-8 limit, but not the request limit.
  const value={version:1,plan,completed:[]};
  const payload=JSON.stringify(value),size=Buffer.byteLength(payload);
  assert.ok(payload.length<110000&&size>110000&&size<119000, String(size));
  assert.equal((await post(value)).status,413);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM study_calendars').get().n,0);
  assert.equal((await post(calendar)).status,200);
});
