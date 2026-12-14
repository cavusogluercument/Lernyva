'use strict';
const BILVIONBatch=(()=>{
 const limits=Object.freeze({files:150,fileBytes:25*1024*1024,totalBytes:250*1024*1024,resources:500});
 const validHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
 const fileTitle=name=>String(name||'Ders kaynağı').replace(/\.(pdf|txt)$/i,'').trim().slice(0,120)||'Ders kaynağı';
 const bytes=n=>n<1024?String(n)+' B':n<1024*1024?(n/1024).toFixed(1)+' KB':(n/1024/1024).toFixed(1)+' MB';
 const signature=records=>JSON.stringify(records.map(r=>[r.id,r.created||0,r.file?.size||0,validHash(r.fileHash)?r.fileHash:'']).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))));
 async function digest(file){if(!globalThis.crypto?.subtle?.digest)throw Error('Tarayıcı güvenli dosya özeti hesaplamayı desteklemiyor.');const raw=await file.arrayBuffer(),result=await crypto.subtle.digest('SHA-256',raw);return Array.from(new Uint8Array(result),b=>b.toString(16).padStart(2,'0')).join('')}
 async function plan(files,existing,opts={}){const hash=opts.digest||digest,cancel=opts.cancel||(()=>false),progress=opts.progress||(()=>{}),seen=new Set(existing.map(r=>r.fileHash).filter(validHash)),unhashed=new Map(),checkedExisting=new Map(),rows=[];let total=0,accepted=0;
 for(const r of existing)if(r.file&&!validHash(r.fileHash)&&Number.isFinite(r.file.size)){if(!unhashed.has(r.file.size))unhashed.set(r.file.size,[]);unhashed.get(r.file.size).push(r)}
 const cap=Math.max(0,limits.resources-existing.length);
 for(let i=0;i<files.length;i++){if(cancel())return {cancelled:true,rows,accepted,total,signature:signature(existing)};let file=files[i],name=String(file?.name||'Dosya').slice(0,200),size=Number(file?.size)||0,row={index:i,file,name,size,title:fileTitle(name),status:'skip',reason:'',hash:''};rows.push(row);progress(i+1,files.length,name);
  if(i>=limits.files){row.reason='Bir seferde 150 dosya sınırı.';continue}
  if(!/\.(pdf|txt)$/i.test(name)||size<1||size>limits.fileBytes||typeof file.arrayBuffer!=='function'){row.reason='Yalnızca 0–25 MB arasında PDF veya TXT.';continue}
  if(accepted>=cap){row.reason='Kütüphane kaynak kapasitesi dolu.';continue}
  if(total+size>limits.totalBytes){row.reason='Bu aktarımda 250 MB toplam sınırı.';continue}
  try{let value=await hash(file);if(cancel())return {cancelled:true,rows,accepted,total,signature:signature(existing)};if(!validHash(value))throw Error('Dosya özeti doğrulanamadı.');
   // Compare exact content, not only filenames. Legacy stored files are read lazily by matching size.
   let uncertain=false;for(let old of unhashed.get(size)||[]){if(cancel())return {cancelled:true,rows,accepted,total,signature:signature(existing)};if(!checkedExisting.has(old.id)){try{let h=await hash(old.file);checkedExisting.set(old.id,validHash(h)?h:null);if(validHash(h))seen.add(h)}catch{checkedExisting.set(old.id,null)}}if(checkedExisting.get(old.id)===null&&String(old.filename||'').toLowerCase()===String(file.name||'').toLowerCase())uncertain=true}
   if(seen.has(value)){row.status='duplicate';row.reason='Aynı içerik zaten var veya listede yineleniyor.';row.hash=value;continue}
   if(uncertain){row.reason='Aynı isim/boyutta okunamayan mevcut dosya var; yanlışlıkla çoğaltmamak için atlandı.';continue}
   seen.add(value);row.hash=value;row.status='ready';row.reason='Eklenecek';total+=size;accepted++;
  }catch{row.status='error';row.reason='Dosya okunamadı veya güvenli içerik özeti hesaplanamadı.'}
 }
 return {cancelled:false,rows,accepted,total,signature:signature(existing)};
 }
 return Object.freeze({limits,signature,bytes,fileTitle,validHash,digest,plan});
})();
