(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section');
 const heading=document.createElement('h2');heading.textContent='Yerel ders notları';
 const list=document.createElement('select');list.setAttribute('aria-label','Kayıtlı notlar');
 const button=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};
 const open=button('Notu aç'),fresh=button('Yeni not'),more=button('Daha fazla'),save=button('Cihaza kaydet');
 const title=document.createElement('input');title.maxLength=200;title.setAttribute('aria-label','Not başlığı');
 const body=document.createElement('textarea');body.maxLength=100000;body.rows=8;body.setAttribute('aria-label','Not içeriği');
 const status=document.createElement('p');status.setAttribute('role','status');
 panel.append(heading,list,open,fresh,more,title,body,save,status);document.body.prepend(panel);
 let notes,id='quick-note',revision=0,cursor='',hasMore=false,dirty=false,ready=false,busy=false;
 const controls=[list,open,fresh,more,title,body,save];
 function state(){for(const c of controls)c.disabled=!ready||busy;more.disabled=!ready||busy||!hasMore;open.disabled=!ready||busy||!list.value;}
 function option(key,label){let o=Array.from(list.options).find(x=>x.value===key);if(!o){o=document.createElement('option');o.value=key;list.append(o);}o.textContent=label;}
 async function page(reset=false){
 if(reset){list.replaceChildren();cursor='';}
 const p=await notes.list(cursor);
 for(const key of p.keys){const r=await notes.read(key);if(r)option(key,r.note.title);}
 hasMore=p.more;cursor=p.next||'';
 }
 function allowSwitch(){return !dirty||confirm('Kaydedilmemiş değişiklikler bırakılacak. Devam edilsin mi?');}
 async function load(key){const r=await notes.read(key);if(!r&&key!=='quick-note')throw Error('Missing note');id=key;revision=r?.revision||0;title.value=r?.note.title||'';body.value=r?.note.body||'';dirty=false;status.textContent='Not açıldı.';}
 async function run(fn){if(busy)return;busy=true;state();try{await fn();}catch(e){status.textContent='İşlem tamamlanamadı. Not metniniz korunuyor.';}finally{busy=false;state();}}
 title.addEventListener('input',()=>{dirty=true;});body.addEventListener('input',()=>{dirty=true;});
 list.addEventListener('change',state);
 open.addEventListener('click',()=>{if(allowSwitch())void run(()=>load(list.value));});
 fresh.addEventListener('click',()=>{if(!allowSwitch())return;void run(async()=>{const bytes=crypto.getRandomValues(new Uint8Array(16));id='note-'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');revision=0;title.value=body.value='';dirty=false;status.textContent='Yeni not.';});});
 more.addEventListener('click',()=>void run(()=>page()));
 save.addEventListener('click',()=>void run(async()=>{const r=await notes.save(id,{title:title.value,body:body.value},revision);if(!r.ok){status.textContent='Kayıt çakışması. Metninizi kopyalayın veya yeni bir not açın.';return;}revision=r.revision;dirty=false;option(id,title.value.trim());list.value=id;status.textContent='Not kaydedildi.';}));
 state();
 void run(async()=>{notes=globalThis.BILVIONOfflineNotes.createNotes(globalThis.BILVIONLocalRepository.androidRepository());await page(true);await load('quick-note');ready=true;});
});
})();
