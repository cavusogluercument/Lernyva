(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Çevrimdışı deneme sınavı';
 const field=(label)=>{const e=document.createElement('input');e.setAttribute('aria-label',label);e.placeholder=label;return e;};
 const btn=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};
 const exam=field('Sınav türü'),count=field('Soru sayısı'),minutes=field('Süre (dakika)'),key=field('Sınav kayıt kodu');
 count.type=minutes.type='number';count.value='10';minutes.value='20';
 const start=btn('Deneme oluştur'),resume=btn('Kayıtlı denemeyi aç'),prev=btn('Önceki'),next=btn('Sonraki'),finish=btn('Sınavı bitir'),clear=btn('Cevabı temizle');
 const clock=document.createElement('p'),status=document.createElement('p'),host=document.createElement('div');status.setAttribute('role','status');
 panel.append(h,exam,count,minutes,start,key,resume,clock,host,prev,next,clear,finish,status);document.body.prepend(panel);
 let store,bank,id=null,record=null,index=0,busy=false,ready=false;
 function state(){for(const e of [start,resume,exam,count,minutes,key])e.disabled=busy||!ready;const s=record?.value,active=!!s&&!s.finished&&Date.now()<s.deadline;prev.disabled=busy||!s||index===0;next.disabled=busy||!s||index>=s.questions.length-1;clear.disabled=busy||!active;finish.disabled=busy||!s||s.finished;for(const b of host.querySelectorAll('button'))b.disabled=busy||!active;}
 function tick(){const s=record?.value;if(!s)return;const left=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));clock.textContent=s.finished?'Sınav tamamlandı':Math.floor(left/60)+':'+String(left%60).padStart(2,'0');state();}
 function render(){host.replaceChildren();const s=record?.value;if(!s)return;const q=s.questions[index],a=s.answers.find(x=>x.id===q.id);const p=document.createElement('p');p.textContent=(index+1)+' / '+s.questions.length+' — '+q.prompt;host.append(p);q.options.forEach((v,i)=>{const b=btn((a?.choice===i?'✓ ':'')+v);b.onclick=()=>void choose(i);host.append(b);});if(s.finished){const p=document.createElement('p');p.textContent='Doğru: '+s.result.correct+' | Yanlış: '+s.result.wrong+' | Boş: '+s.result.blank+' | Net: '+s.result.net.toFixed(2);host.append(p);}tick();}
 async function run(fn){if(busy)return;busy=true;state();try{await fn();}catch(e){status.textContent='İşlem başarısız: '+String(e.message||e);}finally{busy=false;state();}}
 async function load(k){const r=await store.read(k);if(!r)throw Error('Deneme bulunamadı');id=k;key.value=k;record=r;index=0;render();}
 async function choose(choice){await run(async()=>{const r=await store.answer(id,record.revision,record.value.questions[index].id,choice);if(!r.ok)throw Error('Kayıt çakışması; denemeyi yeniden açın');record=await store.read(id);render();});}
 start.onclick=()=>void run(async()=>{const n=Number(count.value),m=Number(minutes.value);if(!Number.isInteger(n)||n<1||n>200||!Number.isInteger(m)||m<1||m>240)throw Error('Geçersiz sayı veya süre');const rows=await bank.filter({exam:exam.value.trim()||undefined});if(rows.length<n)throw Error('Yeterli kişisel soru yok');const k=crypto.randomUUID();const r=await store.start(k,rows.slice(0,n),m*60,0);if(!r.ok)throw Error('Kayıt çakışması');await load(k);status.textContent='Deneme oluşturuldu. Yeniden açmak için kayıt kodunu saklayın.';});
 resume.onclick=()=>void run(()=>load(key.value.trim()));prev.onclick=()=>{if(index>0){index--;render();}};next.onclick=()=>{if(index<record.value.questions.length-1){index++;render();}};clear.onclick=()=>void choose(null);
 finish.onclick=()=>{if(!confirm('Sınav bitirilsin mi?'))return;void run(async()=>{const r=await store.finish(id,record.revision);if(!r.ok)throw Error('Kayıt çakışması');record=await store.read(id);render();});};
 state();void run(async()=>{const repo=globalThis.BILVIONLocalRepository.androidRepository();store=globalThis.BILVIONOfflineMock.createMockStore(repo);bank=globalThis.BILVIONOfflineBank.createBank(repo);ready=true;});setInterval(tick,1000);
});
})();
