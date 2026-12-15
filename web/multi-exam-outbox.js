(function(root){'use strict';
function connect(factory=globalThis.indexedDB){return new Promise((resolve,reject)=>{if(!factory)return reject(Error('IndexedDB unavailable'));const req=factory.open('bilvion-exam-outbox-v1',1);req.onupgradeneeded=()=>{req.result.createObjectStore('outbox',{keyPath:['scope','kind','id']});};let blocked=false;req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};req.onerror=()=>reject(req.error||Error('Database open failed'));req.onblocked=()=>{blocked=true;reject(Error('Database blocked'));};});}
function scopeCheck(scope,kind){if(typeof scope!=='string'||!scope||scope.length>256||!['exam','review','study'].includes(kind))throw Error('Invalid scope');}
async function transaction(scope,kind,mode,action){scopeCheck(scope,kind);const db=await connect();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('outbox',mode),store=tx.objectStore('outbox');let result;tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Transaction failed'));try{action(store,v=>{result=v;});}catch(e){tx.abort();reject(e);}});}finally{db.close();}}
function put(scope,kind,record){if(!record||typeof record.id!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(record.id))throw Error('Invalid id');return transaction(scope,kind,'readwrite',store=>store.put({scope,kind,id:record.id,record}));}
function list(scope,kind){return transaction(scope,kind,'readonly',(store,done)=>{const req=store.getAll(IDBKeyRange.bound([scope,kind,''],[scope,kind,'\uffff']));req.onsuccess=()=>done(req.result.map(x=>x.record));});}
function remove(scope,kind,id){return transaction(scope,kind,'readwrite',store=>store.delete([scope,kind,id]));}
async function verifiedScope(){const response=await fetch('/api/exam-scope',{credentials:'same-origin',cache:'no-store'});if(!response.ok)throw Error('Account verification required');const data=await response.json();if(typeof data?.scope!=='string'||!/^[a-f0-9]{64}$/.test(data.scope))throw Error('Invalid scope');return data.scope;}
async function exclusive(scope,kind,action){scopeCheck(scope,kind);if(typeof action!=='function')throw Error('Invalid action');const locks=globalThis.navigator?.locks;if(!locks?.request)return action();return locks.request('bilvion-outbox:'+scope+':'+kind,{mode:'exclusive'},action);}
function subscribe(scope,kind,onChange){scopeCheck(scope,kind);if(typeof onChange!=='function')throw Error('Invalid listener');if(typeof globalThis.BroadcastChannel!=='function')return ()=>{};const channel=new BroadcastChannel('bilvion-outbox-v1');channel.onmessage=event=>{const m=event.data;if(m?.scope===scope&&m.kind===kind&&m.type==='synced')onChange();};return ()=>channel.close();}
function notify(scope,kind){scopeCheck(scope,kind);if(typeof globalThis.BroadcastChannel!=='function')return;const channel=new BroadcastChannel('bilvion-outbox-v1');try{channel.postMessage({scope,kind,type:'synced'});}finally{channel.close();}}

// Retry only explicitly transient failures; callers must use idempotent operations.
async function retry(action,{attempts=4,baseDelay=500,maxDelay=8000,signal,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms)),isTransient=e=>e?.retryable===true}={}){
if(typeof action!=='function'||!Number.isInteger(attempts)||attempts<1||attempts>8||!Number.isFinite(baseDelay)||baseDelay<0||!Number.isFinite(maxDelay)||maxDelay<baseDelay||maxDelay>60000)throw Error('Invalid retry options');
for(let i=0;i<attempts;i++){
if(signal?.aborted)throw signal.reason||Error('Retry cancelled');
try{return await action(i+1);}catch(e){
if(signal?.aborted||i===attempts-1||!isTransient(e))throw e;
await sleep(Math.min(maxDelay,baseDelay*2**i));
}}
}
root.BILVIONOUTBOX34=Object.freeze({put,list,remove,verifiedScope,exclusive,subscribe,notify,retry});
})(globalThis);