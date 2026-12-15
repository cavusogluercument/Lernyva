import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const channels=new Set(),calls=[];
class Channel{constructor(name){this.name=name;channels.add(this);}postMessage(data){for(const c of channels)if(c!==this&&c.name===this.name)c.onmessage?.({data});}close(){channels.delete(this);}}
const ctx=vm.createContext({BroadcastChannel:Channel,navigator:{locks:{request:async(name,options,action)=>{calls.push([name,options.mode]);return action();}}},fetch:async()=>({ok:true,json:async()=>({scope:'a'.repeat(64)})})});
vm.runInContext(fs.readFileSync('web/multi-exam-outbox.js','utf8'),ctx);
const O=ctx.BILVIONOUTBOX34,a='a'.repeat(64),b='b'.repeat(64);
assert.equal(await O.verifiedScope(),a);
let exam=0,review=0,other=0;
const stops=[O.subscribe(a,'exam',()=>exam++),O.subscribe(a,'review',()=>review++),O.subscribe(b,'exam',()=>other++)];
O.notify(a,'exam');assert.deepEqual([exam,review,other],[1,0,0]);
O.notify(a,'review');assert.deepEqual([exam,review,other],[1,1,0]);
O.notify(b,'exam');assert.deepEqual([exam,review,other],[1,1,1]);
stops.forEach(stop=>stop());O.notify(a,'exam');assert.equal(exam,1);assert.equal(channels.size,0);
assert.equal(await O.exclusive(a,'exam',()=>42),42);assert.deepEqual(calls,[['bilvion-outbox:'+a+':exam','exclusive']]);
await assert.rejects(O.exclusive(a,'bad',()=>42));
ctx.navigator={};assert.equal(await O.exclusive(a,'review',()=>7),7);
ctx.fetch=async()=>({ok:true,json:async()=>({scope:'bad'})});await assert.rejects(O.verifiedScope());
console.log('PASS outbox scope, notification filtering, unsubscribe and lock delegation');


/* Account verification must fail closed, including network failures. */
for (const response of [
  {ok:false,json:async()=>({scope:a})},
  {ok:true,json:async()=>({scope:'A'.repeat(64)})},
  {ok:true,json:async()=>({scope:null})},
  {ok:true,json:async()=>{throw Error('Malformed JSON');}}
]){
  ctx.fetch=async()=>response;
  await assert.rejects(O.verifiedScope());
}
ctx.fetch=async()=>{throw Error('Offline');};
await assert.rejects(O.verifiedScope());
let study=0;
const stopStudy=O.subscribe(a,'study',()=>study++);
O.notify(b,'study');O.notify(a,'exam');assert.equal(study,0);
O.notify(a,'study');assert.equal(study,1);
stopStudy();assert.equal(channels.size,0);
assert.throws(()=>O.put(a,'study',{id:'../invalid'}));
assert.throws(()=>O.put(a,'study',null));
await assert.rejects(O.list('', 'study'));
await assert.rejects(O.list(a, 'invalid'));
await assert.rejects(O.list(a, 'study'), /IndexedDB unavailable/);
console.log('PASS fail-closed account verification, study isolation and unavailable storage');


const delays=[];let tries=0;
const transient=Object.assign(Error('Temporary failure'),{retryable:true});
assert.equal(await O.retry(async()=>{if(++tries<4)throw transient;return 42;},{sleep:async ms=>delays.push(ms)}),42);
assert.deepEqual(delays,[500,1000,2000]);
tries=0;
await assert.rejects(O.retry(async()=>{tries++;throw Error('Permanent failure');},{sleep:async()=>{throw Error('Unexpected sleep');}}),/Permanent failure/);
assert.equal(tries,1);
tries=0;delays.length=0;
await assert.rejects(O.retry(async()=>{tries++;throw transient;},{attempts:3,baseDelay:500,maxDelay:600,sleep:async ms=>delays.push(ms)}),/Temporary failure/);
assert.equal(tries,3);assert.deepEqual(delays,[500,600]);
await assert.rejects(O.retry(()=>42,{attempts:0}),/Invalid retry options/);
await assert.rejects(O.retry(()=>42,{signal:{aborted:true}}),/Retry cancelled/);
let cancelled=false;
await assert.rejects(O.retry(async()=>{throw transient;},{signal:{get aborted(){return cancelled;}},sleep:async()=>{cancelled=true;}}),/Retry cancelled/);
console.log('PASS bounded retry, permanent errors, delay cap and cancellation');
