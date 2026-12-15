(function(root){
'use strict';
const DB='bilvion-flashcards-v1',STORE='cards';
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);let blocked=false;r.onupgradeneeded=()=>{const s=r.result.createObjectStore(STORE,{keyPath:['scope','id']});s.createIndex('scope','scope');};r.onerror=()=>reject(r.error);r.onblocked=()=>{blocked=true;reject(Error('Database blocked'));};r.onsuccess=()=>{const db=r.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};});}
async function verify(scope){if(!/^[a-f0-9]{64}$/.test(scope)||await root.BILVIONOUTBOX34?.verifiedScope()!==scope)throw Error('Account verification required');}
async function tx(scope,mode,action){await verify(scope);const db=await open();try{await verify(scope);return await new Promise((resolve,reject)=>{const t=db.transaction(STORE,mode);let r; t.oncomplete=()=>resolve(r?.result);t.onabort=()=>reject(t.error||Error('Transaction aborted'));t.onerror=()=>reject(t.error||Error('Transaction failed'));try{r=action(t.objectStore(STORE));}catch(e){t.abort();reject(e);}});}finally{db.close();}}
function idCheck(id){if(typeof id!=='string'||!/^[a-zA-Z0-9-]{1,64}$/.test(id))throw Error('Invalid card ID');}
async function put(scope,card){idCheck(card.id);root.BILVIONFLASHCARDS.create(card,card.createdAt);if(!Number.isSafeInteger(card.dueAt)||card.dueAt<0||!Number.isSafeInteger(card.reviewCount)||card.reviewCount<0)throw Error('Invalid card state');return tx(scope,'readwrite',s=>s.put({...card,scope}));}
async function list(scope,{exam,query=''}={}){const rows=await tx(scope,'readonly',s=>s.index('scope').getAll(scope));const q=String(query).toLocaleLowerCase('tr');return rows.filter(c=>(!exam||c.exam===exam)&&[c.topic,c.front,c.back].some(v=>String(v).toLocaleLowerCase('tr').includes(q))).map(({scope,...c})=>c);}
async function remove(scope,id){idCheck(id);return tx(scope,'readwrite',s=>s.delete([scope,id]));}
async function add(scope,card){idCheck(card.id);root.BILVIONFLASHCARDS.create(card,card.createdAt);try{await tx(scope,'readwrite',s=>s.add({...card,scope}));return true;}catch(e){if(e?.name==='ConstraintError')return false;throw e;}}
root.BILVIONFLASHCARDSTORE={put,list,remove,add};
})(globalThis);
