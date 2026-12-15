(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Akıllı çalışma takvimi';
 function field(tag,label,type){const e=document.createElement(tag);e.setAttribute('aria-label',label);e.placeholder=label;if(type)e.type=type;return e;}
 function button(t){const b=document.createElement('button');b.type='button';b.textContent=t;return b;}
 const exam=field('input','Sınav türü'),topics=field('textarea','Her satıra bir konu'),start=field('input','Başlangıç','date'),end=field('input','Sınav tarihi','date'),minutes=field('input','Günlük dakika','number');minutes.value=120;
 const rest=field('input','Dinlenme günü','checkbox'),label=document.createElement('label');label.append(rest,' Pazar dinlenme günü');
 const generate=button('Takvim oluştur'),open=button('Kayıtlı takvimi aç'),recover=button('Telafi önerisi'),status=document.createElement('p'),host=document.createElement('div');status.setAttribute('role','status');
 panel.append(h,exam,topics,start,end,minutes,label,generate,open,recover,status,host);document.body.prepend(panel);
 let store,attempts,current=null,name='',busy=false;
 function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}start.value=today();
 function state(){for(const e of [exam,topics,start,end,minutes,rest,generate,open,recover,...host.querySelectorAll('input')])e.disabled=busy||!store;recover.disabled=busy||!current;}
 async function run(fn){if(busy)return;busy=true;state();try{await fn();}catch(e){status.textContent='İşlem başarısız: '+String(e.message||e);}finally{busy=false;state();}}
 function render(){host.replaceChildren();if(!current)return;const v=current.value,done=new Set(v.completed);let total=0,finished=0;
 for(const row of v.plan){const section=document.createElement('details'),summary=document.createElement('summary');summary.textContent=row.date+' — '+row.minutes+' dk';section.append(summary);section.open=row.date===today();
 for(const t of row.tasks){const key=JSON.stringify([row.date,t.topic]),l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=done.has(key);total+=t.minutes;if(c.checked)finished+=t.minutes;l.append(c,t.topic+' — '+t.minutes+' dk — '+t.reason);section.append(l,document.createElement('br'));c.onchange=()=>{const desired=c.checked;void run(async()=>{try{const result=await store.complete(name,row.date,t.topic,desired,current.revision);if(!result.ok)throw Error('Kayıt çakışması');}finally{current=await store.read(name);render();}});};}host.append(section);}
 status.textContent=name+' — '+finished+'/'+total+' dakika tamamlandı.';state();}
 async function load(k){const r=await store.read(k);if(!r)throw Error('Takvim bulunamadı');name=k;current=r;render();}
 open.onclick=()=>void run(()=>load(exam.value.trim()));
 generate.onclick=()=>void run(async()=>{const k=exam.value.trim(),ts=[...new Set(topics.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean))],m=Number(minutes.value);if(!k||!ts.length||ts.length>200||ts.some(t=>t.length>200))throw Error('Sınav ve konuları kontrol edin');const old=await store.read(k);if(old&&!confirm('Mevcut takvim ve ilerleme değiştirilsin mi?'))return;const a=await globalThis.BILVIONOfflineAnalytics.load(attempts);if(a.truncated&&!confirm('Kısmi geçmişle plan oluşturulsun mu?'))return;const result=await store.generate(k,ts,a,{start:start.value,end:end.value,minutes:m,restDays:rest.checked?[0]:[]},old?.revision||0);if(!result.ok)throw Error('Kayıt çakışması');await load(k);});
 recover.onclick=()=>void run(async()=>{const result=await store.recovery(name,today(),Number(minutes.value));const p=document.createElement('p');p.textContent='Telafi önerisi (takvime uygulanmadı): '+result.allocations.map(a=>a.date+' '+a.topic+' '+a.minutes+' dk').join('; ')+' | Kalan: '+result.remaining.reduce((s,t)=>s+t.minutes,0)+' dk';host.append(p);});
 state();void run(async()=>{const repo=globalThis.BILVIONLocalRepository.androidRepository();store=globalThis.BILVIONOfflineCalendar.createCalendarStore(repo);attempts=globalThis.BILVIONOfflineExam.createExamStore(repo);});
});
})();
