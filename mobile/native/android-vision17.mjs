// BILVION Study capture: local OCR, editable drafts and consent-bound AI handoff.
import {dbAll,dbGet,dbWrite,dbRemove} from './android-workspace-core.mjs';
const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const btn=(text,fn,cls='btn')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
const field=(text,input)=>{const n=el('label','workspace-field');n.append(el('span','',text),input);return n;};
const msg=()=>{const n=el('p','muted workspace-status');n.setAttribute('role','status');return n;};
const area=()=>{const n=el('textarea','field');n.rows=6;n.maxLength=100000;return n;};
const plugin=()=>{const c=globalThis.Capacitor;if(!c?.isNativePlatform?.()||!c.isPluginAvailable?.('StudyVision'))throw Error(tr('Bu özellik yeni Android APK’sı gerektirir.','This feature requires the new Android APK.'));return c.Plugins.StudyVision;};
const errorText=e=>String(e?.message||e).slice(0,180);
async function imageText(canvas){
 let data=canvas.toDataURL('image/jpeg',.92);for(const quality of [.8,.65,.5]){if(data.length<3900000)break;data=canvas.toDataURL('image/jpeg',quality)}
 if(data.length>=3900000)throw Error(tr('Görüntü boyutu çok büyük.','Image is too large.'));
 const result=await plugin().recognizeImage({image:data.split(',')[1]});
 return String(result.text||'').trim().slice(0,100000);
}
function sendToAi(text){
 if(!text.trim()){toast(tr('Önce metni hazırla.','Prepare the text first.'));return;}
 if(!$('androidAiCancel')?.hidden){toast(tr('Önce açık AI işlemini bitir.','Finish the active AI task first.'));return;}
 navigate('coach');document.querySelector('[data-ai-mode="question"]')?.click();
 if($('androidAiMode')?.value!=='question')return;
 const a=$('androidAiText'),q=$('androidAiQuestion');
 if(!a||!q)return;
 a.value=text.trim().slice(0,Math.min(a.maxLength>0?a.maxLength:12000,12000));a.dispatchEvent(new Event('input'));
 q.value=tr('Bu metindeki soruyu açıkla; adım adım çözümü ve mantığını göster. Eksik veya belirsiz kısımları belirt.','Explain and solve the question step by step; identify any missing or ambiguous information.');q.dispatchEvent(new Event('input'));q.focus();
}
const photo=el('details','card vision-panel');photo.id='androidPhotoScan';
photo.append(el('summary','',tr('Fotoğraftan soru ve metin tara','Scan a photo or question')),el('p','muted',tr('Fotoğraf cihazında işlenir. Matematik sembolleri, şekiller ve el yazısı yanlış algılanabilir; metni düzeltmeden AI’ya gönderme.','Processed on device. Formulas, diagrams and handwriting may be misread; review before using AI.')));
const file=el('input'),camera=el('input');for(const f of [file,camera]){f.type='file';f.accept='image/*';f.hidden=true;}camera.setAttribute('capture','environment');
const preview=el('canvas','vision-preview');preview.hidden=true;preview.setAttribute('aria-label',tr('Taranacak görüntü','Image to scan'));
const photoText=area(),photoStatus=msg(),title=el('input','field');title.maxLength=120;title.value=tr('Taranmış ders kaynağı','Scanned study source');
let photoBusy=false,photoReady=false;
const choose=btn(tr('Galeriden seç','Choose photo'),()=>file.click()),take=btn(tr('Kamera','Camera'),()=>camera.click()),rotate=btn(tr('90° döndür','Rotate 90°'),()=>{const c=el('canvas');c.width=preview.height;c.height=preview.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(preview,0,0);preview.width=c.width;preview.height=c.height;preview.getContext('2d').drawImage(c,0,0);photoText.value='';photoStatus.textContent=tr('Yeniden tarayabilirsin.','Ready to scan again.');});
function photoControls(){for(const b of [choose,take])b.disabled=photoBusy;for(const b of [rotate,scan,clear])b.disabled=photoBusy||!photoReady;photoText.disabled=photoBusy;}
const clear=btn(tr('Görüntüyü kaldır','Remove image'),()=>{photoReady=false;preview.width=1;preview.height=1;preview.hidden=true;photoText.value='';photoStatus.textContent='';photoControls();});
const scan=btn(tr('Cihazda tara','Scan on device'),async()=>{if(photoBusy||!photoReady)return;photoBusy=true;photoControls();photoStatus.textContent=tr('Metin çıkarılıyor…','Recognizing text…');try{photoText.value=await imageText(preview);photoStatus.textContent=photoText.value?tr('Metin hazır. Kontrol edip düzenleyebilirsin.','Text ready. Review and edit if needed.'):tr('Okunabilir metin bulunamadı. Fotoğrafı yakınlaştır veya daha net çek.','No readable text. Try a closer, sharper photo.');}catch(e){photoStatus.textContent=errorText(e)}finally{photoBusy=false;photoControls();}},'btn primary');
async function loadPhoto(f){if(!f||photoBusy)return;photoBusy=true;photoControls();try{if(f.size>18*1024*1024)throw Error(tr('En fazla 18 MB fotoğraf seç.','Choose an image up to 18 MB.'));const bitmap=await createImageBitmap(f);try{const scale=Math.min(1,2200/Math.max(bitmap.width,bitmap.height));preview.width=Math.max(1,Math.round(bitmap.width*scale));preview.height=Math.max(1,Math.round(bitmap.height*scale));const ctx=preview.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,preview.width,preview.height);ctx.drawImage(bitmap,0,0,preview.width,preview.height);}finally{bitmap.close();}photoReady=true;preview.hidden=false;photoText.value='';photoStatus.textContent=tr('Görüntüyü kontrol et ve tara.','Review and scan the image.');}catch(e){photoStatus.textContent=errorText(e)}finally{photoBusy=false;photoControls();}}
for(const f of [file,camera])f.onchange=()=>{const selected=f.files?.[0];f.value='';loadPhoto(selected);};
const photoActions=el('div','learning-action-row');photoActions.append(choose,take,rotate,clear,scan);
const savePhoto=btn(tr('Kaynaklara kaydet','Save to resources'),async()=>{if(!photoText.value.trim()||photoBusy)return;photoBusy=true;photoControls();savePhoto.disabled=true;try{await addResource(title.value,tr('OCR / kontrol edilmiş metin','OCR / reviewed text'),photoText.value.trim(),null);photoStatus.textContent=tr('Metin kaynaklarına kaydedildi. Görüntü kaydedilmedi.','Text saved to resources. Image was not stored.');}catch(e){photoStatus.textContent=errorText(e)}finally{photoBusy=false;savePhoto.disabled=false;photoControls()}});
photo.append(file,camera,photoActions,preview,field(tr('Düzenlenebilir tarama metni','Editable scan result'),photoText),field(tr('Kaynak adı','Resource title'),title),savePhoto,btn(tr('AI ile çözümü çalış','Study the solution with AI'),()=>sendToAi(photoText.value)),photoStatus);photoControls();

