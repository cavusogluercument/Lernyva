(function(root){
'use strict';
function createRepository(transport){
 if(!transport||typeof transport.read!=='function'||typeof transport.write!=='function')throw Error('Storage unavailable');
 function identity(namespace,key){
 if(typeof namespace!=='string'||!/^[a-z][a-z0-9_-]{0,63}$/.test(namespace)||typeof key!=='string'||!key.length||key.length>200||key.includes('\0'))throw Error('Invalid identity');
 return {namespace,key};
 }
 return Object.freeze({
 async listKeys(namespace,after=''){
 identity(namespace,after||'_');
 if(typeof transport.listKeys!=='function')throw Error('Listing unavailable');
 const r=await transport.listKeys({namespace,after});
 if(!Array.isArray(r?.keys)||r.keys.length>100||typeof r.more!=='boolean'||(r.more&&!r.keys.length)||new Set(r.keys).size!==r.keys.length)throw Error('Invalid listing response');
 for(const key of r.keys)identity(namespace,key);
 return {keys:r.keys.slice(),more:r.more,next:r.more?r.keys[r.keys.length-1]:null};
 },
 async read(namespace,key){
 const r=await transport.read(identity(namespace,key));
 if(r?.found===false)return null;
 if(r?.found!==true||!Number.isSafeInteger(r.revision)||r.revision<1||typeof r.payload!=='string')throw Error('Invalid storage response');
 return {value:JSON.parse(r.payload),revision:r.revision};
 },
 async write(namespace,key,value,expectedRevision=0){
 const id=identity(namespace,key);
 if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0||expectedRevision>=Number.MAX_SAFE_INTEGER)throw Error('Invalid revision');
 const payload=JSON.stringify(value);
 if(typeof payload!=='string'||new TextEncoder().encode(payload).length>1000000)throw Error('Invalid payload');
 const r=await transport.write({...id,payload,expectedRevision});
 if(r?.ok===false&&r.revision===0)return {ok:false,conflict:true};
 if(r?.ok!==true||r.revision!==expectedRevision+1)throw Error('Invalid storage response');
 return {ok:true,revision:r.revision};
 }});
}
function androidRepository(){
 const c=root.Capacitor;
 if(c?.getPlatform?.()!=='android'||!c.isPluginAvailable?.('LocalStudy'))throw Error('Native storage unavailable');
 return createRepository(c.Plugins.LocalStudy);
}
root.BILVIONLocalRepository=Object.freeze({createRepository,androidRepository});
})(globalThis);
