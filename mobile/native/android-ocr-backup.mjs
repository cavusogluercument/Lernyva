// A portable OCR backup maps text to PDF bytes (SHA-256), never to a guessed title.
import {dbAll,dbInsertMissing} from './android-workspace-core.mjs';
export const OCR_BACKUP_LIMITS=Object.freeze({file:16*1024*1024,docs:64,records:2000,text:100000,pdf:64*1024*1024,totalPdf:256*1024*1024});
const format='bilvion-ocr-17-v1';
const hashPattern=/^[a-f0-9]{64}$/;
const isPdf=r=>r?.file instanceof Blob&&(r.file.type==='application/pdf'||/\.pdf$/i.test(r.filename||r.file.name||''))&&r.file.size>0&&r.file.size<=OCR_BACKUP_LIMITS.pdf;
const validId=id=>typeof id==='string'&&!!id&&id.length<=450;
const validPage=p=>Number.isInteger(p)&&p>=1&&p<=10000;
const validText=t=>typeof t==='string'&&t.trim().length>=1&&t.length<=OCR_BACKUP_LIMITS.text;
export function validateOcrBackup(raw){
 if(!raw||raw.format!==format||!Array.isArray(raw.documents)||!raw.documents.length||raw.documents.length>OCR_BACKUP_LIMITS.docs)return null;
 const docIds=new Set();let count=0,chars=0;
 for(const d of raw.documents){
  if(!d||!validId(d.resourceId)||docIds.has(d.resourceId)||typeof d.sha256!=='string'||!hashPattern.test(d.sha256)||!Number.isInteger(d.size)||d.size<1||d.size>OCR_BACKUP_LIMITS.pdf||!Array.isArray(d.pages)||!d.pages.length)return null;
  docIds.add(d.resourceId);const pages=new Set();
  for(const p of d.pages){if(!p||!validPage(p.page)||pages.has(p.page)||!validText(p.text)||!Number.isFinite(p.updated)||p.updated<0)return null;pages.add(p.page);count++;chars+=p.text.length;if(count>OCR_BACKUP_LIMITS.records||chars>OCR_BACKUP_LIMITS.file)return null;}
 }return raw;
}
async function pdfHash(file){
 if(!globalThis.crypto?.subtle)throw Error('SHA-256 unavailable');
 const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
 return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
}
function requireHashBudget(resources){
 if(resources.length>OCR_BACKUP_LIMITS.docs||resources.reduce((sum,r)=>sum+r.file.size,0)>OCR_BACKUP_LIMITS.totalPdf)throw Error('PDF hash budget exceeded');
}
export async function exportOcrBackup(resources,selectedId='',progress=()=>{}){
 const all=await dbAll('ocr'),selected=all.filter(r=>!selectedId||r.resourceId===selectedId),groups=new Map();
 for(const p of selected){if(!validId(p.resourceId)||!validPage(p.page)||!validText(p.text)||!Number.isFinite(p.updated)||p.updated<0)continue;if(!groups.has(p.resourceId))groups.set(p.resourceId,[]);groups.get(p.resourceId).push({page:p.page,text:p.text,updated:p.updated});}
 const pdfs=resources.filter(r=>isPdf(r)&&groups.has(String(r.id)));requireHashBudget(pdfs);
 const documents=[];let done=0;
 for(const r of pdfs){const list=groups.get(String(r.id));documents.push({resourceId:String(r.id),sha256:await pdfHash(r.file),size:r.file.size,pages:list.sort((a,b)=>a.page-b.page)});done+=list.length;progress(documents.length,pdfs.length);}
 const bundle={format,created:Date.now(),documents};
 if(!documents.length)return {blob:null,count:0,skipped:selected.length};
 if(!validateOcrBackup(bundle))throw Error('OCR backup limits exceeded');
 const blob=new Blob([JSON.stringify(bundle)],{type:'application/json'});if(blob.size>OCR_BACKUP_LIMITS.file)throw Error('OCR backup size exceeded');
 return {blob,count:done,skipped:selected.length-done};
}
async function pageCount(resource){
 // Same packaged pdf.js renderer as the real reader; check page bounds without opening its UI.
 const lib=await import('/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/pdf-worker-compat.mjs';
 const task=lib.getDocument({data:await resource.file.arrayBuffer(),isEvalSupported:false});
 try{const doc=await task.promise;return doc.numPages;}finally{await task.destroy().catch(()=>{});}
}
export async function prepareOcrImport(raw,resources,progress=()=>{}){
 const bundle=validateOcrBackup(raw);if(!bundle)throw Error('Invalid OCR backup');
 const sizes=new Set(bundle.documents.map(d=>d.size)),candidates=resources.filter(r=>isPdf(r)&&sizes.has(r.file.size));requireHashBudget(candidates);
 const byHash=new Map();let done=0;
 for(const r of candidates){const hash=await pdfHash(r.file);if(!byHash.has(hash))byHash.set(hash,[]);byHash.get(hash).push(r);progress(++done,candidates.length);}
 const prepared=new Map(),conflicts=new Set(),counts=new Map(),signatures=new Map();let total=0,unmatched=0,invalid=0,duplicate=0;
 for(const d of bundle.documents){
  total+=d.pages.length;const matches=byHash.get(d.sha256)||[],exact=matches.find(r=>String(r.id)===d.resourceId),target=exact||(matches.length===1?matches[0]:null);
  if(!target){unmatched+=d.pages.length;continue;}
  const id=String(target.id);signatures.set(id,{sha256:d.sha256,size:d.size});
  if(!counts.has(id)){try{counts.set(id,await pageCount(target));}catch{counts.set(id,0);}}
  const n=counts.get(id);
  for(const p of d.pages){
   if(!Number.isInteger(n)||p.page>n){invalid++;continue;}
   const key='ocr:'+encodeURIComponent(id)+':'+p.page;
   const value={id:key,resourceId:id,title:String(target.title||'PDF').slice(0,160),topic:String(target.topic||'').slice(0,120),page:p.page,text:p.text,updated:p.updated};
   if(conflicts.has(key)){duplicate++;continue;}
   if(prepared.has(key)){if(prepared.get(key).text===p.text){duplicate++;continue;}prepared.delete(key);conflicts.add(key);duplicate+=2;continue;}
   prepared.set(key,value);
  }
 }
 return {items:[...prepared.values()],signatures,total,unmatched,invalid,duplicate};
}
export async function applyOcrImport(prepared,currentResources,progress=()=>{}){
 if(!prepared||!Array.isArray(prepared.items)||prepared.items.length>OCR_BACKUP_LIMITS.records||!(prepared.signatures instanceof Map)||!Array.isArray(currentResources))throw Error('Invalid restore plan');
 // Recheck the bytes after user confirmation: the library may have changed
 // while the first hash/parse was running. Do not restore orphaned records.
 const ids=new Set(prepared.items.map(p=>p.resourceId)),resources=currentResources.filter(r=>ids.has(String(r.id))&&isPdf(r));requireHashBudget(resources);
 const valid=new Set();let done=0;
 for(const r of resources){const id=String(r.id),signature=prepared.signatures.get(id);if(signature&&signature.size===r.file.size&&await pdfHash(r.file)===signature.sha256)valid.add(id);progress(++done,resources.length);}
 const items=prepared.items.filter(p=>valid.has(p.resourceId)),result=await dbInsertMissing('ocr',items);
 return {...result,skipped:result.skipped+prepared.items.length-items.length};
}
