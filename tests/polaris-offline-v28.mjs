import assert from 'node:assert/strict';
import vm from 'node:vm';import fs from 'node:fs';
const source=fs.readFileSync('web/sw.js','utf8'),handlers={},store=new Map();
const version=source.match(/X-Bilvion-Asset'\)===\s*'([^']+)'/)[1],asset=(version,body='app')=>new Response(body,{headers:{'X-Bilvion-Asset':version}});
const cache={put:async(k,r)=>store.set(k,r.clone()),match:async(k)=>store.get(k)?.clone()};
let network=()=>asset(version);let claimed=false,skipped=false;
const self={addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}};
const ctx=vm.createContext({self,caches:{open:async()=>cache,keys:async()=>[],delete:async()=>{}},fetch:async(...a)=>network(...a),URL,Response,location:{origin:'https://test.example'},Error,Promise});
vm.runInContext(source,ctx);const run=async(key,event={})=>{let result;handlers[key]({...event,waitUntil:p=>result=p,respondWith:p=>result=p});return result};
await run('install');assert.ok(skipped);await run('activate');assert.ok(claimed);
const paths=vm.runInContext('FILES',ctx),health=fs.readFileSync('web/v7.js','utf8').match(/async function offlineCheck7\(\).*?for\(let p of (\[[^\]]+\])/s)[1];assert.deepEqual([...paths].sort(),[...vm.runInNewContext(health)].sort());assert.equal(store.size,paths.length);
const request=(path='/')=>({url:'https://test.example'+path,method:'GET'});
network=()=>{throw Error('offline')};
assert.equal(await (await run('fetch',{request:request('/app.js')})).text(),'app');
network=()=>new Response('service error',{status:503});assert.equal((await run('fetch',{request:request('/')})).status,200);
for(const status of [401,403]){network=()=>new Response('denied',{status});assert.equal((await run('fetch',{request:request('/')})).status,status)}
network=()=>asset('999','new generation');assert.equal(await(await run('fetch',{request:request('/')})).text(),'new generation');assert.equal((await cache.match('/')).headers.get('X-Bilvion-Asset'),version);
network=()=>{throw Error('offline')};assert.equal((await run('fetch',{request:request('/device-ai-worker.mjs')})).status,503);assert.equal(await run('fetch',{request:request('/api/backup')}),undefined);
console.log('PASS Polaris: verified offline manifest/health parity, network-offline and 5xx fallback, auth preserved, no wrong-version writes, lazy assets and API excluded');