// Scanned PDFs: store edited OCR as a separate, page-addressed entry, never overwrite the PDF.
const pdfPanel=el('details','vision-panel workspace-ink-panel');pdfPanel.id='androidPdfOCR';pdfPanel.append(el('summary','',tr('Taranmış PDF • sayfadan metin çıkar','Scanned PDF • extract page text')));
const pdfText=area(),pdfStatus=msg(),pdfLabel=el('p','muted');let pdfSource=null,pdfBusy=false,pdfEpoch=0;const pdfDrafts=new Map();
const pageInfo=()=>reading18?.kind==='pdf'&&reading18.rendered?{resourceId:String(reading18.resource.id),title:reading18.resource.title,topic:reading18.resource.topic,page:reading18.page,id:'ocr:'+encodeURIComponent(String(reading18.resource.id))+':'+reading18.page}:null;
async function reloadPdf(){const active=pageInfo(),key=active?.id||null;if(key===(pdfSource?.id||null))return;if(pdfSource&&pdfText.value.trim()){pdfDrafts.set(pdfSource.id,pdfText.value);if(pdfDrafts.size>20){pdfDrafts.delete(pdfDrafts.keys().next().value);pdfStatus.textContent=tr('Oturum içi taslak sınırı doldu. Önemli metinleri aramaya kaydet.','Session draft limit reached. Save important text to the index.');}}const epoch=++pdfEpoch;pdfSource=active;pdfText.value='';pdfLabel.textContent=active?active.title+' · '+tr('Sayfa ','Page ')+active.page:tr('Önce bir PDF sayfası aç.','Open a PDF page first.');if(active)try{const draft=pdfDrafts.get(active.id);if(draft!==undefined){pdfText.value=draft;return;}const old=await dbGet('ocr',active.id);if(epoch===pdfEpoch&&old&&!pdfText.value)pdfText.value=old.text;}catch{if(epoch===pdfEpoch)pdfStatus.textContent=tr('Metin deposu okunamadı.','Could not read text storage.');}}
const scanPage=btn(tr('Bu sayfayı tara','Scan this page'),async()=>{if(pdfBusy)return;const active=pageInfo();if(!active){pdfStatus.textContent=tr('Okunabilir bir PDF sayfası aç.','Open a rendered PDF page.');return}if(pdfText.value.trim()&&!confirm(tr('Mevcut düzenleme alanı yeni tarama ile değiştirilsin mi? Kaydedilmiş kopya korunur.','Replace the draft with a new scan? The saved copy stays intact.')))return;
 pdfBusy=true;scanPage.disabled=true;pdfStatus.textContent=tr('Sayfa taranıyor…','Scanning page…');const epoch=++pdfEpoch;pdfSource=active;
 try{const result=await imageText($('atlasCanvas18'));if(epoch!==pdfEpoch||pageInfo()?.id!==active.id)return;pdfText.value=result;pdfStatus.textContent=result?tr('Metni kontrol et, sonra arama için kaydet.','Review the text, then index it for search.'):tr('Metin bulunamadı.','No text detected.');}catch(e){if(epoch===pdfEpoch)pdfStatus.textContent=errorText(e)}finally{pdfBusy=false;scanPage.disabled=false;}},'btn primary');
