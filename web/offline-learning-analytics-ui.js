(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Öğrenme analitiği';
 const select=document.createElement('select');select.setAttribute('aria-label','Sınav filtresi');
 const refresh=document.createElement('button');refresh.type='button';refresh.textContent='Analizi yenile';
 const status=document.createElement('p');status.setAttribute('role','status');const host=document.createElement('div');
 panel.append(h,select,refresh,status,host);document.body.prepend(panel);
 let data=null;
 const pct=x=>x===null?'—':Math.round(x*100)+'%';
 function line(t){const p=document.createElement('p');p.textContent=t;host.append(p);}
 function heading(t){const e=document.createElement('h3');e.textContent=t;host.append(e);}
 function render(){host.replaceChildren();if(!data)return;const rows=data.topics.filter(x=>!select.value||x.exam===select.value);
 const total=rows.reduce((a,x)=>({correct:a.correct+x.correct,wrong:a.wrong+x.wrong,blank:a.blank+x.blank,count:a.count+x.count,durationMs:a.durationMs+x.durationMs}),{correct:0,wrong:0,blank:0,count:0,durationMs:0});
 line('Toplam: '+total.count+' | Doğru: '+total.correct+' | Yanlış: '+total.wrong+' | Boş: '+total.blank);
 line('Başarı: '+pct(total.correct+total.wrong?total.correct/(total.correct+total.wrong):null)+' | Ortalama süre: '+(total.count?Math.round(total.durationMs/total.count/1000)+' sn':'—'));
 heading('Konu performansı');for(const x of rows.sort((a,b)=>(a.accuracy??1)-(b.accuracy??1))){line(x.exam+' / '+x.topic+' — '+pct(x.accuracy)+' ('+x.count+' çözüm)');const bar=document.createElement('progress');bar.max=100;bar.value=(x.accuracy??0)*100;bar.setAttribute('aria-label',x.topic+' başarı oranı');host.append(bar);}
 heading('Tekrar önceliği');for(const x of data.weak.filter(x=>!select.value||x.exam===select.value))line(x.topic+' — '+pct(x.accuracy)+'; konu tekrarı önerilir.');
 heading('Son 7 gün — tüm sınavlar (UTC)');const byDay=new Map(data.days.map(x=>[x.day,x]));for(let i=6;i>=0;i--){const day=new Date(Date.now()-i*86400000).toISOString().slice(0,10),x=byDay.get(day);line(day+' — '+(x?.count||0)+' çözüm | '+pct(x?.accuracy??null));}
 }
 async function load(){refresh.disabled=true;select.disabled=true;status.textContent='Analiz hazırlanıyor.';try{const repo=globalThis.BILVIONLocalRepository.androidRepository();data=await globalThis.BILVIONOfflineAnalytics.load(globalThis.BILVIONOfflineExam.createExamStore(repo));const prior=select.value;select.replaceChildren();for(const v of ['',...new Set(data.topics.map(x=>x.exam))]){const o=document.createElement('option');o.value=v;o.textContent=v||'Tüm sınavlar';select.append(o);}if([...select.options].some(o=>o.value===prior))select.value=prior;render();status.textContent=data.truncated?'Kayıt sınırı nedeniyle kısmi analiz.':'Yerel analiz güncellendi.';}catch(e){data=null;host.replaceChildren();status.textContent='Analiz başarısız: '+String(e.message||e);}finally{refresh.disabled=false;select.disabled=false;}}
 select.onchange=render;refresh.onclick=()=>void load();void load();
});
})();
