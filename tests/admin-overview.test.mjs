import assert from 'node:assert/strict';
import {route} from '../worker/backend.mjs';
let reads=0;const DB={prepare(){return {bind(){return {async first(){reads++;return {n:2};}};}};}};
const call=role=>route(new Request('https://example.test/api/admin/overview'),{DB},{},{kind:'account',id:'test',role});
assert.equal((await call('student')).status,403);
assert.equal((await call('instructor')).status,403);
assert.equal(reads,0);
const res=await call('admin');assert.equal(res.status,200);assert.deepEqual(await res.json(),{profiles:2,activeGroups:2,openGoals:2});assert.equal(reads,3);
