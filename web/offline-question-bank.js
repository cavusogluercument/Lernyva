(function(root){
'use strict';
function createBank(repository,validator=root.BILVIONBANK34){
 if(!repository||!validator)throw Error('Bank unavailable');
 const ns='question-bank',key='personal-v1';
 async function read(){
 const r=await repository.read(ns,key);
 if(!r)return {rows:[],revision:0};
 if(r.value?.version!==1||!Array.isArray(r.value.rows)||r.value.rows.length>500)throw Error('Invalid stored bank');
 return {rows:validator.merge(r.value.rows,[]).rows,revision:r.revision};
 }
 async function commit(rows,revision){
 if(rows.length>500)throw Error('Local bank limit');
 return repository.write(ns,key,{version:1,rows},revision);
 }
 return Object.freeze({
 read,
 async save(question,revision){
 const current=await read();if(current.revision!==revision)return {ok:false,conflict:true};
 const q=validator.validate(question);
 if(q.id.length>200||q.exam.length>120||q.topic.length>200)throw Error('Invalid question identity');
 return commit(validator.upsert(current.rows,q),revision);
 },
 async previewImport(raw){const current=await read();const result=validator.parseJSON(raw,current.rows);if(result.rows.length>500)throw Error('Local bank limit');return {...result,revision:current.revision};},
 async importJSON(raw,revision){const p=await this.previewImport(raw);if(p.revision!==revision)return {ok:false,conflict:true};if(p.rejected.length)throw Error('Resolve rejected questions before import');return commit(p.rows,revision);},
 async filter(criteria){return validator.filter((await read()).rows,criteria);}
 });
}
root.BILVIONOfflineBank=Object.freeze({createBank});
})(globalThis);
