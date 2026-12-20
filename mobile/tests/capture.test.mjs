import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createContext,runInContext} from 'node:vm';

test('emulator theme cleanup can be evaluated repeatedly in the same WebView context',async()=>{
 const script=await readFile(new URL('../scripts/capture-emulator.mjs',import.meta.url),'utf8');
 const line=script.split('\n').find(x=>x.includes('await evaluate("')&&x.includes('androidAiMode')&&x.includes("m.value='source'"));
 assert.ok(line,'theme reset found');
 const raw=line.match(/await evaluate\(("(?:[^"\\]|\\.)*")\)/);
 assert.ok(raw);
 const expr=JSON.parse(raw[1]);
 const mode={value:'question',dispatchEvent(){}},engine={value:'device',dispatchEvent(){}},details=[{open:true}];
 const ctx=createContext({document:{querySelectorAll:()=>details,getElementById:id=>id==='androidAiMode'?mode:engine},Event:class{}});
 for(let pass=0;pass<2;pass++){
  mode.value='plan';engine.value='device';details[0].open=true;
  assert.equal(runInContext(expr,ctx),true);
  assert.equal(mode.value,'source');assert.equal(engine.value,'local');assert.equal(details[0].open,false);
 }
 const checkpoint=script.indexOf('await checkpoint();',script.indexOf("for(const theme of"));
 assert.ok(checkpoint>0&&checkpoint<script.indexOf(line.trim()),'checkpoint before cleanup');
});

test('read-only screenshot retries transient daemon errors and invalid PNG, then fails boundedly',async()=>{
 const script=await readFile(new URL('../scripts/capture-emulator.mjs',import.meta.url),'utf8');
 const a=script.indexOf('async function retryPng('),b=script.indexOf('const capturePng=',a);
 const ctx=createContext({Buffer});runInContext(script.slice(a,b),ctx);
 const png=Buffer.from([137,80,78,71,13,10,26,10,99]);let calls=0,wait=[],reported=[];
 const take=()=>{calls++;if(calls===1)throw Error('ADB daemon timeout 10060');if(calls===2)return Buffer.from('invalid');return png};
 assert.equal(await ctx.retryPng(take,async ms=>wait.push(ms),(n,e)=>reported.push([n,e])),png);
 assert.equal(calls,3);assert.deepEqual(wait,[650,1600]);assert.equal(reported.length,2);
 calls=0;await assert.rejects(ctx.retryPng(()=>{calls++;throw Error('offline')},async()=>{},()=>{}),/offline/);assert.equal(calls,3);
});
