(function(root){
'use strict';
const FORMAT='bilvion-notes-v1';
async function exportNotes(notes){
 const records=[],seen=new Set();let after='';
 do{
 const p=await notes.list(after);
 for(const id of p.keys){
 if(seen.has(id)||seen.size>=1000)throw Error('Backup record limit or duplicate');
 seen.add(id);const r=await notes.read(id);if(!r)throw Error('Record changed during backup');
 records.push({id,note:r.note,sourceRevision:r.revision});
 }
 if(!p.more)break;
 if(!p.next||p.next===after)throw Error('Invalid pagination');
 after=p.next;
 }while(true);
 const raw=JSON.stringify({format:FORMAT,records});
 if(raw.length>10000000)throw Error('Backup too large');
 return raw;
}
function preview(raw){
 if(typeof raw!=='string'||raw.length>10000000)throw Error('Invalid backup size');
 const b=JSON.parse(raw);
 if(b?.format!==FORMAT||!Array.isArray(b.records)||b.records.length>1000)throw Error('Invalid backup format');
 const ids=new Set();
 return b.records.map(r=>{
 if(typeof r?.id!=='string'||!r.id.length||r.id.length>200||r.id.includes('\0')||ids.has(r.id)||!Number.isSafeInteger(r.sourceRevision)||r.sourceRevision<1||!r.note||typeof r.note.title!=='string'||typeof r.note.body!=='string')throw Error('Invalid backup record');
 ids.add(r.id);return {id:r.id,note:r.note,sourceRevision:r.sourceRevision};
 });
}
async function restoreNew(notes,entry){
 if(await notes.read(entry.id))return {status:'conflict'};
 const r=await notes.save(entry.id,entry.note,0);
 return {status:r.ok?'imported':'conflict'};
}
root.BILVIONNotesBackup=Object.freeze({exportNotes,preview,restoreNew});
})(globalThis);
