(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section');
 const heading=document.createElement('h2');heading.textContent='Yerel ders notları';
 const list=document.createElement('select');list.setAttribute('aria-label','Kayıtlı notlar');
 const button=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};
 const open=button('Notu aç'),fresh=button('Yeni not'),more=button('Daha fazla'),save=button('Cihaza kaydet');
 const trash=button('Çöp kutusuna taşı'),restore=button('Geri yükle');
 const mode=document.createElement('select');mode.setAttribute('aria-label','Not görünümü');
 for(const [value,label] of [['active','Aktif notlar'],['trash','Çöp kutusu']]){const o=document.createElement('option');o.value=value;o.textContent=label;mode.append(o);}
 const title=document.createElement('input');title.maxLength=200;title.setAttribute('aria-label','Not başlığı');
 const body=document.createElement('textarea');body.maxLength=100000;body.rows=8;body.setAttribute('aria-label','Not içeriği');
 const category=document.createElement('input');category.maxLength=80;category.placeholder='Kategori';category.setAttribute('aria-label','Kategori');
 const tags=document.createElement('input');tags.maxLength=1020;tags.placeholder='Etiketler (virgülle ayırın)';tags.setAttribute('aria-label','Etiketler');
 const favorite=document.createElement('input');favorite.type='checkbox';const favoriteLabel=document.createElement('label');favoriteLabel.append(favorite,' Favori');
 const search=document.createElement('input');search.placeholder='Yüklenen notlarda ara';search.setAttribute('aria-label','Not ara');
 const json=button('JSON yedekle'),txt=button('TXT dışa aktar');
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Yedek dosyası seç');
 const status=document.createElement('p');status.setAttribute('role','status');
 panel.append(heading,mode,search,list,open,fresh,more,trash,restore,title,category,tags,favoriteLabel,body,save,json,txt,file,status);document.body.prepend(panel);
 let notes,id='quick-note',revision=0,cursor='',hasMore=false,dirty=false,ready=false,busy=false,trashed=false;
 const controls=[list,open,fresh,more,title,body,save,category,tags,favorite,search,mode,trash,restore,json,txt,file];
 function state(){for(const c of controls)c.disabled=!ready||busy;more.disabled=!ready||busy||!hasMore;open.disabled=!ready||busy||!list.value;trash.disabled=!ready||busy||!revision||trashed||dirty;restore.disabled=!ready||busy||!trashed;save.disabled=!ready||busy||trashed||mode.value==='trash';for(const el of [title,body,category,tags,favorite])el.disabled=!ready||busy||trashed;}
 function option(key,label,metadata=''){let o=Array.from(list.options).find(x=>x.value===key);if(!o){o=document.createElement('option');o.value=key;list.append(o);}o.textContent=label;o.dataset.search=(label+' '+metadata).toLocaleLowerCase('tr');filter();}
 function filter(){const q=search.value.toLocaleLowerCase('tr').trim();for(const o of list.options)o.hidden=!o.dataset.search.includes(q);if(list.selectedOptions[0]?.hidden)list.selectedIndex=-1;state();}
 search.addEventListener('input',filter);
 async function page(reset=false){
 if(reset){list.replaceChildren();cursor='';}
 const p=await notes.list(cursor);
 for(const key of p.keys){const r=await notes.read(key);if(r&&Boolean(r.note.deletedAt)===(mode.value==='trash'))option(key,r.note.title,[r.note.category,...r.note.tags,r.note.favorite?'favori':''].join(' '));}
 hasMore=p.more;cursor=p.next||'';
 }
 function allowSwitch(){return !dirty||confirm('Kaydedilmemiş değişiklikler bırakılacak. Devam edilsin mi?');}
 async function load(key){const r=await notes.read(key);if(!r&&key!=='quick-note')throw Error('Missing note');id=key;revision=r?.revision||0;trashed=Boolean(r?.note.deletedAt);title.value=r?.note.title||'';body.value=r?.note.body||'';category.value=r?.note.category||'';tags.value=(r?.note.tags||[]).join(', ');favorite.checked=r?.note.favorite||false;dirty=false;status.textContent='Not açıldı.';}
 async function run(fn){if(busy)return;busy=true;state();try{await fn();}catch(e){status.textContent='İşlem tamamlanamadı. Not metniniz korunuyor.';}finally{busy=false;state();}}
 title.addEventListener('input',()=>{dirty=true;state();});body.addEventListener('input',()=>{dirty=true;state();});
 for(const el of [category,tags,favorite])el.addEventListener('input',()=>{dirty=true;state();});
 list.addEventListener('change',state);
 open.addEventListener('click',()=>{if(allowSwitch())void run(()=>load(list.value));});
 fresh.addEventListener('click',()=>{if(!allowSwitch())return;void run(async()=>{const bytes=crypto.getRandomValues(new Uint8Array(16));id='note-'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');revision=0;trashed=false;mode.value=previousMode='active';await page(true);title.value=body.value=category.value=tags.value='';favorite.checked=false;dirty=false;status.textContent='Yeni not.';});});
 let previousMode='active';
 mode.addEventListener('change',()=>{if(!allowSwitch()){mode.value=previousMode;return;}void run(async()=>{previousMode=mode.value;await page(true);id='note-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');revision=0;trashed=false;title.value=body.value=category.value=tags.value='';favorite.checked=false;dirty=false;});});
 async function move(toTrash){
 if(!confirm(toTrash?'Not çöp kutusuna taşınsın mı?':'Not geri yüklensin mi?'))return;
 await run(async()=>{const r=await notes.setTrashed(id,revision,toTrash);if(!r.ok){status.textContent='Kayıt çakışması. Notu yeniden açın.';return;}revision=r.revision;trashed=toTrash;await page(true);status.textContent=toTrash?'Not çöp kutusuna taşındı.':'Not geri yüklendi.';});
 }
 trash.addEventListener('click',()=>void move(true));restore.addEventListener('click',()=>void move(false));
 more.addEventListener('click',()=>void run(()=>page()));
 save.addEventListener('click',()=>void run(async()=>{const r=await notes.save(id,{title:title.value,body:body.value,category:category.value,tags:tags.value.split(',').map(t=>t.trim()).filter(Boolean),favorite:favorite.checked},revision);if(!r.ok){status.textContent='Kayıt çakışması. Metninizi kopyalayın veya yeni bir not açın.';return;}revision=r.revision;dirty=false;option(id,title.value.trim(),[category.value,tags.value,favorite.checked?'favori':''].join(' '));list.value=id;status.textContent='Not kaydedildi.';}));
 function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 async function exportFile(asText){await run(async()=>{const b=globalThis.BILVIONNotesBackup;const raw=await b.exportNotes(notes);download(asText?'bilvion-notes.txt':'bilvion-notes.json',asText?b.toText(raw):await b.seal(raw),asText?'text/plain;charset=utf-8':'application/json');status.textContent='Dosya indirme isteği gönderildi.';});}
 json.addEventListener('click',()=>void exportFile(false));txt.addEventListener('click',()=>void exportFile(true));
 file.addEventListener('change',()=>{const selected=file.files[0];file.value='';if(!selected)return;void run(async()=>{if(selected.size>20001000)throw Error('File too large');const b=globalThis.BILVIONNotesBackup;const p=await b.open(await selected.text());let existing=0;for(const e of p.entries)if(await notes.read(e.id))existing++;if(!confirm((p.verified?'SHA-256 doğrulandı.':'Doğrulanmamış eski yedek.')+' '+p.entries.length+' kayıt, '+existing+' mevcut kayıt atlanacak. Geri yükle?'))return;let imported=0,skipped=0,failed=0;for(const e of p.entries){try{const result=await b.restoreNew(notes,e);if(result.status==='imported')imported++;else skipped++;}catch(e){failed++;}}status.textContent=imported+' aktarıldı, '+skipped+' atlandı, '+failed+' başarısız.';await page(true);});});
 state();
 void run(async()=>{notes=globalThis.BILVIONOfflineNotes.createNotes(globalThis.BILVIONLocalRepository.androidRepository());await page(true);await load('quick-note');ready=true;});
});
})();
