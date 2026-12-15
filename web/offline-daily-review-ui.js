(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Günlük tekrar ve yanlış soru defteri';
 const refresh=document.createElement('button');refresh.type='button';refresh.textContent='Tekrar listesini yenile';
 const status=document.createElement('p');status.setAttribute('role','status');const host=document.createElement('div');
 panel.append(h,refresh,status,host);document.body.prepend(panel);
 function line(parent,value){const p=document.createElement('p');p.textContent=value;parent.append(p);}
 async function load(){refresh.disabled=true;host.replaceChildren();status.textContent='Yerel kayıtlar okunuyor.';
 try{const repo=globalThis.BILVIONLocalRepository.androidRepository(),review=globalThis.BILVIONOfflineReview.createReviewStore(repo),attempt=globalThis.BILVIONOfflineExam.createExamStore(repo);
 const d=await globalThis.BILVIONDailyReview.dashboard(review,attempt);
 status.textContent='Tekrar zamanı gelen: '+d.due.length+' | En az 1 gün gecikmiş: '+d.overdue+' | Son cevabı yanlış: '+d.wrong.length+' | Toplam çözüm: '+d.attemptCount;
 const due=document.createElement('h3');due.textContent='Tekrar kuyruğu';host.append(due);
 for(const row of d.due.slice(0,100)){let label=row.id;try{const pair=JSON.parse(row.id);if(Array.isArray(pair)&&pair.length===2)label=pair.join(' / ');}catch{}line(host,label+' — '+new Date(row.due).toLocaleString('tr-TR'));}
 if(d.due.length>100)line(host,'İlk 100 tekrar gösteriliyor.');
 const wrong=document.createElement('h3');wrong.textContent='Yanlış soru defteri';host.append(wrong);
 for(const row of d.wrong.slice(0,100))line(host,row.exam+' / '+row.topic+' — '+row.questionId);
 if(d.wrong.length>100)line(host,'İlk 100 yanlış gösteriliyor.');
 }catch(e){status.textContent='Kayıtlar okunamadı: '+String(e.message||e);}finally{refresh.disabled=false;}}
 refresh.onclick=()=>void load();void load();
});
})();