const savePage=btn(tr('Sayfa metnini aramaya ekle','Index reviewed page text'),async()=>{const current=pageInfo(),item=pdfSource;if(pdfBusy||!item||current?.id!==item.id||!pdfText.value.trim())return;savePage.disabled=true;try{await dbWrite('ocr',{...item,text:pdfText.value.trim(),updated:Date.now()});pdfStatus.textContent=tr('Sayfa metni cihazdaki aramaya eklendi.','Page text added to on-device search.');}catch(e){pdfStatus.textContent=errorText(e)}finally{savePage.disabled=false;}});
const removePage=btn(tr('Kaydedilmiş OCR metnini sil','Delete saved OCR text'),async()=>{const item=pdfSource;if(!item||pdfBusy||pageInfo()?.id!==item.id)return;if(!confirm(tr('Yalnız bu sayfanın çıkarılmış OCR metni silinsin mi? PDF korunur.','Delete only this page’s OCR text? The PDF is preserved.')))return;try{await dbRemove('ocr',item.id);pdfDrafts.delete(item.id);if(pdfSource?.id===item.id)pdfText.value='';pdfStatus.textContent=tr('OCR kaydı silindi.','OCR entry deleted.');}catch(e){pdfStatus.textContent=errorText(e)}});
pdfPanel.append(pdfLabel,scanPage,field(tr('Sayfa metni (kontrol et)','Page text (review)'),pdfText),savePage,btn(tr('AI ile çalış','Study with AI'),()=>sendToAi(pdfText.value)),removePage,pdfStatus);$('androidPdfInk').after(pdfPanel);
pdfPanel.ontoggle=()=>{if(pdfPanel.open)reloadPdf()};new MutationObserver(()=>{if(pdfPanel.open)reloadPdf()}).observe($('atlasStatus18'),{childList:true,subtree:true,characterData:true});

