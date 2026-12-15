import assert from 'node:assert/strict';
import {route} from '../worker/backend.mjs';
const origin='https://example.test';
const call=(path,role,id='owner')=>route(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({code:'GROUP',name:'Test',nickname:'Test'})}),{DB:db},{},{kind:'account',role,id});
let writes=0;
const db={prepare(sql){return {bind(...args){return {async first(){if(sql.includes('COUNT(*)'))return {n:0};if(sql.includes('FROM study_groups'))return {code:'GROUP',owner:'owner'};if(sql.includes('FROM study_group_members'))return {nickname:'Test'};throw Error(sql);},async run(){writes++;return {success:true};}};}};},async batch(){writes++;return [];}};
assert.equal((await call('groups/create','student')).status,403);
assert.equal((await call('groups/archive','student')).status,403);
assert.equal((await call('groups/archive','instructor','other')).status,403);
assert.equal(writes,0);
assert.equal((await call('groups/create','instructor')).status,200);
assert.equal((await call('groups/archive','instructor')).status,200);
assert.equal((await call('groups/archive','admin','other')).status,200);
assert.equal(writes,3);
console.log('PASS group role authorization');

const report=(role,id='owner')=>route(new Request(origin+'/api/groups/report?code=GROUP'),{DB:db},{},{kind:'account',role,id});
assert.equal((await report('student')).status,403);
assert.equal((await report('instructor','other')).status,403);
