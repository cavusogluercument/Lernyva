import {test} from 'node:test';import assert from 'node:assert/strict';import {route} from '../worker/backend.mjs';
const url='https://example.test/api/exam-history',headers={Origin:'https://example.test','Content-Type':'application/json'};
const DB={prepare(){throw Error('Invalid request must not access database')}};
const send=(body,extra={})=>route(new Request(url,{method:'POST',headers,body,...extra}),{DB},{},'A');
test('reject invalid JSON shapes before database access',async()=>{for(const body of ['null','[]','42','"text"','{'])assert.equal((await send(body)).status,400);});
test('reject oversized body without declared length',async()=>{assert.equal((await send('x'.repeat(120001))).status,413);});
test('reject oversized streaming body',async()=>{const body=new ReadableStream({start(c){c.enqueue(new Uint8Array(60000));c.enqueue(new Uint8Array(60001));c.close()}});assert.equal((await send(body,{duplex:'half'})).status,413);});
