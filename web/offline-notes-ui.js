(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section');
 const heading=document.createElement('h2');heading.textContent='Yerel ders notu';
 const title=document.createElement('input');title.maxLength=200;title.setAttribute('aria-label','Not başlığı');
 const body=document.createElement('textarea');body.maxLength=100000;body.rows=8;body.setAttribute('aria-label','Not içeriği');
 const save=document.createElement('button');save.type='button';save.textContent='Cihaza kaydet';
 const status=document.createElement('p');status.setAttribute('role','status');
 panel.append(heading,title,body,save,status);document.body.prepend(panel);
 title.disabled=body.disabled=save.disabled=true;
 let notes,revision=0;
 async function init(){
 try{
 notes=globalThis.BILVIONOfflineNotes.createNotes(globalThis.BILVIONLocalRepository.androidRepository());
 const r=await notes.read('quick-note');
 if(r){title.value=r.note.title;body.value=r.note.body;revision=r.revision;}
 title.disabled=body.disabled=save.disabled=false;
 status.textContent='Yerel not alanı hazır.';
 }catch(e){status.textContent='Yerel depolama açılamadı.';}
 }
 save.addEventListener('click',async()=>{
 save.disabled=title.disabled=body.disabled=true;
 try{
 const r=await notes.save('quick-note',{title:title.value,body:body.value},revision);
 if(r.ok){revision=r.revision;status.textContent='Not kaydedildi.';}
 else{status.textContent='Kayıt çakışması. Metninizi kopyalayın ve uygulamayı yeniden açın.';return;}
 }catch(e){status.textContent='Kaydedilemedi. Başlığı ve depolamayı kontrol edin.';}
 finally{title.disabled=body.disabled=false;}
 save.disabled=false;
 });
 void init();
});
})();
