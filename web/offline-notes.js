(function(root){
'use strict';
function createNotes(repository){
 if(!repository||typeof repository.read!=='function'||typeof repository.write!=='function')throw Error('Storage unavailable');
 function validate(note){
 if(!note||typeof note.title!=='string'||!note.title.trim()||note.title.length>200||typeof note.body!=='string'||note.body.length>100000)throw Error('Invalid note');
 const category=note.category??'',tags=note.tags??[],favorite=note.favorite??false;
 if(typeof category!=='string'||category.length>80||!Array.isArray(tags)||tags.length>20||tags.some(t=>typeof t!=='string'||!t.trim()||t.length>50)||typeof favorite!=='boolean')throw Error('Invalid note metadata');
 const deletedAt=note.deletedAt??null;
 if(deletedAt!==null&&(!Number.isSafeInteger(deletedAt)||deletedAt<=0))throw Error('Invalid deletion timestamp');
 return {deletedAt,title:note.title.trim(),body:note.body,category:category.trim(),tags:[...new Set(tags.map(t=>t.trim()))],favorite};
 }
 return Object.freeze({
 async list(after=''){return repository.listKeys('notes',after);},
 async read(id){const r=await repository.read('notes',id);return r?{note:validate(r.value),revision:r.revision}:null;},
 async save(id,note,revision=0){return repository.write('notes',id,validate(note),revision);},
 async setTrashed(id,revision,trashed){
 if(!Number.isSafeInteger(revision)||revision<1||typeof trashed!=='boolean')throw Error('Invalid trash request');
 const r=await repository.read('notes',id);
 if(!r||r.revision!==revision)return {ok:false,conflict:true};
 const note=validate(r.value);
 if((note.deletedAt!==null)===trashed)return {ok:true,revision};
 return repository.write('notes',id,{...note,deletedAt:trashed?Date.now():null},revision);
 }
 });
}
root.BILVIONOfflineNotes=Object.freeze({createNotes});
})(globalThis);
