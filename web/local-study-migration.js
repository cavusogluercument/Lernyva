(function(root){
'use strict';
// Explicitly selected local records only. Never enumerate account storage or delete source data.
async function migrateRecord(repository,storage,{sourceKey,namespace,key,validate}){
 if(typeof sourceKey!=='string'||!sourceKey||typeof validate!=='function')throw Error('Invalid migration mapping');
 const raw=storage.getItem(sourceKey);
 if(raw===null)return {status:'missing'};
 const value=JSON.parse(raw);
 if(validate(value)!==true)throw Error('Invalid source record');
 const existing=await repository.read(namespace,key);
 if(existing)return {status:JSON.stringify(existing.value)===JSON.stringify(value)?'already-imported':'conflict'};
 const result=await repository.write(namespace,key,value,0);
 if(!result.ok)return {status:'conflict'};
 const verified=await repository.read(namespace,key);
 if(!verified||verified.revision!==result.revision||JSON.stringify(verified.value)!==JSON.stringify(value))throw Error('Migration verification failed');
 return {status:'imported',revision:verified.revision};
}
root.BILVIONLocalMigration=Object.freeze({migrateRecord});
})(globalThis);
