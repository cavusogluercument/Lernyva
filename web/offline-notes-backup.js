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
async function digest(raw){
 if(typeof raw!=='string'||raw.length>10000000)throw Error('Invalid backup size');
 const bytes=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
async function seal(raw){
 preview(raw);
 return JSON.stringify({format:'bilvion-notes-checksum-v1',algorithm:'SHA-256',payload:raw,sha256:await digest(raw)});
}
async function open(raw){
 if(typeof raw!=='string'||raw.length>20001000)throw Error('Invalid envelope size');
 const e=JSON.parse(raw);
 if(e?.format===FORMAT)return {verified:false,entries:preview(raw)};
 if(e?.format!=='bilvion-notes-checksum-v1'||e.algorithm!=='SHA-256'||typeof e.sha256!=='string'||!/^[a-f0-9]{64}$/.test(e.sha256)||await digest(e.payload)!==e.sha256)throw Error('Backup integrity check failed');
 return {verified:true,entries:preview(e.payload)};
}
function toText(raw){
 return preview(raw).map(({note})=>[
 note.title,'Kategori: '+(note.category||''),'Etiketler: '+(Array.isArray(note.tags)?note.tags.join(', '):''),note.deletedAt?'Durum: Çöp kutusu':'Durum: Aktif','',note.body
 ].join('\n')).join('\n\n----------------\n\n');
}
root.BILVIONNotesBackup=Object.freeze({exportNotes,preview,restoreNew,seal,open,toText});
})(globalThis);
