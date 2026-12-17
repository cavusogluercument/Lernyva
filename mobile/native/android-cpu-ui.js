'use strict';
// Android-only bridge over the existing source/voice RPC protocol.
// Web/PWA keeps its original WebGPU path. Android uses packaged CPU WebAssembly.
(()=>{
 const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 const models={
 small:{id:'Qwen2.5-0.5B-Instruct-Q4_0-GGUF-CPU',size:428730208,desc:'0,5B · 409 MiB',url:'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf'},
 balanced:{id:'Qwen2.5-1.5B-Instruct-Q4_K_M-GGUF-CPU',size:1117320736,desc:'1,5B · 1,04 GiB',url:'https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF/resolve/91cad51170dc346986eccefdc2dd33a9da36ead9/qwen2.5-1.5b-instruct-q4_k_m.gguf'},
 advanced:{id:'Qwen3-1.7B-Q4_K_M-GGUF-CPU',size:1282439264,desc:'1,7B · 1,19 GiB',url:'https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF/resolve/daeb8e2/Qwen3-1.7B-Q4_K_M.gguf'}
 };
 const consent=$('deviceDownloadConsent26'),select=$('deviceModel26'),panel=$('devicePanel26');const meta=()=>models[select.value]||models.small;const approvalKey=()=> 'bilvion-cpu-model-approved-v1'+(select.value==='small'?'':'-'+select.value);
 const input=document.createElement('input');input.type='file';input.id='androidCpuModelFile';input.accept='.gguf,application/octet-stream';input.hidden=true;
 const importBtn=document.createElement('button');importBtn.type='button';importBtn.className='btn';importBtn.id='androidCpuModelImport';importBtn.textContent=tr('GGUF dosyası seç','Choose GGUF file');
 const downloadLink=document.createElement('a');downloadLink.id='androidCpuModelDownload';downloadLink.className='btn';downloadLink.href='https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/9217f5db79a29953eb74d5343926648285ec7e67/qwen2.5-0.5b-instruct-q4_0.gguf';downloadLink.target='_blank';downloadLink.rel='noopener noreferrer';downloadLink.textContent=tr('Model dosyası (409 MiB)','Model file (409 MiB)');
 const label=panel.querySelector('.device-choice26 label');label.hidden=false;label.replaceChildren(document.createTextNode(tr('Model seçimi','Model choice')),select);
 select.replaceChildren(new Option(tr('Dengeli · Qwen 1,5B (1,04 GiB)','Balanced · Qwen 1.5B (1.04 GiB)'),'balanced'),new Option(tr('Hafif · Qwen 0,5B (409 MiB)','Light · Qwen 0.5B (409 MiB)'),'small'),new Option(tr('Gelişmiş · Qwen3 1,7B (1,19 GiB) · deneysel','Advanced · Qwen3 1.7B (1.19 GiB) · experimental'),'advanced'));try{select.value=localStorage.getItem('bilvion-cpu-choice')||(localStorage.getItem('bilvion-cpu-model-approved-v1')==='1'?'small':'balanced')}catch{select.value='small'}if(!select.value)select.value='small';
 panel.querySelector('.eyebrow')?.remove();
 panel.querySelector('h2').textContent=tr('Yerel AI kurulumu','Local AI setup');
 const paragraphs=[...panel.querySelectorAll(':scope > p.muted')];
 if(paragraphs[1])paragraphs[1].textContent=tr('Bir kez model indir. Büyük modeller daha çok bellek ve süre ister. Soruların cihazında kalır.','Download once. Balanced requires more memory and time. Questions stay on your device.');
 if(paragraphs[2])paragraphs[2].textContent=tr('Bütün modeller hatalı cevap verebilir. Büyük model daha yavaştır; ders kaynağına dayalı çalışma önerilir.','All models can be wrong. The larger model needs more resources; source-grounded study is recommended.');
 consent.parentElement.replaceChildren(consent,document.createTextNode(tr(' Modeli indirmeyi veya seçili dosyadan yüklemeyi onaylıyorum.',' I agree to download or load the selected model.')));
 const controls=$('deviceLoad26').parentElement;controls.append(input,importBtn,downloadLink);
 // Open link through browser only on explicit click, not on setup.
 downloadLink.addEventListener('click',e=>{e.preventDefault();window.open(downloadLink.href,'_blank','noopener,noreferrer');});
 let selectedFile=null,stage='';
 
 try{consent.checked=localStorage.getItem(approvalKey())==='1'}catch{}
 deviceSupported26=()=>!!(typeof Worker==='function'&&typeof WebAssembly==='object'&&navigator.storage?.getDirectory);
 syncDeviceControls26=function(){
  const busy=!!deviceOp26||deviceBusyVoice26(),ready=deviceIsReady26();
  $('deviceLoad26').disabled=busy||ready||!deviceSupported26()||!consent.checked;
  $('deviceCancel26').hidden=!deviceOp26&&!(devicePending26&&voiceBusy23);
  $('deviceRelease26').disabled=!deviceWorker26||busy;
  $('deviceCache26').disabled=busy||!deviceSupported26();
  $('deviceDelete26').disabled=busy||!deviceSupported26();
  select.disabled=busy;consent.disabled=!!deviceOp26;importBtn.disabled=busy||!deviceSupported26();
  if(typeof syncStudyControls26==='function')syncStudyControls26();
 };
 paintDevice26=function(){
  const ready=deviceIsReady26(),supported=deviceSupported26();
  $('deviceSupport26').textContent=supported?tr('İşlemci modu · WebGPU gerekmez.','CPU mode · WebGPU not required.'):tr('Bu WebView CPU model depolamasını desteklemiyor. Android System WebView güncelle veya kaynak analizini kullan.','This WebView lacks CPU model storage support. Update Android System WebView or use source analysis.');
  $('deviceBadge26').textContent=ready?tr('Model hazır','Model ready'):deviceOp26?tr('İşlem sürüyor','Working'):tr('Kurulum gerekli','Setup required');
  $('deviceMemory26').textContent=(select.value==='advanced'?'Qwen3':'Qwen 2.5')+' · '+meta().desc+' · CPU';downloadLink.href=meta().url;downloadLink.textContent=tr('Model dosyası','Model file')+' · '+meta().desc;
  $('deviceLoad26').textContent=selectedFile?tr('Seçili modeli kur','Install selected model'):tr('Modeli indir / hazırla','Download / prepare model');
  $('deviceProgress26').hidden=!deviceOp26;$('deviceProgressFill26').style.width=Math.round(deviceProgress26*100)+'%';
  const phase=({download:tr('İndirme başlatılıyor','Starting download'),transfer:tr('Dosya doğrulanıyor ve kaydediliyor','Verifying and saving file'),verify:tr('Yerel dosya doğrulanıyor','Verifying local file'),load:tr('CPU motoru belleğe yükleniyor','Loading CPU engine'),generate:tr('Yerel üretim','Local generation'),ready:tr('Model yüklendi','Model loaded')})[stage]||tr('Yerel işlem','Local operation');
  $('deviceProgressText26').textContent=phase+' · %'+Math.round(deviceProgress26*100);
  $('deviceStatus26').textContent=deviceText26;syncDeviceControls26();
  $('voiceDeviceOption26').disabled=!ready;updateVoiceSetup23();updateVoiceControls23();
 };
 workerDevice26=function(){
  if(deviceWorker26)return deviceWorker26;
  const worker=new Worker('/android-cpu-worker.mjs',{type:'module'});deviceWorker26=worker;
  worker.onmessage=e=>{
   if(deviceWorker26!==worker)return;const m=e.data,p=devicePending26;if(!p||m?.rid!==p.rid)return;
   if(m.event==='progress'){stage=m.stage;deviceProgress26=Math.max(0,Math.min(1,Number(m.progress)||0));paintDevice26();return}
   devicePending26=null;clearTimeout(p.timer);syncDeviceControls26();
   if(m.ok===true)p.resolve(m.value);else p.reject(Error(typeof m.error==='string'?m.error.slice(0,380):tr('CPU model yanıtı alınamadı.','CPU model response failed.')));
  };
  worker.onerror=()=>{if(deviceWorker26===worker)terminateDevice26(tr('CPU çalışma zamanı açılamadı. WebView bileşenini güncelle; kaynak analizi kullanılabilir.','CPU runtime could not start. Update WebView; source analysis remains available.'))};
  worker.onmessageerror=()=>{if(deviceWorker26===worker)terminateDevice26(tr('CPU model mesajı okunamadı.','CPU model message could not be read.'))};
  return worker;
 };
 loadDevice26=async function(){
  if(!deviceSupported26()||!consent.checked||deviceOp26||deviceBusyVoice26())return;
  const id=meta().id,file=selectedFile;selectedFile=null;input.value='';
  const job=++deviceJob26;deviceOp26='load';deviceVerified26=false;deviceProgress26=0;stage='verify';
  deviceText26=tr('Model dosyası kontrol ediliyor…','Checking model file…');paintDevice26();
  try{
   const r=await rpcDevice26('load',{model:id,file},1200000);
   if(job!==deviceJob26)return;if(r?.model!==id||r?.backend!=='cpu-wasm')throw Error('Beklenmeyen model motoru.');
   deviceLoaded26=id;deviceProgress26=1;stage='generate';deviceText26=tr('CPU modeli yüklendi. Yerel üretim testi yapılıyor…','CPU model loaded. Testing local generation…');paintDevice26();
   const test=await rpcDevice26('chat',{messages:[{role:'system',content:'Return the requested JSON only.'},{role:'user',content:'Set ok to true.'}],schema:{type:'object',properties:{ok:{type:'boolean',enum:[true]}},required:['ok']},maxTokens:40},180000);
   if(job!==deviceJob26)return;
   if(JSON.parse(test.text).ok!==true||test.model!==id)throw Error('CPU üretimi doğrulanamadı.');
   deviceVerified26=true;deviceOp26='';stage='ready';try{localStorage.setItem(approvalKey(),'1')}catch{}deviceText26=r.temporary?tr('Model hazır (geçici dosya). Önbellek alanı yetersiz; yeniden açarken dosyayı seç.','Model ready (temporary file). Cache space insufficient; select the file again on restart.'):tr('Hazır! Modelin CPU üretim testi geçti. İnternet olmadan kullanabilirsin.','Ready! CPU generation passed. You can now use the model offline.');
   if(!v23.active){$('voiceEngine23').value='auto';voiceEngineTouched23=true}
   paintDevice26();toast(tr('Yerel AI hazır.','Local AI ready.'));
  }catch(e){if(job===deviceJob26)terminateDevice26(tr('Model hazırlanamadı: ','Model setup failed: ')+String(e.message||e).slice(0,290));}
 };
 checkDeviceCache26=async function(remove=false){
  if(deviceOp26||deviceBusyVoice26()||!deviceSupported26())return;
  if(remove&&!confirm(tr('Yalnızca CPU model dosyası kaldırılacak; çalışma kayıtların korunur. Devam edilsin mi?','Only the CPU model file will be removed; your study records stay. Continue?')))return;
  const id=meta().id;const job=++deviceJob26;deviceOp26=remove?'delete':'cache';deviceProgress26=0;stage='verify';paintDevice26();
  try{const r=await rpcDevice26(remove?'delete':'cache',{model:id},120000);if(job!==deviceJob26)return;
   if(remove){deviceLoaded26='';deviceVerified26=false;consent.checked=false;try{localStorage.removeItem(approvalKey())}catch{}deviceText26=tr('Model dosyası kaldırıldı. Çalışma kayıtların korundu.','Model removed. Study records preserved.')}
   else deviceText26=r.cached?tr('Model dosyası mevcut. Hazırlarken SHA-256 doğrulanacak.','Model file is present. SHA-256 will be verified on load.'):tr('Model dosyası henüz cihazda yok.','Model file is not on device yet.');
  }catch(e){if(job===deviceJob26)deviceText26=String(e.message||e).slice(0,230)}
  finally{if(job===deviceJob26){deviceOp26='';paintDevice26()}}
 };
 const oldReply=deviceReply26;
 deviceReply26=async(...args)=>({...await oldReply(...args),model:deviceLoaded26});
 $('deviceLoad26').onclick=loadDevice26;$('deviceCache26').onclick=()=>checkDeviceCache26(false);$('deviceDelete26').onclick=()=>checkDeviceCache26(true);consent.onchange=()=>{if(!consent.checked){try{localStorage.removeItem(approvalKey())}catch{}}paintDevice26()};
 select.onchange=()=>{selectedFile=null;input.value='';if(deviceWorker26)terminateDevice26(tr('Model seçimi değişti. Seçili modeli hazırla.','Model selection changed. Prepare selected model.'));try{localStorage.setItem('bilvion-cpu-choice',select.value);consent.checked=localStorage.getItem(approvalKey())==='1'}catch{consent.checked=false}paintDevice26()};
 importBtn.onclick=()=>input.click();
 input.onchange=()=>{const f=input.files?.[0];if(!f)return;if(f.size!==meta().size){selectedFile=null;input.value='';deviceText26=tr('Dosya boyutu seçilen modele uymuyor.','File size does not match selected model.');paintDevice26();return}selectedFile=f;deviceText26=tr('Dosya seçildi. Onay kutusunu işaretle ve modeli kur.','File selected. Check consent and install the model.');paintDevice26()};
 deviceText26=tr('İlk kurulumda modeli indir veya GGUF dosyasını seç. İşlemciyle çalışır; GPU testi gerekmez.','Download the model on first setup or select the GGUF file. It runs on CPU; no GPU test required.');
 paintDevice26();
})();
