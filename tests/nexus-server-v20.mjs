import fs from 'node:fs';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('migrations/0001_personal_backups.sql','utf8'));db.exec(fs.readFileSync('migrations/0003_backup_history.sql','utf8'));
const DB={prepare(sql){return {bind(...args){return {first:async()=>db.prepare(sql).get(...args)??null,all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>({meta:{changes:db.prepare(sql).run(...args).changes}})}}}}};
const {default:worker}=await import('./fixture-worker.mjs');const base='https://test.example';
const request=(user,endpoint,method='GET',body,origin=base)=>worker.fetch(new Request(base+'/api/'+endpoint,{method,headers:{...(user?{'x-bilvion-test-uid':user}:{}),Origin:origin,'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),{DB});
const backup=n=>({format:'bilvion-focus-backup-v1',core:{tasks:[{id:'x',title:'Revision '+n}],cards:[],sessions:[]},learning:{},planner:{blocks:[]}});
const originalNow=Date.now;Date.now=()=>1800000000000;
try{
 let a=await request('A','backup','POST',{backup:backup(1),expected_updated:null});assert.equal(a.status,200);const first=(await a.json()).updated;let rev=first;
 for(let i=2;i<=9;i++){let r=await request('A','backup','POST',{backup:backup(i),expected_updated:rev});assert.equal(r.status,200);let next=(await r.json()).updated;assert.ok(next>rev);rev=next}
 assert.equal(rev,first+8);
 let stale=await request('A','backup','POST',{backup:backup(999),expected_updated:first});assert.equal(stale.status,409);
 let b=await request('B','backup','POST',{backup:backup(100),expected_updated:null});assert.equal(b.status,200);
 let history=await request('A','backup/history');assert.equal(history.status,200);const versions=(await history.json()).versions;assert.equal(versions.length,5);assert.equal(versions[0].revision,rev-1);
 let old=await request('A','backup/history?revision='+versions[0].revision);assert.equal((await old.json()).backup.core.tasks[0].title,'Revision 8');
 assert.equal((await request('B','backup/history?revision='+versions[0].revision)).status,404);
 let bHistory=await request('B','backup/history');assert.equal((await bHistory.json()).versions.length,0);
 assert.equal((await request(null,'backup/history')).status,401);
 assert.equal((await request('A','backup','POST',{backup:backup(10),expected_updated:rev},'https://evil.example')).status,403);
 console.log('PASS Nexus Worker and actual SQLite: same-ms monotonic revisions, conflict denial, scoped version listing/download, 5-version retention, origin control');
}finally{Date.now=originalNow;db.close()}
