import {test} from 'node:test';
import assert from 'node:assert/strict';
import {route} from '../worker/backend.mjs';
const assets={'/index.html':{type:'text/html',body:'<!doctype html><title>Test</title>'}};
test('static GET and HEAD retain security and PWA headers',async()=>{
 for(const method of ['GET','HEAD']){
  const r=await route(new Request('https://example.test/',{method}),{},assets,'A');
  assert.equal(r.status,200);
  assert.equal(r.headers.get('X-Frame-Options'),'DENY');
  assert.match(r.headers.get('Content-Security-Policy'),/frame-ancestors 'none'/);
  assert.match(r.headers.get('Content-Security-Policy'),/base-uri 'self'/);
  assert.match(r.headers.get('Content-Security-Policy'),/object-src 'none'/);
  assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
  assert.equal(r.headers.get('X-Bilvion-Asset'),'32');
  assert.equal(r.headers.get('Cache-Control'),'private, no-cache');
  assert.equal(await r.text(),method==='HEAD'?'':assets['/index.html'].body);
 }
});
test('unauthenticated API errors are private and not cached',async()=>{
 const r=await route(new Request('https://example.test/api/exam-history'),{},assets,null);
 assert.equal(r.status,401);assert.equal(r.headers.get('Cache-Control'),'private, no-store');assert.equal(r.headers.get('X-Content-Type-Options'),'nosniff');
});
