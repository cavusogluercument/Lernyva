import {test} from 'node:test';import assert from 'node:assert/strict';import {route} from '../worker/backend.mjs';
const send=(limiter,uid='A',path='ai/viva/check')=>route(new Request('https://example.test/api/'+path,{method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},body:'{}'}),{AI_RATE_LIMITER:limiter},{},uid);
test('all AI routes reject denied requests before downstream work',async()=>{for(const path of ['ai/viva','ai/viva/check','ai/viva/transcribe','ai/booklet']){let key;const r=await send({limit:async x=>{key=x.key;return {success:false}}},'B',path);assert.equal(r.status,429);assert.equal(key,'B');}});
test('limiter failure is closed',async()=>{assert.equal((await send({limit:async()=>{throw Error('unavailable')}})).status,503);});
test('allowed request continues to normal validation',async()=>{assert.equal((await send({limit:async()=>({success:true})})).status,400);});
test('unauthenticated request does not consume quota',async()=>{assert.equal((await send({limit:async()=>{throw Error('unexpected')}},null)).status,401);});
