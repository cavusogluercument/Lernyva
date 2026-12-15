(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Kişisel eğitim asistanı';
 const exam=document.createElement('input');exam.placeholder='Sınav türü';exam.setAttribute('aria-label','Sınav türü');
 const button=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};
 const analyze=button('Öğrenme önerileri'),practice=button('Sokratik soru pratiği'),status=document.createElement('p'),host=document.createElement('div');status.setAttribute('role','status');
 panel.append(h,exam,analyze,practice,status,host);document.body.prepend(panel);
 function line(t){const p=document.createElement('p');p.textContent=t;host.append(p);}
 let busy=false;
 async function run(fn){if(busy)return;busy=true;analyze.disabled=practice.disabled=exam.disabled=true;host.replaceChildren();try{const name=exam.value.trim();if(!name||name.length>120)throw Error('Sınav türünü girin');const repo=globalThis.BILVIONLocalRepository.androidRepository();await fn(repo,name);}catch(e){status.textContent='İşlem başarısız: '+String(e.message||e);}finally{busy=false;analyze.disabled=practice.disabled=exam.disabled=false;}}
 analyze.onclick=()=>void run(async(repo,name)=>{const a=await globalThis.BILVIONOfflineAnalytics.load(globalThis.BILVIONOfflineExam.createExamStore(repo));const d=globalThis.BILVIONOfflineTutor.coach(a,name);status.textContent=(d.partial?'Kısmi geçmiş. ':'')+'Kural tabanlı öneriler';if(!d.topics.length)line('Bu sınav için henüz çözüm kaydı yok.');for(const t of d.topics)line(t.topic+' — '+t.attempted+' cevap — '+t.advice);});
 practice.onclick=()=>void run(async(repo,name)=>{const bank=globalThis.BILVIONOfflineBank.createBank(repo),rows=await bank.filter({exam:name});if(!rows.length){status.textContent='Kişisel soru bankasında bu sınava ait soru yok.';return;}const q=rows[Math.floor(Math.random()*rows.length)];status.textContent='Önce kendi gerekçeni düşün.';line(q.prompt);const reasoning=document.createElement('textarea');reasoning.placeholder='Bu soruda hangi kavram ölçülüyor? Gerekçen nedir?';reasoning.setAttribute('aria-label','Cevap gerekçesi');host.append(reasoning);const choices=[];q.options.forEach((v,i)=>{const b=button(v);choices.push(b);host.append(b);b.onclick=()=>{const f=globalThis.BILVIONOfflineTutor.feedback(q,i);choices.forEach(x=>x.disabled=true);reasoning.readOnly=true;line(f.outcome==='correct'?'Doğru cevap':'Yanlış cevap');line('Doğru seçenek: '+f.correctOption);line(f.explanation||'Bu soru için açıklama bulunmuyor.');for(const p of f.prompts)line(p);status.textContent='Gerekçen otomatik değerlendirilmedi; bu pratik ilerleme kaydına eklenmez.';};});});
});
})();
