(function(root){
'use strict';
function createNotes(repository){
 if(!repository||typeof repository.read!=='function'||typeof repository.write!=='function')throw Error('Storage unavailable');
 function validate(note){
 if(!note||typeof note.title!=='string'||!note.title.trim()||note.title.length>200||typeof note.body!=='string'||note.body.length>100000)throw Error('Invalid note');
 return {title:note.title.trim(),body:note.body};
 }
 return Object.freeze({
 async list(after=''){return repository.listKeys('notes',after);},
 async read(id){const r=await repository.read('notes',id);return r?{note:validate(r.value),revision:r.revision}:null;},
 async save(id,note,revision=0){return repository.write('notes',id,validate(note),revision);}
 });
}
root.BILVIONOfflineNotes=Object.freeze({createNotes});
})(globalThis);