// Actual pen strokes, not a photo. Language model is downloaded only on request.
const inkPanel=el('details','vision-panel');inkPanel.id='androidInkText';
inkPanel.append(el('summary','',tr('El yazısını düzenlenebilir metne dönüştür','Convert handwriting to editable text')),el('p','muted',tr('Türkçe veya İngilizce modeli bir kez Wi-Fi ile indir. Ardından çizgiler çevrimdışı işlenir. Kısa satırlar daha iyi sonuç verir.','Download the Turkish or English model once over Wi-Fi. Strokes are then processed offline. Short lines work best.')));
const language=el('select','field');language.append(new Option('Türkçe','tr-TR'),new Option('English','en-US'));language.value=document.documentElement.lang==='en'?'en-US':'tr-TR';
const region=el('select','field');for(const [v,a,b] of [['all','Tüm sayfa','Whole page'],['top','Üst üçte bir','Top third'],['middle','Orta üçte bir','Middle third'],['bottom','Alt üçte bir','Bottom third']])region.append(new Option(tr(a,b),v));
const inkText=area(),inkStatus=msg(),candidates=el('select','field');candidates.hidden=true;let inkSource=null,inkBusy=false;
function inkControls(){for(const b of [language,region,downloadModel,deleteModel,recognize,saveInk])b.disabled=inkBusy;}
async function modelStatus(){try{const s=await plugin().inkStatus({language:language.value});inkStatus.textContent=s.ready?tr('Dil modeli hazır.','Language model ready.'):tr('Dil modeli indirilmedi.','Language model not downloaded.');}catch(e){inkStatus.textContent=errorText(e)}}
const downloadModel=btn(tr('Dil modelini indir','Download language model'),async()=>{if(inkBusy)return;inkBusy=true;inkControls();inkStatus.textContent=tr('Wi-Fi üzerinden model hazırlanıyor…','Preparing model over Wi-Fi…');try{await plugin().downloadInk({language:language.value});await modelStatus()}catch(e){inkStatus.textContent=errorText(e)}finally{inkBusy=false;inkControls()}});
const deleteModel=btn(tr('Dil modelini kaldır','Remove language model'),async()=>{if(inkBusy||!confirm(tr('Seçili dil modeli cihazdan kaldırılsın mı? Çizimler korunur.','Remove this language model? Ink remains intact.')))return;inkBusy=true;inkControls();try{await plugin().deleteInk({language:language.value});await modelStatus()}catch(e){inkStatus.textContent=errorText(e)}finally{inkBusy=false;inkControls()}});
const recognize=btn(tr('El yazısını tanı','Recognize handwriting'),async()=>{if(inkBusy)return;const src=globalThis.BilvionWorkspaceActions.getInk();if(!src){inkStatus.textContent=tr('Önce yazılı bir defter sayfası aç.','Open a handwritten notebook page first.');return}if(inkText.value.trim()&&!confirm(tr('Mevcut metin taslağı yeni tanıma ile değiştirilsin mi?','Replace the current draft with a new recognition?')))return;
 const bounds={all:[0,1],top:[0,1/3],middle:[1/3,2/3],bottom:[2/3,1]}[region.value],strokes=src.record.strokes.filter(s=>s.kind==='pen'&&s.points.every(p=>p[1]>=bounds[0]&&p[1]<=bounds[1])).map(s=>s.points.map(p=>[p[0]*1100,p[1]*1556]));
 if(!strokes.length||strokes.length>300||strokes.reduce((a,s)=>a+s.length,0)>15000){inkStatus.textContent=tr('Seçimde uygun çizgi yok veya sınır aşıldı. Daha kısa bir bölüm seç.','No eligible strokes or limit exceeded. Select a shorter section.');return;}
 inkBusy=true;inkControls();inkStatus.textContent=tr('El yazısı tanınıyor…','Recognizing handwriting…');
 try{const r=await plugin().recognizeInk({language:language.value,strokes});const current=globalThis.BilvionWorkspaceActions.getInk();if(current?.id!==src.id||current?.page!==src.page){inkStatus.textContent=tr('Defter sayfası değişti; sonuç eklenmedi.','Notebook page changed; result not inserted.');return;}inkSource=src;const list=(r.candidates||[]).filter(x=>typeof x==='string'&&x.trim());candidates.replaceChildren(...list.map(v=>new Option(v,v)));candidates.hidden=list.length<2;inkText.value=list[0]||'';inkStatus.textContent=list.length?tr('Metni kontrol et ve deftere ekle.','Review the text, then add it to your note.'):tr('Yazı tanınamadı.','No handwriting recognized.');}catch(e){inkStatus.textContent=errorText(e)}finally{inkBusy=false;inkControls();}},'btn primary');
candidates.onchange=()=>{if(!inkText.value.trim()||confirm(tr('Metni seçili alternatifle değiştir?','Replace the draft with this alternative?')))inkText.value=candidates.value;};
const saveInk=btn(tr('Metni bu ders notuna ekle','Append text to this note'),()=>{if(!inkSource||!inkText.value.trim())return;if(!globalThis.BilvionWorkspaceActions.appendInkText(inkSource.id,inkSource.page,inkText.value)){inkStatus.textContent=tr('Kaynak sayfayı yeniden aç veya not depolama sınırını kontrol et.','Reopen the original page or check note storage limits.');return}inkStatus.textContent=tr('Metin eklendi; özgün el yazısı korundu.','Text appended; original ink preserved.');inkText.value='';inkSource=null;candidates.hidden=true;});
language.onchange=modelStatus;inkPanel.ontoggle=()=>{if(inkPanel.open)modelStatus()};
inkPanel.append(field(tr('Yazı dili','Writing language'),language),downloadModel,deleteModel,field(tr('Tanıma bölgesi','Recognition region'),region),recognize,candidates,field(tr('Düzenlenebilir sonuç','Editable result'),inkText),saveInk,inkStatus);$('androidHandwriting').append(inkPanel);

