'use strict';
// The worker owns the model, its GPU state and its model cache. The browser page
// only sends the minimal, source-grounded prompt. No API credential is ever sent to it.
const D26=BILVIONDeviceAI;
let deviceWorker26=null,devicePending26=null,deviceLoaded26='',deviceVerified26=false,deviceOp26='',deviceJob26=0,deviceGpu26=null,deviceProgress26=0,deviceText26='Model ancak açık onayınla yüklenir. Yüklendiğinde küçük bir yerel üretim testi yapılır.';
let studySources26=[],studyChunks26=[],studyTitle26='Kişisel kaynak',studyResult26=null,studySelectedPage26=null,studySelectedText26='',studyExamResult26=null;
const deviceIsReady26=()=>!!(deviceWorker26&&deviceLoaded26&&deviceVerified26);
function deviceSupported26(){return !!(navigator.gpu?.requestAdapter&&typeof Worker==='function')}
function deviceBusyVoice26(){return voiceBusy23||voiceListening23||voiceRecordPending23||voiceRecorder23?.state==='recording'||!!voiceClip23}
function syncDeviceControls26(){const busy=deviceBusyVoice26();$('deviceLoad26').disabled=!deviceSupported26()||!$('deviceDownloadConsent26').checked||!!deviceOp26||busy||deviceIsReady26()&&deviceLoaded26.startsWith((D26.models[$('deviceModel26').value]||D26.models.small).base+'-');$('deviceCancel26').hidden=!deviceOp26&&!(devicePending26&&voiceBusy23);$('deviceRelease26').disabled=!deviceWorker26||!!deviceOp26||busy;$('deviceModel26').disabled=!!deviceOp26||busy;$('deviceCache26').disabled=typeof Worker!=='function'||!!deviceOp26||busy;$('deviceDelete26').disabled=typeof Worker!=='function'||!!deviceOp26||busy;if(typeof syncStudyControls26==='function'&&typeof studyChunks26!=='undefined')syncStudyControls26()}
function paintDevice26(){
 syncBookletLocalAI26();
 const supported=deviceSupported26(),ready=deviceIsReady26(),family=$('deviceModel26').value||'small',meta=D26.models[family]||D26.models.small;
 $('deviceSupport26').textContent=supported?(deviceGpu26?'WebGPU bağdaştırıcısı bulundu. Modelin çalışması gerçek yükleme ve üretim testiyle doğrulanır.':'WebGPU arayüzü mevcut; donanım uygunluğu yüklerken test edilecek.'):'Bu tarayıcıda WebGPU veya model çalışma işçisi yok. Cihaz içi AI kullanılamaz; bulut veya klasik prova açık kalır.';
 $('deviceBadge26').textContent=ready?'Cihaz içi AI hazır':deviceOp26?'İşlem sürüyor':'Model yüklenmedi';
 $('deviceMemory26').textContent='Model listesi GPU bellek tahmini: ~'+meta.vram16+'–'+meta.vram32+' MB. Bu, toplam telefon RAM’i veya indirme boyutu değildir.';
 $('deviceLoad26').disabled=!supported||!$('deviceDownloadConsent26').checked||!!deviceOp26||deviceBusyVoice26()||ready&&deviceLoaded26.startsWith(meta.base+'-');
 $('deviceModel26').disabled=!!deviceOp26||deviceBusyVoice26();$('deviceDownloadConsent26').disabled=!!deviceOp26;
 $('deviceCancel26').hidden=!deviceOp26&&!(devicePending26&&voiceBusy23);
 $('deviceRelease26').disabled=!deviceWorker26||!!deviceOp26||deviceBusyVoice26();
 $('deviceCache26').disabled=typeof Worker!=='function'||!!deviceOp26||deviceBusyVoice26();$('deviceDelete26').disabled=typeof Worker!=='function'||!!deviceOp26||deviceBusyVoice26();
 $('deviceProgress26').hidden=!deviceOp26;$('deviceProgressFill26').style.width=Math.round(deviceProgress26*100)+'%';$('deviceProgressText26').textContent=deviceOp26==='load'?'Model hazırlanıyor · %'+Math.round(deviceProgress26*100):'Yerel işlem sürüyor…';
 $('deviceStatus26').textContent=deviceText26;
 $('voiceDeviceOption26').disabled=!ready;updateVoiceSetup23();updateVoiceControls23();
}
function terminateDevice26(message,paint=true){if(deviceOp26==='study')studyStatus26('Cihaz içi kaynak üretimi durduruldu. Kaynak metnin korunuyor.');if(deviceOp26==='booklet'){const b=$('bookletLocalAI26'),s=$('bookletLocalAIStatus26');if(b)b.textContent='Cihaz içi AI ile kitapçık oluştur';if(s)s.textContent='İşlem durduruldu. Kaynak ve önceki kitapçık korundu.'}deviceJob26++;let pending=devicePending26;devicePending26=null;if(pending){clearTimeout(pending.timer);pending.reject(Error(message||'Cihaz içi işlem durduruldu.'))}try{deviceWorker26?.terminate()}catch{}deviceWorker26=null;deviceLoaded26='';deviceVerified26=false;deviceOp26='';deviceProgress26=0;deviceText26=message||'Cihaz içi motor bellekten çıkarıldı. Önbellekteki model dosyaları korunuyor.';if(paint)paintDevice26()}
function workerDevice26(){
 if(deviceWorker26)return deviceWorker26;if(typeof Worker!=='function')throw Error('Tarayıcı model işçisini desteklemiyor.');
 const worker=new Worker('/device-ai-worker.mjs',{type:'module'});deviceWorker26=worker;
 worker.onmessage=e=>{if(deviceWorker26!==worker)return;const m=e.data,p=devicePending26;if(!p||m?.rid!==p.rid)return;if(m.event==='progress'){deviceProgress26=Math.max(0,Math.min(1,Number(m.progress)||0));deviceText26='Model dosyaları hazırlanıyor. İndirme gerekiyorsa bağlantıyı açık tut.';paintDevice26();return}devicePending26=null;clearTimeout(p.timer);syncDeviceControls26();if(m.ok===true)p.resolve(m.value);else p.reject(Error(typeof m.error==='string'?m.error.slice(0,380):'Cihaz içi model yanıtı alınamadı.'))};
 worker.onerror=()=>{if(deviceWorker26===worker)terminateDevice26('Yerel AI çalışma zamanı açılamadı. İnternet, WebGPU ve tarayıcı izinlerini kontrol et.')};
 worker.onmessageerror=()=>{if(deviceWorker26===worker)terminateDevice26('Cihaz içi motor mesajı okunamadı.')};return worker
}
function rpcDevice26(op,payload={},timeout=120000){if(devicePending26)return Promise.reject(Error('Cihaz içi model başka bir işlem yapıyor.'));return new Promise((resolve,reject)=>{let worker;try{worker=workerDevice26()}catch(e){reject(e);return}const rid=uid(),timer=setTimeout(()=>{if(devicePending26?.rid===rid)terminateDevice26('Cihaz içi işlem zaman aşımına uğradı. Modeli yeniden hazırla.')},timeout);devicePending26={rid,resolve,reject,timer,op};syncDeviceControls26();try{worker.postMessage({rid,op,...payload})}catch(e){clearTimeout(timer);devicePending26=null;reject(e)}})}
async function loadDevice26(){
 if(!deviceSupported26()||!$('deviceDownloadConsent26').checked||deviceOp26||deviceBusyVoice26())return;
 const family=$('deviceModel26').value;if(!D26.models[family])return;
 const job=++deviceJob26;deviceOp26='load';deviceVerified26=false;deviceProgress26=0;deviceText26='WebGPU bağdaştırıcısı kontrol ediliyor…';paintDevice26();
 try{
   deviceGpu26=null;let gpuTimer;const adapter=await Promise.race([navigator.gpu.requestAdapter(),new Promise((_,reject)=>{gpuTimer=setTimeout(()=>reject(Error('GPU ön kontrolü zaman aşımına uğradı')),12000)})]).finally(()=>clearTimeout(gpuTimer));if(job!==deviceJob26)return;if(!adapter)throw Error('Standart WebGPU bağdaştırıcısı bulunamadı; model dosyası indirilmedi. Daha küçük model bu sorunu çözmez. Cihaz laboratuvarında GPU testini çalıştır veya klasik/bulut prova seç');
   deviceGpu26=adapter;const model=D26.idFor(family,adapter.features?.has('shader-f16')===true);
   deviceText26='Model hazırlanıyor. Önbellekte yoksa izin verdiğin model dosyaları indirilecek.';paintDevice26();
   const r=await rpcDevice26('load',{model},1200000);if(job!==deviceJob26)return;if(r?.model!==model)throw Error('Yerel motor farklı bir model bildirdi.');
   deviceLoaded26=model;deviceProgress26=1;deviceText26='Model yüklendi. Küçük, tamamen yerel üretim testi yapılıyor…';paintDevice26();
   const test=await rpcDevice26('chat',{messages:[{role:'system',content:'Return the JSON object required by the schema.'},{role:'user',content:'Test: return true.'}],schema:{type:'object',properties:{ok:{type:'boolean',enum:[true]}},required:['ok'],additionalProperties:false},maxTokens:40},180000);
   if(job!==deviceJob26)return;let parsed;try{parsed=JSON.parse(test.text)}catch{}if(parsed?.ok!==true||test.model!==model)throw Error('Model yüklenmesine rağmen yerel üretim doğrulanamadı.');
   deviceVerified26=true;deviceOp26='';deviceText26='Cihaz içi üretim testi başarılı. '+model+' çalışıyor. Ders soruları ve cevaplar yalnızca bu cihazdaki modele gönderilir.';if(!v23.active){$('voiceEngine23').value='auto';voiceEngineTouched23=true}paintDevice26();toast('Yerel AI hazır.')
 }catch(e){if(job===deviceJob26)terminateDevice26('Yerel model hazırlanamadı: '+String(e.message||e).slice(0,290)+'.')}
}
async function checkDeviceCache26(remove=false){
 if(deviceOp26||deviceBusyVoice26()||typeof Worker!=='function')return;const family=$('deviceModel26').value;if(!D26.models[family])return;
 if(remove&&!confirm('Seçili modelin indirilen dosyaları kaldırılacak. Ders kaynakların ve raporların korunacak; yeniden kullanımda model tekrar indirilebilir. Devam edilsin mi?'))return;
 const job=++deviceJob26;deviceOp26=remove?'delete':'cache';deviceProgress26=0;deviceText26=remove?'Seçili model dosyaları kaldırılıyor…':'Model önbelleği kontrol ediliyor…';paintDevice26();
 try{let info=[];for(const f16 of [true,false]){let model=D26.idFor(family,f16),r=await rpcDevice26(remove?'delete':'cache',{model},120000);if(job!==deviceJob26)return;if(remove){if(deviceLoaded26===model){deviceLoaded26='';deviceVerified26=false}}else info.push((f16?'FP16':'FP32')+': '+(r.cached?'ağırlıklar önbellekte':'ağırlıklar bulunamadı'))}
 deviceOp26='';deviceText26=remove?'Seçili modelin iki uyumlu varyantının önbelleği temizlendi. Kişisel çalışma kayıtların korunuyor.':'Önbellek durumu · '+info.join(' · ')+' · Tam çevrimdışı kullanım, gerekli diğer dosyalar da önbellekteyse mümkündür.';paintDevice26()
 }catch(e){if(job===deviceJob26){deviceOp26='';deviceText26='Model önbelleği işlemi tamamlanamadı: '+String(e.message||e).slice(0,240);paintDevice26()}}
}
async function deviceReply26(q,turns,phase,style){if(!deviceIsReady26())throw Error('Cihaz içi model hazır değil. Yukarıdan modeli hazırla; cevabın korunuyor.');if(deviceOp26)throw Error('Yerel model işlemi tamamlanıyor.');const prepared=D26.build(q,turns,phase,style),result=await rpcDevice26('chat',{messages:prepared.messages,schema:prepared.schema,maxTokens:prepared.maxTokens},180000);const parsed=D26.validate(result,prepared);if(!Voice23.validQuote(q,parsed.quote))throw Error('Cihaz içi model kanıt doğrulamasını geçemedi.');return parsed}
function deviceAbortVoice26(){if(devicePending26?.op==='chat'&&!deviceOp26)terminateDevice26('Cihaz içi çıkarım durduruldu. Cevap taslağın ve model önbelleği korunuyor; devam etmek için modeli yeniden hazırla.')}
$('deviceDownloadConsent26').onchange=paintDevice26;$('deviceModel26').onchange=paintDevice26;$('deviceLoad26').onclick=loadDevice26;$('deviceCancel26').onclick=()=>terminateDevice26('Yerel model işlemi durduruldu. Önbellekteki dosyalar korunuyor.');$('deviceRelease26').onclick=()=>{if(!deviceBusyVoice26()&&!deviceOp26)terminateDevice26()};$('deviceCache26').onclick=()=>checkDeviceCache26(false);$('deviceDelete26').onclick=()=>checkDeviceCache26(true);
window.addEventListener('pagehide',()=>terminateDevice26('',false));
const navBeforeDevice26=navigate;navigate=function(view){navBeforeDevice26(view);if(view==='vivaVoice')paintDevice26()};
// Existing timer, backup and source logic remains untouched. Hybrid switches are explicit.
$('voiceCloud26').onclick=()=>{if(!v23.active||v23.active.review||!aiReady23||deviceBusyVoice26())return;if(!confirm('Kalan prova için Bulut AI kullanılacak. Seçilen soru, kaynak cevabı ve konuşma metni OpenAI API’ye gönderilecek; API kullanımı ücretli olabilir. Onaylıyor musun?'))return;let next=voiceCopy23();next.active.engine='ai';next.active.aiConsent=true;if(saveVoice23(next)){voiceError23('Bulut AI etkin. Önceki kayıtların motor bilgisi korunuyor.');renderVoice23();paintDevice26()}};
$('voiceDevice26').onclick=()=>{if(!v23.active||v23.active.review||!deviceIsReady26()||deviceBusyVoice26())return;let next=voiceCopy23();next.active.engine='device';if(saveVoice23(next)){voiceError23('Cihaz içi AI etkin. Bu andan sonraki metin çıkarımı OpenAI’ye gönderilmeyecek.');renderVoice23();paintDevice26()}};
// Source workshop: always uses the same local worker; no cloud path and no automatic card writes.
function studyStatus26(s){$('deviceStudyStatus26').textContent=s}
function clearStudyResult26(){studyResult26=null;studyExamResult26=null;$('deviceStudyExam26').disabled=true;$('deviceStudyExport26').disabled=true;$('deviceStudyOutput26').replaceChildren()}
$('deviceStudySources26').onclick=async()=>{try{studySources26=(await libRequest('getAll')).filter(x=>typeof x.text==='string'&&x.text.trim().length>=40);const old=$('deviceStudySource26').value;$('deviceStudySource26').replaceChildren(new Option('Kendi metnimi yapıştıracağım',''),...studySources26.map(x=>new Option(x.title,x.id)));$('deviceStudySource26').value=studySources26.some(x=>x.id===old)?old:'';studyStatus26(studySources26.length+' okunabilir yerel kaynak bulundu. Bir PDF veya ders notu seç.')}catch{studyStatus26('Kütüphane kaynakları açılamadı. Metni elle yapıştırabilirsin.')}};
async function extractStudyPages26(file){
 if(!file)return [];
 const pdfjs=await import('/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/pdf-worker-compat.mjs';
 const pdf=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise;
 const pages=[];let total=0;
 try{
  for(let n=1;n<=Math.min(pdf.numPages,100);n++){
   const page=await pdf.getPage(n),content=await page.getTextContent(),text=content.items.map(x=>String(x.str||'')+(x.hasEOL?'\n':' ')).join('').trim();
   if(text){const remaining=200000-total;if(remaining<=0)break;const value=text.slice(0,remaining);pages.push({page:n,text:value});total+=value.length}
   studyStatus26('PDF sayfaları hazırlanıyor · '+n+'/'+Math.min(pdf.numPages,100));
   if(total>=200000)break;
  }
  return pages;
 }finally{await pdf.destroy()}
}
function setStudySource26(title,text,pageEntries=null){
 studyTitle26=String(title||'Kaynak').slice(0,150);studySelectedPage26=null;studySelectedText26='';
 const chunks=[];
 if(Array.isArray(pageEntries)&&pageEntries.length){for(const entry of pageEntries)for(const part of D26.sourceChunks(entry.text,2600))chunks.push({text:part,page:entry.page})}
 else for(const part of D26.sourceChunks(text))chunks.push({text:part,page:null});
 studyChunks26=chunks;
 $('deviceStudyChunk26').replaceChildren(...chunks.map((c,i)=>new Option((c.page?'PDF s. '+c.page:'Bölüm')+' '+(i+1)+' / '+chunks.length+' · '+c.text.length+' karakter',String(i))));
 $('deviceStudyChunk26').disabled=!chunks.length;$('deviceStudyChunk26').value=chunks.length?'0':'';
 $('deviceStudyText26').value=chunks[0]?.text||'';studySelectedPage26=chunks[0]?.page??null;studySelectedText26=chunks[0]?.text||'';
 clearStudyResult26();studyStatus26(chunks.length?'Kaynak '+chunks.length+' parçaya bölündü. PDF sayfa numarası korunur; bir bölüm seç.':'Kaynakta çıkarılmış okunabilir metin yok.');syncStudyControls26();
}
$('deviceStudySources26').onclick=async()=>{
 try{studySources26=(await libRequest('getAll')).filter(x=>typeof x.text==='string'&&x.text.trim().length>=40);const old=$('deviceStudySource26').value;
 $('deviceStudySource26').replaceChildren(new Option('Kendi metnimi yapıştıracağım',''),...studySources26.map(x=>new Option(x.title,x.id)));
 $('deviceStudySource26').value=studySources26.some(x=>x.id===old)?old:'';studyStatus26(studySources26.length+' okunabilir yerel kaynak bulundu. PDF seçildiğinde sayfalar özgün numaralarıyla çıkarılır.')}
 catch{studyStatus26('Kütüphane kaynakları açılamadı. Metni elle yapıştırabilirsin.')}
};
$('deviceStudySource26').onchange=async e=>{
 const source=studySources26.find(x=>x.id===e.target.value);
 if(!source){studyTitle26='Kişisel kaynak';studyChunks26=[];studySelectedPage26=null;studySelectedText26='';$('deviceStudyChunk26').replaceChildren(new Option('—',''));$('deviceStudyChunk26').disabled=true;$('deviceStudyText26').value='';clearStudyResult26();syncStudyControls26();return}
 try{
  if(source.file&&(source.file.type==='application/pdf'||/\.pdf$/i.test(source.filename||source.file.name||''))){
   const pages=await extractStudyPages26(source.file);if(pages.length){setStudySource26(source.title,pages.map(x=>x.text).join('\n'),pages);return}
  }
  setStudySource26(source.title,source.text);
 }catch(error){studyStatus26('PDF sayfaları çıkarılamadı: '+String(error.message||error).slice(0,180));setStudySource26(source.title,source.text)}
};
$('deviceStudyChunk26').onchange=e=>{
 const chunk=studyChunks26[Number(e.target.value)];$('deviceStudyText26').value=chunk?.text||'';studySelectedPage26=chunk?.page??null;studySelectedText26=chunk?.text||'';clearStudyResult26();syncStudyControls26();
};
$('deviceStudyAtlas26').onclick=()=>{
 if(!reading18?.rendered||!reading18.text.trim())return studyStatus26('Atlas’ta okunabilir bir PDF sayfası aç; metin bu cihazda bulunmalıdır.');
 $('deviceStudySource26').value='';setStudySource26(reading18.resource.title+' · Atlas s. '+reading18.page,reading18.text,[{page:reading18.page,text:reading18.text}]);
};
$('deviceStudyText26').oninput=()=>{
 if(studySelectedPage26!==null&&$('deviceStudyText26').value!==studySelectedText26){studySelectedPage26=null;studySelectedText26='';studyStatus26('Metin düzenlendi. Sayfa bağlantısı kaldırıldı; içerik kaynak metni olarak işlenecek.')}
 clearStudyResult26();syncStudyControls26();
};
function syncStudyControls26(){if(!$('deviceStudyGenerate26'))return;let locked=!!deviceOp26||deviceBusyVoice26();$('deviceStudyGenerate26').disabled=locked||!deviceIsReady26()||$('deviceStudyText26').value.trim().length<40;$('deviceStudyExam26').disabled=locked||!deviceIsReady26()||$('deviceStudyText26').value.trim().length<80;$('deviceStudySource26').disabled=locked;$('deviceStudySources26').disabled=locked;$('deviceStudyAtlas26').disabled=locked;$('deviceStudyChunk26').disabled=locked||!studyChunks26.length;$('deviceStudyText26').readOnly=locked}
function renderStudy26(){const r=studyResult26;if(!r)return;const wrap=$('deviceStudyOutput26');wrap.replaceChildren(el('h3','','Özet taslağı · '+r.title),...r.summary.map(s=>{let row=el('div','device-study-output26');row.append(el('b','',s.text),el('small','muted','Kaynak '+s.sourceId+(s.page?' · PDF s. '+s.page:'')+': '+s.evidence));return row}),el('h3','','Çalışma sorusu taslağı'),...r.questions.map(q=>{let row=el('div','device-study-output26'),btn=el('button','btn','Kontrol ettim · karta ekle');row.append(el('b','',q.text),el('small','muted','Kaynak cevabı · '+q.sourceId+(q.page?' · PDF s. '+q.page:'')+': '+q.evidence));btn.onclick=()=>{const card=BILVIONViva.canonical({question:q.text,answer:q.evidence,evidence:q.evidence,topic:r.title,source:r.title,kind:'custom'});if(card&&queueWeak19(card)){btn.disabled=true;btn.textContent='Kart kaydedildi';toast('Tekrar kartı oluşturuldu.')}};row.append(btn);return row}));$('deviceStudyExport26').disabled=false}
async function generateStudy26(){if(!deviceIsReady26()||deviceOp26||deviceBusyVoice26())return;let prepared;try{prepared=studySelectedPage26!==null&&$('deviceStudyText26').value===studySelectedText26?D26.studyBuildPages([{page:studySelectedPage26,text:studySelectedText26}],studyTitle26):D26.studyBuild($('deviceStudyText26').value,studyTitle26)}catch(e){return studyStatus26(e.message)}const job=++deviceJob26;deviceOp26='study';deviceProgress26=0;clearStudyResult26();studyStatus26('Yerel model kaynak taslağını üretiyor.');deviceText26='Cihaz içi kaynak atölyesi çalışıyor…';paintDevice26();syncStudyControls26();
 try{let res=await rpcDevice26('chat',{messages:prepared.messages,schema:prepared.schema,maxTokens:prepared.maxTokens},180000);if(job!==deviceJob26)return;studyResult26=D26.studyValidate(res,prepared);renderStudy26();studyStatus26('Cihaz içi taslak hazır. Her maddeyi gösterilen kaynak cümlesiyle karşılaştır.');deviceText26='Cihaz içi kaynak üretimi tamamlandı.'}catch(e){if(job===deviceJob26)studyStatus26('Yerel taslak üretilemedi: '+String(e.message||e).slice(0,240))}finally{if(job===deviceJob26){deviceOp26='';paintDevice26();syncStudyControls26()}}}

function renderStudyExam26(){
 const q=studyExamResult26;if(!q)return;const wrap=$('deviceStudyOutput26'),card=el('section','device-study-output26'),heading=el('h3','','Klinik soru · Kaynak temelli');
 card.append(heading,el('b','',q.question));
 const options=el('ol','device-study-exam-options26');
 for(const option of q.options){const li=el('li','',option);if(option===q.correctAnswer)li.dataset.correct='true';options.append(li)}
 card.append(options,el('p','muted','Doğru cevap: '+q.correctAnswer),el('p','',q.explanation),el('small','muted','Kanıt · '+q.sourceId+(q.page?' · PDF s. '+q.page:'')+': '+q.evidence));
 const add=el('button','btn primary','Soru bankasına ekle');add.onclick=()=>{if(typeof addQuestion4!=='function'||typeof save4!=='function'||typeof renderBank4!=='function'){studyStatus26('Soru bankası şu anda kullanılamıyor. Soru çıktısı korunuyor.');return}const ok=addQuestion4({topic:q.title||studyTitle26,question:q.question,answer:q.correctAnswer,options:q.options,evidence:q.evidence,source:q.title||studyTitle26});if(ok){save4();renderBank4();add.disabled=true;add.textContent='Bankaya eklendi';toast('Kaynak temelli klinik soru bankaya eklendi.')}else studyStatus26('Soru eklenemedi; aynı soru zaten bulunuyor veya banka sınırına ulaşıldı.')};card.append(add);
 wrap.append(card);$('deviceStudyExam26').disabled=true;
}
async function generateStudyExam26(){
 if(!deviceIsReady26()||deviceOp26||deviceBusyVoice26())return;
 let prepared;try{const value=$('deviceStudyText26').value,pages=studySelectedPage26!==null&&value===studySelectedText26?[{page:studySelectedPage26,text:studySelectedText26}]:null;prepared=D26.studyBuildExam(value,studyTitle26,pages)}catch(e){return studyStatus26(e.message)}
 const job=++deviceJob26;deviceOp26='study';deviceProgress26=0;clearStudyResult26();studyStatus26('Kaynak temelli klinik soru hazırlanıyor…');deviceText26='Cihaz içi klinik soru üretimi çalışıyor…';paintDevice26();syncStudyControls26();
 try{const res=await rpcDevice26('chat',{messages:prepared.messages,schema:prepared.schema,maxTokens:prepared.maxTokens},180000);if(job!==deviceJob26)return;studyExamResult26=D26.studyValidateExam(res,prepared);renderStudyExam26();studyStatus26('Klinik soru hazır. Doğru cevabı ve kanıtı kaynaktan kontrol et.');deviceText26='Kaynak temelli klinik soru üretimi tamamlandı.'}
 catch(e){if(job===deviceJob26)studyStatus26('Klinik soru üretilemedi: '+String(e.message||e).slice(0,220))}
 finally{if(job===deviceJob26){deviceOp26='';paintDevice26();syncStudyControls26()}}
}
$('deviceStudyGenerate26').onclick=generateStudy26;$('deviceStudyExam26').onclick=generateStudyExam26;$('deviceStudyExport26').onclick=()=>{let r=studyResult26||{title:studyTitle26,model:'',summary:[],questions:[]};if(!studyResult26&&!studyExamResult26)return;let lines=['# BILVION · Cihaz içi çalışma taslağı',r.title,'Model: '+r.model,'Öğrenme amaçlı taslak; kaynakla kontrol et.','','## Özet',...r.summary.flatMap(x=>['- '+x.text,'  Kaynak: '+(x.page?'PDF s. '+x.page+' · ':'')+x.evidence]),'','## Sorular',...r.questions.flatMap(x=>['- '+x.text,'  Kaynak cevabı: '+(x.page?'PDF s. '+x.page+' · ':'')+x.evidence])];if(studyExamResult26){const q=studyExamResult26;lines.push('','## Klinik soru',q.question,...q.options.map((o,i)=>(i+1)+'. '+o),'Doğru cevap: '+q.correctAnswer,'Açıklama: '+q.explanation,'Kanıt: '+(q.page?'PDF s. '+q.page+' · ':'')+q.evidence)}download('bilvion-yerel-kaynak-'+day()+'.md',lines.join('\n'),'text/markdown;charset=utf-8')};

function syncBookletLocalAI26(){const b=$('bookletLocalAI26');if(b)b.disabled=!deviceIsReady26()||!!deviceOp26||deviceBusyVoice26()||!!bookletReading8;const s=$('bookletLocalAIStatus26');if(s&&!deviceOp26)s.textContent=deviceIsReady26()?'Yerel model hazır · En fazla 5 kaynak bölümü işlenir. Kaynak metni cihazından çıkmaz.':'Önce Cihaz İçi AI bölümünden WebGPU modelini yükle ve yerel testi tamamla.'}
async function generateBookletLocalAI26(){
 const button=$('bookletLocalAI26');if(!deviceIsReady26()||deviceOp26||deviceBusyVoice26()||bookletReading8)return;
 const title=$('bookletTitle7').value.trim()||'Yerel AI çalışma kitapçığı';
 let pages=Array.isArray(bookletPages8)&&bookletPages8.length?bookletPages8.map(p=>({...p})): [{source:title,page:null,text:$('bookletText7').value.trim()}];
 if(!pages.some(p=>String(p.text||'').trim().length>=40))return toast('Önce okunabilir bir PDF/TXT kaynağı yükle.');
 const chunks=[];for(const page of pages){for(const part of D26.sourceChunks(String(page.text||''),1400)){if(part.length<40)continue;chunks.push({source:String(page.source||title),page:Number.isInteger(page.page)?page.page:null,text:part});if(chunks.length>=5)break}if(chunks.length>=5)break}
 if(!chunks.length)return toast('Kaynakta yeterli metin bulunamadı.');
 const prior=button.textContent,job=++deviceJob26;deviceOp26='booklet';deviceProgress26=0;deviceText26='Kitapçık için kaynak bölümleri hazırlanıyor…';button.disabled=true;button.textContent='Kitapçık hazırlanıyor…';paintDevice26();syncDeviceControls26();
 try{
  const results=[];
  for(let i=0;i<chunks.length;i++){
   if(job!==deviceJob26)throw Error('İşlem durduruldu.');
   const page=chunks[i],prepared=Number.isInteger(page.page)?D26.studyBuildPages([{page:page.page,text:page.text}],page.source):D26.studyBuild(page.text,page.source);
   deviceText26='Yerel AI kitapçık bölümü '+(i+1)+' / '+chunks.length+' hazırlanıyor…';deviceProgress26=i/chunks.length;const status=$('bookletLocalAIStatus26');if(status)status.textContent=deviceText26;paintDevice26();
   const response=await rpcDevice26('chat',{messages:prepared.messages,schema:prepared.schema,maxTokens:prepared.maxTokens},180000);
   if(job!==deviceJob26)throw Error('İşlem durduruldu.');
   results.push(D26.studyValidate(response,prepared));
  }
  const sections=D26.studyToBookletSections(results),engine=await engine8();
  const basePages=chunks.map(p=>({source:p.source||title,page:Number.isInteger(p.page)?p.page:null,text:p.text}));
  const base=engine.generateBooklet(basePages,{title,summaryCount:8,questionCount:8,format:'open',optionCount:4});
  if(job!==deviceJob26)return;
  booklet7={...base,id:uid(),...sections,ai:true,aiMode:'on-device',aiSections:results.length,sourceCitations:true};
  renderBooklet8();deviceText26='Yerel AI kitapçığı hazır. Kaynak sayfalarını ve her maddeyi orijinal PDF ile karşılaştır.';const status=$('bookletLocalAIStatus26');if(status)status.textContent='Kitapçık hazır · '+sections.summary.length+' özet, '+sections.questions.length+' soru. Kaynaklarla doğrula.';toast(sections.questions.length+' kaynaklı soru ve '+sections.summary.length+' özet maddesi kitapçığa eklendi.');
 }catch(e){if(job===deviceJob26){deviceText26='Yerel kitapçık üretilemedi: '+String(e.message||e).slice(0,220);const status=$('bookletLocalAIStatus26');if(status)status.textContent=deviceText26;studyStatus26(deviceText26)}}
 finally{if(job===deviceJob26){deviceOp26='';button.textContent=prior;paintDevice26();syncDeviceControls26();syncBookletLocalAI26()}}
}
$('bookletLocalAI26').onclick=generateBookletLocalAI26;
syncStudyControls26();

paintDevice26();
