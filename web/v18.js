'use strict';
let v18;try{v18=BILVIONAtlas.sanitize(JSON.parse(localStorage.getItem('bilvion-atlas-v18')||'{}'))}catch{v18=BILVIONAtlas.sanitize({})}
let atlasSources18=[],reading18=null,loading18=false,openEpoch18=0,drawEpoch18=0,findEpoch18=0,searching18=false,saveTimer18=null,dirty18=false;
const atlasPageCache18=new Map(),atlasKey18=(r,kind)=>kind==='text'&&(/\.pdf$/i.test(r.filename||r.file?.name||'')||r.file?.type==='application/pdf')?r.id+'::text':r.id;
const atlasEntry18=id=>v18.entries.find(e=>e.id===id);
const resourceEntries18=id=>[atlasEntry18(id),atlasEntry18(id+'::text')].filter(Boolean);
const preferredEntry18=id=>resourceEntries18(id).sort((a,b)=>b.updated-a.updated)[0];
const isPdf18=r=>!!r?.file&&(r.file.type==='application/pdf'||/\.pdf$/i.test(r.filename||r.file.name||''));
const canRead18=r=>!!r&&(isPdf18(r)||!!String(r.text||'').trim());
function findResource18(key){return atlasSources18.find(r=>r.id===key||r.id+'::text'===key)}
function saveAtlas18(next){try{const json=JSON.stringify(next);if(json.length>850000)throw Error('Atlas depolama sınırı aşıldı. Yedek al.');localStorage.setItem('bilvion-atlas-v18',json);v18=next;return true}catch(e){toast('Atlas kaydedilemedi. Notunu kopyalayıp yedekle.');return false}}
function changeAtlas18(key,change,{last=false}={}){
 const next=JSON.parse(JSON.stringify(v18));let e=next.entries.find(x=>x.id===key);if(!e){if(next.entries.length>=500){toast('Atlas kaynak kayıt sınırına ulaşıldı.');return false}e=BILVIONAtlas.fresh(key);const otherKey=key.endsWith('::text')?key.slice(0,-6):key+'::text';e.favorite=!!next.entries.find(x=>x.id===otherKey)?.favorite;next.entries.push(e)}
 change(e,next);e.updated=Date.now();if(last)next.last=key;
 let count=0,chars=0;for(let r of next.entries)for(let n of r.notes){count++;chars+=n.body.length}
 if(count>1000||chars>300000){toast('Atlas not sınırı dolu. Yedek al.');return false}return saveAtlas18(next);
}
function libraryState18(id){let e=preferredEntry18(id);if(!e||!e.total)return e?.favorite?'★ Favori · Başlanmadı':'Henüz okunmadı';return(e.favorite?'★ ':'')+(e.completed?'Tamamlandı':e.visited.length+' / '+e.total+' gezildi')+(e.bookmarks.length?' · '+e.bookmarks.length+' yer imi':'')}
function filterLibrary18(items){const filter=$('libFilter18')?.value||'all';return items.filter(r=>{let e=preferredEntry18(r.id);if(filter==='favorites')return resourceEntries18(r.id).some(x=>x.favorite);if(filter==='done')return !!e?.completed;if(filter==='reading')return !!e?.visited.length&&!e.completed;if(filter==='new')return !e?.visited.length&&!e?.completed;return true})}
function updateLibraryAtlas18(){const all=libRecords,started=all.filter(r=>preferredEntry18(r.id)?.visited.length).length,finished=all.filter(r=>preferredEntry18(r.id)?.completed).length,faves=all.filter(r=>resourceEntries18(r.id).some(x=>x.favorite)).length;$('libAtlasSummary18').textContent=started+' okunan kaynak · '+finished+' tamamlanan · '+faves+' favori';$('libReader18').disabled=!canRead18(libSelected)}
const priorRenderLibrary18=renderLibrary;renderLibrary=function(){priorRenderLibrary18();updateLibraryAtlas18()};
const priorShowResource18=showResource;showResource=function(r){priorShowResource18(r);$('libReader18').disabled=!canRead18(r)};
$('libFilter18').onchange=renderLibrary;$('libReader18').onclick=()=>{if(libSelected)openReader18(libSelected)};
function updateHomeAtlas18(){let r=findResource18(v18.last),e=atlasEntry18(v18.last);$('atlasHomeTitle18').textContent=r&&e?.total?r.title:'Okumaya devam et';$('atlasHomeText18').textContent=r&&e?.total?(e.format==='pdf'?'Sayfa ':'Metin bölümü ')+e.page+' / '+e.total+' · '+e.visited.length+' bölüm gezildi.':"Kütüphanendeki PDF'leri notlar ve yer imleriyle çalış."; $('atlasHomeBtn18').textContent=r&&e?.total?'Kaldığın yer':'Okuma masası';$('atlasResume18').disabled=!r}
async function refreshAtlasSources18(){try{atlasSources18=(await libRequest('getAll')).filter(canRead18).sort((a,b)=>b.created-a.created);const current=reading18?.resource.id||$('atlasSelect18').value;$('atlasSelect18').replaceChildren(new Option('Kaynak seç',''),...atlasSources18.map(r=>new Option(r.title+(preferredEntry18(r.id)?.completed?' · ✓':''),r.id)));$('atlasSelect18').value=atlasSources18.some(r=>r.id===current)?current:'';$('atlasOpen18').disabled=!$('atlasSelect18').value;updateHomeAtlas18()}catch{$('atlasStatus18').textContent='Kaynak listesi açılamadı.'}}
$('atlasSelect18').onchange=()=>{$('atlasOpen18').disabled=!$('atlasSelect18').value};
$('atlasOpen18').onclick=()=>{const r=atlasSources18.find(x=>x.id===$('atlasSelect18').value);if(r)openReader18(r,false,true)};
async function resumeAtlas18(){await refreshAtlasSources18();const r=findResource18(v18.last);if(r)await openReader18(r,v18.last===r.id+'::text');else navigate('atlas')}
$('atlasResume18').onclick=resumeAtlas18;$('atlasHomeBtn18').onclick=resumeAtlas18;$('atlasDesk18').onclick=resumeAtlas18;
function currentEntry18(){return reading18&&atlasEntry18(reading18.key)}
function labelPage18(n,kind=reading18?.kind){return(kind==='pdf'?'s. ':'bölüm ')+n}
function loadNote18(){const r=reading18,e=currentEntry18();$('atlasNote18').value=e?.notes.find(n=>n.page===r?.page)?.body||'';dirty18=false;$('atlasNotePage18').textContent=r?labelPage18(r.page):'—';$('atlasNoteState18').textContent=r?'Notlar bu cihazda saklanır.':'Kaynak açınca not alabilirsin.'}
function renderReaderState18(){
 const r=reading18,e=currentEntry18(),ready=!!(r&&r.rendered),active=!!r&&!loading18;
 $('atlasUnit18').textContent=r?.kind==='text'?'Bölüm':'Sayfa';$('atlasPage18').value=String(r?.page||1);$('atlasPage18').max=String(r?.total||1);$('atlasTotal18').textContent='/ '+(r?.total||'—');$('atlasPrev18').disabled=!active||r.page<=1;$('atlasNext18').disabled=!active||r.page>=r.total;
 for(let id of ['atlasPage18','atlasGo18','atlasFavorite18','atlasDone18','atlasQuery18','atlasFrom18','atlasTo18','atlasFocus18'])$(id).disabled=!active;
 $('atlasFind18').disabled=!active||searching18;$('atlasCancel18').disabled=!searching18;$('atlasZoom18').disabled=!active||r.kind!=='pdf';
 for(let id of ['atlasBookmark18','atlasNote18','atlasSaveNote18','atlasNotebook18','atlasBooklet18'])$(id).disabled=!ready;
 if(ready)$('atlasBooklet18').disabled=!r.text?.trim();
 $('atlasProgressLabel18').textContent=r?(e?.visited.length||0)+' / '+r.total:'—';const pct=e?BILVIONAtlas.progress(e):0;$('atlasProgressFill18').style.width=pct+'%';$('atlasProgress18').setAttribute('aria-valuenow',pct);
 $('atlasFavorite18').textContent=e?.favorite?'★ Favoride':'☆ Favori';$('atlasFavorite18').setAttribute('aria-pressed',String(!!e?.favorite));$('atlasDone18').textContent=e?.completed?'✓ Tamamlandı':'Tamamlandı olarak işaretle';$('atlasDone18').setAttribute('aria-pressed',String(!!e?.completed));const bookmarked=!!e?.bookmarks.includes(r?.page);$('atlasBookmark18').textContent=bookmarked?'★ Yer imi':'☆ Yer imi';$('atlasBookmark18').setAttribute('aria-pressed',String(bookmarked));
 function chips(target,nums,empty){$(target).replaceChildren(...(nums.length?nums.map(n=>{let b=el('button','atlas-chip18'+(n===r?.page?' active':''),labelPage18(n));b.disabled=!active||n>r.total;b.onclick=()=>goPage18(n);return b}):[el('div','empty',empty)]))}
 chips('atlasBookmarks18',e?.bookmarks||[],'Henüz yer imi yok.');chips('atlasNotesList18',e?.notes.map(n=>n.page).sort((a,b)=>a-b)||[],'Henüz not yok.');
}
function flushNote18(silent=true){
 clearTimeout(saveTimer18);if(!dirty18||!reading18?.rendered)return true;const r=reading18,body=$('atlasNote18').value.slice(0,2500);
 if(!changeAtlas18(r.key,e=>{const j=e.notes.findIndex(n=>n.page===r.page);if(!body.trim()){if(j>=0)e.notes.splice(j,1)}else{const n={page:r.page,body,updated:Date.now()};if(j>=0)e.notes[j]=n;else e.notes.push(n)}})){$('atlasNoteState18').textContent='Not kaydedilemedi; kopyalayarak sakla.';return false}
 dirty18=false;$('atlasNoteState18').textContent='Not kaydedildi.';renderReaderState18();if(!silent)toast('Sayfa notu kaydedildi.');return true;
}
$('atlasNote18').oninput=()=>{dirty18=true;$('atlasNoteState18').textContent='Kaydediliyor…';clearTimeout(saveTimer18);saveTimer18=setTimeout(()=>flushNote18(),450)};
$('atlasSaveNote18').onclick=()=>{if(flushNote18(false))$('atlasNoteState18').textContent='Not kaydedildi.'};
window.addEventListener('beforeunload',()=>{flushNote18()});document.addEventListener('visibilitychange',()=>{if(document.hidden)flushNote18()});
function cancelFind18(clear=false){findEpoch18++;searching18=false;$('atlasFind18').disabled=!reading18||loading18;$('atlasCancel18').disabled=true;if(clear){$('atlasResults18').replaceChildren();$('atlasSearchState18').textContent='Her aramada en çok 200 sayfa veya bölüm taranır.'}}
async function openReader18(resource,forceText=false,reopen=false){
 if(!canRead18(resource)){toast('Bu kaynağın okunabilir dosya veya metni yok.');return}
 if(!flushNote18())return;
 if(!reopen&&reading18?.resource.id===resource.id&&!loading18&&(!forceText||reading18.kind==='text')){navigate('atlas');return}
 const epoch=++openEpoch18;drawEpoch18++;cancelFind18(true);loading18=true;const old=reading18;reading18=null;atlasPageCache18.clear();dirty18=false;renderReaderState18();navigate('atlas');$('atlasTitle18').textContent=resource.title;$('atlasSourceHint18').textContent=resource.topic||'Genel';$('atlasStatus18').textContent='Kaynak açılıyor…';$('atlasText18').textContent='Kaynak yükleniyor…';$('atlasText18').classList.remove('hidden');$('atlasCanvas18').classList.add('hidden');$('atlasExtract18').textContent='Henüz metin yok.';loadNote18();if(old?.doc)try{await old.doc.destroy()}catch{}
 if(epoch!==openEpoch18)return;
 let doc=null,kind='text',chunks=[],warning='';
 try{
  if(isPdf18(resource)&&!forceText){
   try{const lib=await import('/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='/pdf-worker-compat.mjs';const buffer=await resource.file.arrayBuffer();if(epoch!==openEpoch18)return;doc=await lib.getDocument({data:buffer,isEvalSupported:false}).promise;kind='pdf'}catch(err){if(!String(resource.text||'').trim())throw err;warning='PDF görüntüsü açılamadı; kayıtlı çıkarılmış metin ayrı bölümler halinde gösteriliyor.'}
  }else if(/\.pdf$/i.test(resource.filename||''))warning='Özgün PDF bu cihazda yok veya metin modu seçildi. Kayıtlı metin kullanılıyor.';
  if(epoch!==openEpoch18){if(doc)await doc.destroy();return}
  if(kind==='text')chunks=BILVIONAtlas.pages(resource.text);
  const total=kind==='pdf'?doc.numPages:chunks.length;if(!BILVIONAtlas.pnum(total))throw Error('Desteklenen sayfa sayısı 1–10.000.');
  const key=atlasKey18(resource,kind),e=atlasEntry18(key),page=Math.min(total,Math.max(1,e?.page||1));
  reading18={resource,doc,kind,chunks,total,key,page,rendered:false,text:'',warning};loading18=false;
  $('atlasFrom18').max=String(total);$('atlasTo18').max=String(total);$('atlasFrom18').value='1';$('atlasTo18').value=String(Math.min(200,total));$('atlasZoom18').value='100';$('atlasQuery18').value='';await refreshAtlasSources18();if(epoch!==openEpoch18)return;await goPage18(page);
 }catch(err){if(doc)try{await doc.destroy()}catch{}if(epoch!==openEpoch18)return;loading18=false;reading18=null;$('atlasStatus18').textContent='Kaynak açılamadı: '+String(err?.message||err).slice(0,200);$('atlasText18').textContent='Dosya bozuk, şifreli veya okunamıyor olabilir.';renderReaderState18()}
}
function textOfPdfPage18(page){return page.getTextContent().then(c=>c.items.map(x=>String(x.str||'')+(x.hasEOL?'\n':' ')).join(''))}
function cachePage18(n,text){atlasPageCache18.set(n,String(text).slice(0,100000));while(atlasPageCache18.size>40)atlasPageCache18.delete(atlasPageCache18.keys().next().value)}
async function sourceText18(r,n){if(r.kind==='text')return r.chunks[n-1]||'';if(atlasPageCache18.has(n))return atlasPageCache18.get(n);const p=await r.doc.getPage(n),text=await textOfPdfPage18(p);if(r===reading18)cachePage18(n,text);return text}
async function goPage18(n){
 const r=reading18;if(!r||!Number.isInteger(n)||n<1||n>r.total||!flushNote18())return;
 const seq=++drawEpoch18;r.page=n;r.rendered=false;r.text='';renderReaderState18();$('atlasStatus18').textContent=labelPage18(n)+' açılıyor…';$('atlasNote18').value='';$('atlasExtract18').textContent='Metin yükleniyor…';$('atlasText18').classList.remove('hidden');$('atlasText18').textContent='Sayfa yükleniyor…';$('atlasCanvas18').classList.add('hidden');
 try{
  if(r.kind==='pdf'){
   const p=await r.doc.getPage(n);if(seq!==drawEpoch18||r!==reading18)return;
   const base=p.getViewport({scale:1}),scale=Math.min(2,1600/Math.max(1,base.width),2000/Math.max(1,base.height));const vp=p.getViewport({scale}),temp=document.createElement('canvas');temp.width=Math.ceil(vp.width);temp.height=Math.ceil(vp.height);
   // Rendering and extraction failures are independent: scanned pages remain readable.
   const extraction=sourceText18(r,n).catch(()=>''),renderTask=p.render({canvasContext:temp.getContext('2d'),viewport:vp});await renderTask.promise;let text=await extraction;if(seq!==drawEpoch18||r!==reading18)return;
   const canvas=$('atlasCanvas18');canvas.width=temp.width;canvas.height=temp.height;canvas.getContext('2d').drawImage(temp,0,0);canvas.style.width=$('atlasZoom18').value+'%';canvas.classList.remove('hidden');$('atlasText18').classList.add('hidden');r.text=text;try{p.cleanup()}catch{}
  }else{r.text=r.chunks[n-1]||'';$('atlasText18').textContent=r.text||'Bu bölümde çıkarılmış metin yok.';$('atlasText18').classList.remove('empty','hidden')}
  if(seq!==drawEpoch18||r!==reading18)return;r.rendered=true;
  const saved=changeAtlas18(r.key,e=>{e.format=r.kind;e.page=n;e.total=r.total;if(!e.visited.includes(n))e.visited.push(n);e.visited=e.visited.filter(p=>p<=r.total).sort((a,b)=>a-b)}, {last:true});
  $('atlasExtract18').textContent=r.text||'Bu sayfada seçilebilir metin bulunamadı. Görüntüyü okuyabilirsin.';
  $('atlasStatus18').textContent=(r.warning?r.warning+' · ':'')+labelPage18(n)+' / '+r.total+(saved?' · Okuma konumu kaydedildi.':' · Okuma konumu kaydedilemedi.');loadNote18();renderReaderState18();updateHomeAtlas18();$('atlasPaper18').scrollTop=0;
 }catch(err){if(seq!==drawEpoch18||r!==reading18)return;$('atlasStatus18').textContent='Sayfa görüntülenemedi: '+String(err?.message||err).slice(0,200);$('atlasText18').textContent='Başka sayfaya geç veya kaynağı yeniden aç.';renderReaderState18()}
}
$('atlasPrev18').onclick=()=>goPage18((reading18?.page||1)-1);$('atlasNext18').onclick=()=>goPage18((reading18?.page||0)+1);
$('atlasJump18').onsubmit=e=>{e.preventDefault();const n=Number($('atlasPage18').value);if(!reading18||!Number.isInteger(n)||n<1||n>reading18.total)return toast('Geçerli bir sayfa veya bölüm gir.');goPage18(n)};
$('atlasZoom18').onchange=()=>{$('atlasCanvas18').style.width=$('atlasZoom18').value+'%'};
$('atlasPaper18').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goPage18((reading18?.page||1)+(e.key==='ArrowRight'?1:-1))}});
$('atlasFavorite18').onclick=()=>{let r=reading18;if(r&&changeAtlas18(r.key,(e,next)=>{const favorite=!e.favorite;e.favorite=favorite;for(let item of next.entries)if(item.id===r.resource.id||item.id===r.resource.id+'::text')item.favorite=favorite})){renderReaderState18();updateHomeAtlas18()}};
$('atlasDone18').onclick=()=>{let r=reading18;if(r&&changeAtlas18(r.key,e=>e.completed=!e.completed)){renderReaderState18();updateHomeAtlas18();toast(currentEntry18()?.completed?'Kaynak tamamlandı olarak işaretlendi.':'Kaynak devam ediyor olarak işaretlendi.')}};
$('atlasBookmark18').onclick=()=>{let r=reading18;if(r?.rendered&&changeAtlas18(r.key,e=>{e.bookmarks=e.bookmarks.includes(r.page)?e.bookmarks.filter(n=>n!==r.page):[...e.bookmarks,r.page].sort((a,b)=>a-b)}))renderReaderState18()};
$('atlasNotebook18').onclick=()=>{const r=reading18;if(!r?.rendered||!flushNote18())return;const body=$('atlasNote18').value.trim();if(!body)return toast('Önce sayfa notunu yaz.');const title=(r.resource.title+' · '+labelPage18(r.page)).slice(0,120);if(v6.notes.some(n=>n.title===title&&n.body===body))return toast('Bu not zaten dijital defterde.');makeNote6(title,r.resource.topic||'Atlas',body);toast('Sayfa notu dijital deftere eklendi.')};
$('atlasBooklet18').onclick=()=>{const r=reading18;if(!r?.rendered||!r.text.trim()||!flushNote18())return;let text=r.text.slice(0,200000);if($('bookletText7').value.trim()&&$('bookletText7').value.trim()!==text.trim()&&!confirm('Kitapçık atölyesindeki açık metin bu sayfa ile değiştirilsin mi? Kaydedilmiş kitapçıklar korunur.'))return;openBooklet7(text,(r.resource.title+' · '+labelPage18(r.page)).slice(0,120));const name=r.resource.filename||r.resource.title;sourceAll9=[{source:name,page:r.kind==='pdf'?r.page:null,text}];sourceExcluded9=new Set();bookletPages8=sourceAll9.map(p=>({...p}));bookletFiles8=r.kind==='pdf'&&r.resource.file?.name===name?[r.resource.file]:[];sourceList8();renderSource9();selectPage9(0);queueDraft13();toast('Kaynak metni kitapçık atölyesine aktarıldı.')};
$('atlasFocus18').onclick=()=>{const r=reading18;if(!r)return;if(running||remaining<data.settings[mode]*60)return toast('Mevcut odak oturumun korunuyor; önce onu tamamla veya sıfırla.');let title=r.resource.title.slice(0,120),task=data.tasks.find(t=>!t.done&&t.title===title);if(!task){task=addTask(title,r.resource.topic||'Atlas');if(!task)return}selected=task.id;setMode('focus');persistTimer();renderTasks();startTimer();toast('Atlas kaynak oturumu başladı.')};
$('atlasSearchForm18').onsubmit=async e=>{
 e.preventDefault();const r=reading18,q=$('atlasQuery18').value.trim(),a=Number($('atlasFrom18').value),b=Number($('atlasTo18').value);if(!r||!q||!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<a||b>r.total||b-a>=200)return toast('Geçerli, en fazla 200 sayfalık aralık ve kelime seç.');
 const token=++findEpoch18;searching18=true;renderReaderState18();$('atlasResults18').replaceChildren();let matches=0,failures=0;
 try{for(let n=a;n<=b;n++){if(token!==findEpoch18||r!==reading18)return;$('atlasSearchState18').textContent='Aranıyor: '+n+' / '+b;let txt='';try{txt=await sourceText18(r,n)}catch{failures++}if(token!==findEpoch18||r!==reading18)return;const hit=BILVIONAtlas.snippet(txt,q);if(hit){matches++;if(matches<=40){let item=el('button','atlas-result18');item.append(el('b','',labelPage18(n)),el('small','',hit));item.onclick=()=>goPage18(n);$('atlasResults18').append(item)}}}if(token===findEpoch18)$('atlasSearchState18').textContent=matches+' eşleşen bölüm'+(matches>40?' · İlk 40 gösteriliyor':'')+(failures?' · '+failures+' okunamayan bölüm':'')+(matches?'':' · Taranmış PDF metin içermeyebilir.') }
 finally{if(token===findEpoch18){searching18=false;renderReaderState18()}}
};
$('atlasCancel18').onclick=()=>{cancelFind18();$('atlasSearchState18').textContent='Arama durduruldu. Bulunan sonuçlar korunuyor.'};
const previousNavigate18=navigate;navigate=function(view){if(view!=='atlas'&&!flushNote18())return;previousNavigate18(view);if(view==='atlas')refreshAtlasSources18();if(view==='library')loadLibrary()};
const oldSnapshot18=snapshot,oldValidate18=validateBackup,oldMerge18=mergeBackup;snapshot=function(){const p=oldSnapshot18();p.atlas=v18;return p};validateBackup=function(p){const out=oldValidate18(p);out.atlas=BILVIONAtlas.sanitize(p.atlas);return out};mergeBackup=function(p){oldMerge18(p);const merged=BILVIONAtlas.merge(v18,p.atlas);if(saveAtlas18(merged.state)){renderReaderState18();refreshAtlasSources18()}};
const atlasExcerptButton18=el('button','btn','Seçili metni nota ekle');
atlasExcerptButton18.type='button';
$('atlasExtract18').after(atlasExcerptButton18);
atlasExcerptButton18.addEventListener('pointerdown',e=>e.preventDefault());
atlasExcerptButton18.onclick=()=>{
 const r=reading18,selection=window.getSelection(),host=$('atlasExtract18');
 if(!r?.rendered||!r.text||!selection?.rangeCount||!host.contains(selection.anchorNode)||!host.contains(selection.focusNode))return toast('Önce çıkarılmış sayfa metninden bir bölüm seç.');
 const excerpt=selection.toString().trim();
 if(!excerpt||!r.text.includes(excerpt))return toast('Geçerli kaynak metni seç.');
 const note=$('atlasNote18'),next=(note.value.trim()?note.value+'\n\n':'')+'“'+excerpt+'”';
 if(next.length>2500)return toast('Not sınırı 2500 karakter; daha kısa bir bölüm seç.');
 note.value=next;dirty18=true;if(flushNote18(false))selection.removeAllRanges();
};
renderReaderState18();refreshAtlasSources18();if(new URLSearchParams(location.search).get('view')==='atlas')navigate('atlas');
