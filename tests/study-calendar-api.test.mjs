import assert from 'node:assert/strict';
import {route} from '../worker/backend.mjs';
const rows=new Map(),key=(u,e)=>JSON.stringify([u,e]);
const DB={prepare(sql){return {bind(...args){return {async first(){assert.match(sql,/SELECT revision,payload FROM study_calendars/);return rows.get(key(...args))??null;},async run(){let k,revision,payload;if(sql.startsWith('INSERT INTO study_calendars')){const [u,e,p]=args;k=key(u,e);if(rows.has(k))return {meta:{changes:0}};revision=1;payload=p;}else{assert.match(sql,/UPDATE study_calendars/);const [p,u,e,v]=args;k=key(u,e);if(rows.get(k)?.revision!==v)return {meta:{changes:0}};revision=v+1;payload=p;}rows.set(k,{revision,payload});return {meta:{changes:1}};}};}};}};
const origin='https://example.test';
const call=(uid,path,scope,body)=>route(new Request(origin+'/api/'+path,{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(scope?{'X-Bilvion-Exam-Scope':scope}:{})},...(body?{body:JSON.stringify(body)}:{})}),{DB},{},{kind:'account',id:uid,role:'student'});
const scope=async uid=>{const r=await call(uid,'exam-scope');assert.equal(r.status,200);const v=await r.json();return v.scope;};
const a=await scope('alice'),b=await scope('bob');assert.ok(a&&b&&a!==b);
const calendar={version:1,plan:[{date:'2027-01-01',minutes:30,tasks:[{topic:'A',minutes:30,reason:'Review'}]}],completed:[]};
const body={exam:'TUS',revision:0,calendar};
assert.equal((await call('alice','study-calendar',b,body)).status,409);
assert.equal(rows.size,0);
assert.equal((await call('alice','study-calendar',a,body)).status,200);
assert.deepEqual(await (await call('alice','study-calendar',a,body)).json(),{ok:true,revision:1});
assert.equal((await call('alice','study-calendar',a,{...body,calendar:{...calendar,completed:[JSON.stringify(['2027-01-01','A'])]}})).status,409);
assert.deepEqual(await (await call('bob','study-calendar?exam=TUS',b)).json(),{revision:0,calendar:null});
assert.deepEqual(await (await call('alice','study-calendar?exam=DUS',a)).json(),{revision:0,calendar:null});
assert.equal((await call('alice','study-calendar',a,{...body,revision:1,calendar:{...calendar,completed:['invalid']}})).status,400);
assert.equal((await call('alice','study-calendar',a,{...body,revision:1})).status,200);
assert.deepEqual(await (await call('alice','study-calendar',a,{...body,revision:1})).json(),{ok:true,revision:2});
assert.equal((await call('alice','study-calendar',a,body)).status,409);
assert.equal((await call('alice','study-calendar',a,{...body,revision:2,calendar:{...calendar,plan:[{...calendar.plan[0],date:'2027-02-29'}]}})).status,400);
assert.deepEqual(await (await call('alice','study-calendar?exam=TUS',a)).json(),{revision:2,calendar});

assert.equal((await call('alice','study-calendar?exam=TUS')).status,409);
assert.equal((await route(new Request(origin+'/api/study-calendar',{method:'POST',headers:{Origin:'https://evil.test','Content-Type':'application/json','X-Bilvion-Exam-Scope':a},body:JSON.stringify({...body,revision:2})}),{DB},{},{kind:'account',id:'alice',role:'student'})).status,403);
assert.deepEqual(await (await call('alice','study-calendar?exam=TUS',a)).json(),{revision:2,calendar});

