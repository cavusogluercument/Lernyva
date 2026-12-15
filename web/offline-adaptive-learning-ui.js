(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Kişiselleştirilmiş çalışma planı';
 function field(tag,label){const e=document.createElement(tag);e.setAttribute('aria-label',label);if(tag!=='select')e.placeholder=label;return e;}
 const exam=field('input','Sınav türü'),topics=field('textarea','Konular (her satıra bir konu)'),minutes=field('input','Günlük dakika');minutes.type='number';minutes.min=15;minutes.max=720;minutes.value=120;
 const generate=document.createElement('button');generate.type='button';generate.textContent='Çalışma planı oluştur';
 const status=document.createElement('p');status.setAttribute('role','status');const host=document.createElement('div');
 panel.append(h,exam,topics,minutes,generate,status,host);document.body.prepend(panel);
 generate.onclick=async()=>{generate.disabled=true;host.replaceChildren();try{
 const name=exam.value.trim(),names=[...new Set(topics.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))],m=Number(minutes.value);
 if(!name||name.length>120||!names.length||names.length>200||names.some(x=>x.length>200)||!Number.isInteger(m)||m<15||m>720)throw Error('Sınav, konular ve 15–720 dakika girin.');
 const repo=globalThis.BILVIONLocalRepository.androidRepository(),store=globalThis.BILVIONOfflineExam.createExamStore(repo);
 const plan=await globalThis.BILVIONOfflineAdaptive.fromHistory(store,name,names,m);
 for(const task of plan.tasks){const row=document.createElement('p');row.textContent=task.topic+' — '+task.minutes+' dk — '+task.reason;host.append(row);}
 status.textContent=(plan.partial?'Kısmi geçmiş kullanıldı. ':'')+'Toplam '+plan.tasks.reduce((s,t)=>s+t.minutes,0)+' dakika. Plan bu oturum için oluşturuldu.';
 }catch(e){status.textContent='Plan oluşturulamadı: '+String(e.message||e);}finally{generate.disabled=false;}};
});
})();
