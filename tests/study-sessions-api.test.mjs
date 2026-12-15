import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {route} from '../worker/backend.mjs';
test('study session API isolates accounts and rejects invalid writes',async()=>{
 const sql=new DatabaseSync(':memory:');
 try{
 sql.exec(readFileSync(new URL('../migrations/0006_study_sessions.sql',import.meta.url),'utf8'));
 const DB={prepare(query){return {bind(...args){const stmt=sql.prepare(query);return {run:async()=>stmt.run(...args),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)})};}};}};
 const call=(uid,path='study-sessions',body,scope,origin='https://example.test')=>route(new Request('https://example.test/api/'+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,...(scope?{'X-Bilvion-Exam-Scope':scope}:{}),'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})}),{DB},{},uid);
 const a=(await (await call('a','exam-scope')).json()).scope,b=(await (await call('b','exam-scope')).json()).scope;
 const session={id:'same-id',series:'TUS',endedAt:Date.now(),minutes:25};
 assert.equal((await call(null)).status,401);
 assert.equal((await call('a','study-sessions',{session},b)).status,409);
 assert.equal((await call('a','study-sessions',{session},a,'https://other.test')).status,403);
 assert.equal((await call('a','study-sessions',{session:{...session,minutes:-1}},a)).status,400);
 assert.equal((await call('a','study-sessions',{session},a)).status,200);
 assert.equal((await call('a','study-sessions',{session},a)).status,200);
 assert.equal((await call('a','study-sessions',{session:{...session,minutes:30}},a)).status,409);
 assert.deepEqual((await (await call('b')).json()).rows,[]);
 assert.equal((await call('b','study-sessions',{session:{...session,minutes:40}},b)).status,200);
 assert.equal((await (await call('a')).json()).rows[0].minutes,25);
 assert.equal((await (await call('b')).json()).rows[0].minutes,40);
 assert.equal((await (await call('a')).json()).rows.length,1);
 }finally{sql.close();}
});