// Optional deletion of all extracted PDF text; source files are never touched.
const privacy=$('androidPrivacy');if(privacy){const info=msg();privacy.append(el('p','muted',tr('OCR metinleri cihazda ayrı olarak saklanır. El yazısı tanıma dil modeli yalnız isteğinle indirilir.','OCR text is stored separately on device. Handwriting language models download only on request.')),btn(tr('Tüm OCR metinlerini sil','Delete all OCR text'),async()=>{if(!confirm(tr('Tüm kaydedilmiş OCR metinleri silinsin mi? PDF ve notlar korunur.','Delete all saved OCR entries? PDFs and notes are preserved.')))return;try{for(const r of await dbAll('ocr'))await dbRemove('ocr',r.id);info.textContent=tr('OCR kayıtları silindi.','OCR entries deleted.');pdfEpoch++;pdfSource=null;pdfDrafts.clear();pdfText.value='';}catch(e){info.textContent=errorText(e)}}),info);}
globalThis.BilvionVisionActions=Object.freeze({openPhoto(){navigate('library');photo.open=true;photo.scrollIntoView({block:'start',behavior:'smooth'});}});
$('library').querySelector('.pagehead').after(photo);

// A single task-oriented study hub replaces separate tool links on the primary route.
const library=$('library'),head=library.querySelector('.pagehead'),hub=el('section','study-hub17');hub.id='androidStudyHub17';hub.setAttribute('aria-label',tr('Çalışma araçları','Study tools'));
const tools=el('div','study-hub-grid17');
const reveal=(id)=>{const target=$(id);if(!target)return;target.open=true;target.scrollIntoView({block:'start',behavior:'smooth'});};
const destinations=[
 ['library',tr('Belgeler','Documents'),tr('PDF ve kitapçık','PDF and booklets'),()=>library.querySelector('.android-study-switch')?.scrollIntoView({block:'start',behavior:'smooth'})],
 ['notes',tr('Defter','Notebook'),tr('El yazısı ve metin','Ink and text'),()=>globalThis.BilvionWorkspaceActions.openNotebook('text')],
 ['search',tr('Tara ve çöz','Scan & solve'),tr('Fotoğraftan metin','Photo to text'),()=>reveal('androidPhotoScan')],
 ['mic',tr('Ders kaydı','Lecture audio'),tr('Ses ve akıllı not','Audio and smart notes'),()=>globalThis.BilvionWorkspaceActions.openNotebook('lecture')],
 ['exam',tr('Sınav salonu','Exam hall'),tr('Süreli gerçekçi prova','Timed exam simulation'),()=>navigate('immersiveExam')],
 ['question',tr('Sözlü prova','Oral practice'),tr('Konuşarak hazırlan','Practice by speaking'),()=>navigate('vivaVoice')]
];
for(const [symbol,label,description,fn] of destinations){const b=btn('',fn,'study-hub-tile17'),icon=el('span','study-hub-icon17');icon.dataset.uiIcon=symbol;icon.setAttribute('aria-hidden','true');const body=el('span','study-hub-tile-copy17');body.append(el('strong','',label),el('small','muted',description));b.append(icon,body);tools.append(b);}
hub.append(tools);head.after(hub);
const h=head.querySelector('h1,h2');if(h){h.dataset.langTr='Çalışma alanı';h.dataset.langEn='Study workspace';h.textContent=tr('Çalışma alanı','Study workspace');}
const desc=head.querySelector('p');if(desc){desc.dataset.langTr='Ders kaynakların, notların ve sınav hazırlığın bir arada.';desc.dataset.langEn='Your documents, notes and exam preparation together.';desc.textContent=tr(desc.dataset.langTr,desc.dataset.langEn);}
const oldShortcut=[...head.querySelectorAll('button')].find(x=>x.textContent.includes('Ders kaydı ve akıllı not')||x.textContent.includes('Lecture recording & smart notes'));oldShortcut?.remove();
// Keep the existing PDF, booklet and AI contextual actions; replace duplicate note launch.
$('androidResourceTools')?.querySelector('[data-context-go="notebook"]')?.remove();

