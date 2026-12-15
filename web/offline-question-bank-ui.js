(function(){
'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.createElement('section'),h=document.createElement('h2');h.textContent='Kişisel soru bankası';
 const field=(label,tag='input')=>{const el=document.createElement(tag);el.setAttribute('aria-label',label);el.placeholder=label;return el;};
 const btn=t=>{const b=document.createElement('button');b.type='button';b.textContent=t;return b;};
 const search=field('Sınav veya konu ara'),list=field('Kayıtlı sorular','select'),exam=field('Sınav'),topic=field('Konu'),prompt=field('Soru','textarea'),options=field('Her satıra bir seçenek','textarea'),answer=field('Doğru seçenek numarası (1–6)'),explanation=field('Açıklama','textarea'),difficulty=field('Zorluk','select');
 for(const [v,t] of [['easy','Kolay'],['medium','Orta'],['hard','Zor'],['unrated','Belirtilmemiş']]){const o=document.createElement('option');o.value=v;o.textContent=t;difficulty.append(o);}
 const fresh=btn('Yeni soru'),open=btn('Düzenle'),save=btn('Kaydet'),file=field('JSON soru bankası');file.type='file';file.accept='.json,application/json';
 const status=document.createElement('p');status.setAttribute('role','status');
 panel.append(h,search,list,open,fresh,exam,topic,prompt,options,answer,explanation,difficulty,save,file,status);document.body.prepend(panel);
 let bank,rows=[],revision=0,id=null,tags=[],busy=false,ready=false,dirty=false;
 const controls=[search,list,open,fresh,exam,topic,prompt,options,answer,explanation,difficulty,save,file];
 function state(){for(const el of controls)el.disabled=busy||!ready;open.disabled=busy||!ready||!list.value;save.disabled=busy||!ready||!id;}
 function render(){const q=search.value.trim().toLocaleLowerCase('tr');list.replaceChildren();for(const row of rows){if(!(row.exam+' '+row.topic+' '+row.prompt).toLocaleLowerCase('tr').includes(q))continue;const o=document.createElement('option');o.value=row.id;o.textContent=row.exam+' / '+row.topic+' — '+row.prompt.slice(0,100);list.append(o);}state();}
 async function refresh(){const r=await bank.read();rows=r.rows;revision=r.revision;render();}
 function allow(){return !dirty||confirm('Kaydedilmemiş değişiklikler bırakılacak. Devam?');}
 function edit(q){id=q?.id||crypto.randomUUID();exam.value=q?.exam||'';topic.value=q?.topic||'';prompt.value=q?.prompt||'';options.value=q?.options.join('\n')||'';answer.value=q?String(q.answer+1):'';explanation.value=q?.explanation||'';difficulty.value=q?.difficulty||'medium';tags=q?.tags||[];dirty=false;state();}
 async function run(fn){if(busy)return;busy=true;state();try{await fn();}catch(e){status.textContent='İşlem başarısız: '+String(e.message||e);}finally{busy=false;state();}}
 for(const el of [exam,topic,prompt,options,answer,explanation,difficulty])el.addEventListener('input',()=>{dirty=true;});
 search.addEventListener('input',render);list.addEventListener('change',state);
 fresh.onclick=()=>{if(allow())edit(null);};open.onclick=()=>{if(allow()){const q=rows.find(x=>x.id===list.value);if(q)edit(q);}};
 save.onclick=()=>void run(async()=>{if(!/^[1-6]$/.test(answer.value.trim()))throw Error('Doğru seçenek 1–6 olmalı');const r=await bank.save({id,exam:exam.value.trim(),topic:topic.value.trim(),prompt:prompt.value.trim(),options:options.value.split('\n').map(x=>x.trim()).filter(Boolean),answer:Number(answer.value)-1,explanation:explanation.value.trim(),difficulty:difficulty.value,tags},revision);if(!r.ok)throw Error('Kayıt çakışması; metni kopyalayıp ekranı yeniden açın');dirty=false;await refresh();status.textContent='Soru kaydedildi.';});
 file.onchange=()=>{const f=file.files[0];file.value='';if(!f||!allow())return;void run(async()=>{if(f.size>2000000)throw Error('Dosya çok büyük');const raw=await f.text(),p=await bank.previewImport(raw);if(p.rejected.length)throw Error(p.rejected.length+' geçersiz veya tekrarlanan soru; hiçbir kayıt değiştirilmedi');if(!confirm('Toplam '+p.rows.length+' soru olacak. Aktarılsın mı?'))return;const r=await bank.importJSON(raw,p.revision);if(!r.ok)throw Error('Kayıt çakışması');await refresh();edit(null);status.textContent='Soru bankası aktarıldı.';});};
 state();void run(async()=>{bank=globalThis.BILVIONOfflineBank.createBank(globalThis.BILVIONLocalRepository.androidRepository());await refresh();ready=true;edit(null);});
});
})();