// Progress view from completed focus sessions and the latest objective observation per unique question.
const insight=el('section','card learning-insight17');insight.id='androidLearningInsights17';
const insightBody=el('div','learning-insight-body17');insight.append(el('h2','',tr('Çalışma ve öğrenme özeti','Study & learning summary')),insightBody);
function renderInsight(){
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return {key:day(d),label:d.toLocaleDateString(document.documentElement.lang==='en'?'en-US':'tr-TR',{weekday:'short'}),minutes:0};});
 for(const s of data.sessions||[]){const match=days.find(d=>d.key===s.day),m=Number(s.minutes);if(match&&Number.isFinite(m)&&m>0)match.minutes+=m;}
 const rows=readSynapse27(),objective=rows.filter(r=>r.channels?.objective),correct=objective.filter(r=>r.channels.objective.result==='correct').length;
 const active=days.filter(d=>d.minutes>0).length,minutes=days.reduce((sum,d)=>sum+d.minutes,0);
 const metrics=el('div','learning-insight-metrics17');for(const [value,label] of [[Math.round(minutes)+tr(' dk',' min'),tr('Son 7 gün odak','Focus in 7 days')],[active+'/7',tr('Aktif gün','Active days')],[objective.length?Math.round(correct/objective.length*100)+'%':'—',tr('Son nesnel doğru oranı','Latest objective accuracy')]]){const box=el('div');box.append(el('strong','',value),el('small','muted',label));metrics.append(box);}
 const chart=el('div','learning-mini-chart17');chart.setAttribute('aria-label',tr('Günlere göre tamamlanan odak dakikaları','Completed focus minutes by day'));const max=Math.max(1,...days.map(d=>d.minutes));for(const d of days){const col=el('div','learning-mini-day17'),track=el('div','learning-mini-track17'),bar=el('div','learning-mini-bar17');bar.style.height=d.minutes/max*100+'%';track.append(bar);col.append(el('small','',String(Math.round(d.minutes))),track,el('small','muted',d.label));chart.append(col);}
 const topics=S27.topicStats(rows).filter(t=>t.objective.n>=3&&t.objective.correct<t.objective.n).sort((a,b)=>a.objective.correct/a.objective.n-b.objective.correct/b.objective.n).slice(0,3);
 const note=el('p','muted',objective.length?tr('Son nesnel sonuç: '+correct+'/'+objective.length+' benzersiz soru doğru. Öz değerlendirme ve AI sözlü puanı bu orana dahil değil.','Latest objective results: '+correct+'/'+objective.length+' unique questions correct. Self-assessment and AI oral scores are excluded.'):tr('Henüz nesnel soru sonucu yok. Bir deneme çözerek öğrenme verisi oluştur.','No objective question results yet. Complete a practice exam to collect evidence.'));
 insightBody.replaceChildren(metrics,chart,note);
 if(topics.length){const list=el('div','learning-insight-topics17');list.append(el('h3','',tr('Öncelikli gözden geçirme','Topics to review')));for(const t of topics){const row=el('div','learning-insight-topic17');row.append(el('span','',t.topic),el('strong','',t.objective.correct+'/'+t.objective.n),btn(tr('Çalış','Review'),()=>{navigate('synapse');const select=$('synapseTopic27');if([...select.options].some(o=>o.value===t.key)){select.value=t.key;select.dispatchEvent(new Event('change'));}else{$('synapseSearch27').value=t.topic;$('synapseSearch27').dispatchEvent(new Event('input'));}}));list.append(row);}insightBody.append(list);}
 else if(objective.length)insightBody.append(el('p','muted',tr('En az üç sonuç içeren ve yanlış/boş bulunan konu yok. Yeni sorularla öğrenme verini artır.','No topic has at least three objective results and an incorrect or blank response. Practice more questions to build evidence.')));
 insightBody.append(el('small','muted',tr('Bu ölçümler sınav puanı tahmini veya başarı garantisi değildir.','These measurements are not a predicted grade or guarantee of success.')));
}
$('stats').querySelector('.pagehead').after(insight);
const review=$('androidDailyReview');review?.append(btn(tr('Öğrenme ilerlememi gör','See my learning progress'),()=>navigate('stats')));
new MutationObserver(()=>{if($('stats').classList.contains('active'))renderInsight()}).observe($('stats'),{attributes:true,attributeFilter:['class']});if($('stats').classList.contains('active'))renderInsight();
