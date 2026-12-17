import {normalizeInk,inkKey,paintInk,eraseNear,dbGet,dbAll,dbWrite,dbRemove,buildCoach,PAPER_KINDS,INK_COLORS} from './android-workspace-core.mjs';
import {localStudy} from './android-ai-core.mjs';
const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',txt='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
const button=(txt,fn,cls='btn')=>{let b=el('button',cls,txt);b.type='button';b.onclick=fn;return b};
const status=()=>{const n=el('p','workspace-status muted');n.setAttribute('role','status');return n;};
const field=(label,input)=>{const l=el('label','workspace-field');l.append(el('span','',label),input);return l};
const saveBlob=(blob,name)=>{const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)};
const png=(canvas,name)=>canvas.toBlob(blob=>{if(blob)saveBlob(blob,name)},'image/png');
const uid17=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
function paper(ctx,kind,w,h){ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#d8dce2';ctx.fillStyle='#c5ccd7';ctx.lineWidth=1;const step=Math.max(20,w/25);
 if(kind==='lined'||kind==='grid'){ctx.beginPath();for(let y=step;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y)}if(kind==='grid')for(let x=step;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h)}ctx.stroke();}
 if(kind==='dots')for(let y=step;y<h;y+=step)for(let x=step;x<w;x+=step){ctx.beginPath();ctx.arc(x,y,1.7,0,Math.PI*2);ctx.fill()}
}
function makeInk(canvas,output,{pdf=false,onPaper=()=>{}}={}){
 const tools=el('div','workspace-ink-tools'),msg=status(),color=el('select','field'),width=el('select','field');
 for(const [i,v] of INK_COLORS.entries()){const names=['Mürekkep','Mavi','Kırmızı','Yeşil','Altın','Mor','Sarı'];const en=['Ink','Blue','Red','Green','Gold','Purple','Yellow'];color.append(new Option(tr(names[i],en[i]),v));}
 for(const [v,a,b] of [['.003','İnce','Thin'],['.006','Orta','Medium'],['.012','Kalın','Bold']])width.append(new Option(tr(a,b),v));width.value='.006';
 let record=null,stroke=null,tool=pdf?'read':'pen',token=0,undo=[],redo=[],prior=null,pointer=null,chain=Promise.resolve(),pending=new Map(),failures=new Set(),loading=false;
 const ctx=canvas.getContext('2d'),draw=()=>{paintInk(ctx,record?.strokes||[],canvas.width,canvas.height);if(stroke)paintInk(ctx,[...(record?.strokes||[]),stroke],canvas.width,canvas.height);};
 const toolButtons={};
 const choose=v=>{tool=v;canvas.dataset.inkTool=v;for(const [id,b] of Object.entries(toolButtons))b.setAttribute('aria-pressed',String(id===v));};
 for(const [id,a,b] of [['read','Oku','Read'],['pen','Kalem','Pen'],['highlight','Fosforlu','Highlight'],['erase','Silgi','Eraser']]){if(id==='read'&&!pdf)continue;const bttn=button(tr(a,b),()=>choose(id),'btn workspace-tool');toolButtons[id]=bttn;tools.append(bttn);}
 const commit=()=>{if(!record)return;const value=normalizeInk({...record,updated:Date.now()});if(!value){msg.textContent=tr('Sayfa çizim sınırı aşıldı.','Page ink limit reached.');return;}record=value;pending.set(value.id,value);msg.textContent=tr('Kaydediliyor…','Saving…');chain=chain.catch(()=>{}).then(async()=>{try{await dbWrite('ink',value);if(pending.get(value.id)===value)pending.delete(value.id);failures.delete(value.id);if(record?.id===value.id)msg.textContent=tr('Çizim cihazına kaydedildi.','Ink saved on device.')}catch{failures.add(value.id);if(record?.id===value.id)msg.textContent=tr('Kaydedilemedi. Ekrandaki çizim korunuyor; PNG veya yedek indir.','Not saved. Ink stays in memory; export PNG or backup.')}});};
 const remember=()=>{undo.push(record.strokes);if(undo.length>25)undo.shift();redo=[];};
 const apply=list=>{record={...record,strokes:list};draw();commit()};
 tools.append(field(tr('Renk','Color'),color),field(tr('Kalınlık','Width'),width),button(tr('Geri al','Undo'),()=>{if(!record||!undo.length)return;redo.push(record.strokes);apply(undo.pop())}),button(tr('Yinele','Redo'),()=>{if(!record||!redo.length)return;undo.push(record.strokes);apply(redo.pop())}),button(tr('Sayfayı temizle','Clear page'),()=>{if(record&&confirm(tr('Yalnız bu sayfanın çizimleri silinsin mi?','Clear the ink from this page only?'))){remember();apply([])}}),msg);
 const position=e=>{const r=canvas.getBoundingClientRect();return [Math.min(1,Math.max(0,(e.clientX-r.left)/Math.max(1,r.width))),Math.min(1,Math.max(0,(e.clientY-r.top)/Math.max(1,r.height)))];};
 canvas.addEventListener('pointerdown',e=>{if(!record||loading||tool==='read'||pointer!==null||e.button!==0)return;e.preventDefault();if(record.strokes.length>=600&&tool!=='erase'){msg.textContent=tr('Sayfa çizim sınırına ulaşıldı.','Page ink limit reached.');return;}pointer=e.pointerId;canvas.setPointerCapture(pointer);prior=record.strokes;
  const p=position(e);if(tool==='erase')record={...record,strokes:eraseNear(record.strokes,p)};else stroke={kind:tool,color:tool==='highlight'&&color.value===INK_COLORS[0]?'#f4c84d':color.value,width:tool==='highlight'?.025:Number(width.value),points:[p]};draw();});
 canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!record)return;e.preventDefault();const p=position(e);if(tool==='erase')record={...record,strokes:eraseNear(record.strokes,p)};else if(stroke&&stroke.points.length<1000){const old=stroke.points.at(-1);if(Math.hypot(old[0]-p[0],old[1]-p[1])>.0007)stroke.points.push(p);}draw();});
 function finish(e,cancel=false){if(pointer!==e.pointerId)return;pointer=null;if(cancel){if(record&&prior)record={...record,strokes:prior};stroke=null;prior=null;draw();return}if(!record)return;
  if(stroke){record={...record,strokes:[...record.strokes,stroke]};stroke=null;}if(prior){undo.push(prior);if(undo.length>25)undo.shift();redo=[]}prior=null;draw();commit();}
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));
 async function load(id){
  if(record?.id===id&&!loading)return;const job=++token;loading=true;record=null;stroke=null;pointer=null;prior=null;undo=[];redo=[];draw();if(!id){loading=false;return;}
  try{const saved=pending.get(id)||await dbGet('ink',id);if(job!==token)return;record=normalizeInk(saved)||{id,paper:'plain',strokes:[],updated:Date.now()};onPaper(record.paper);draw();msg.textContent=failures.has(id)?tr('Önceki kayıt başarısız; yedek indir.','Previous save failed; export a backup.'):tr('Bu sayfada çizim yapabilirsin.','Ready to draw on this page.');}
  catch{if(job===token)msg.textContent=tr('Çizim deposu açılamadı.','Ink storage unavailable.')}finally{if(job===token)loading=false;}
 }
 choose(tool);return{tools,msg,load,draw,get id(){return record?.id},get paper(){return record?.paper||'plain'},get pending(){return [...pending.values()]},setPaper(k){if(record&&PAPER_KINDS.includes(k)){record={...record,paper:k};onPaper(k);commit();}},get canDraw(){return !!record&&!loading}};
}
// PDF ink is stored by stable resource id and page; the source PDF is never rewritten.
const pdf=$('atlasCanvas18'),pdfPaper=$('atlasPaper18');
const pdfWrap=el('div','workspace-pdf-stage'),pdfInk=el('canvas','workspace-pdf-ink');pdfInk.setAttribute('aria-label',tr('PDF çizim katmanı','PDF ink layer'));
pdf.replaceWith(pdfWrap);pdfWrap.append(pdf,pdfInk);const pdfEditor=makeInk(pdfInk,status(),{pdf:true});
const pdfToolbar=el('details','workspace-ink-panel');pdfToolbar.id='androidPdfInk';pdfToolbar.append(el('summary','',tr('Kalem ve fosforlu işaretleme','Pen and highlights')),pdfEditor.tools,button(tr('İşaretli sayfayı PNG indir','Export annotated page PNG'),()=>{if(!pdfEditor.canDraw||!reading18?.rendered)return;const c=el('canvas');c.width=pdf.width;c.height=pdf.height;const x=c.getContext('2d');x.drawImage(pdf,0,0);x.drawImage(pdfInk,0,0,c.width,c.height);png(c,'Bilvion-PDF-sayfa-'+reading18.page+'.png')}));
pdfPaper.before(pdfToolbar);
let lastPdfKey=null;
function syncPdf(){
 const ready=reading18?.kind==='pdf'&&reading18.rendered&&!pdf.classList.contains('hidden')&&pdf.width>0&&pdf.height>0;
 pdfWrap.hidden=!ready;pdfToolbar.hidden=!ready;
 if(!ready){if(lastPdfKey){lastPdfKey=null;pdfEditor.load(null)}return}
 pdfWrap.style.width=pdf.style.width||'100%';if(pdfInk.width!==pdf.width||pdfInk.height!==pdf.height){pdfInk.width=pdf.width;pdfInk.height=pdf.height;pdfEditor.draw();}
 const key=inkKey('pdf',reading18.resource.id,reading18.page);if(key!==lastPdfKey){lastPdfKey=key;pdfEditor.load(key)}
}
new MutationObserver(syncPdf).observe(pdf,{attributes:true,attributeFilter:['class','style','width','height']});
new MutationObserver(syncPdf).observe($('atlasStatus18'),{childList:true,subtree:true,characterData:true});syncPdf();
// Each existing notebook can include independent numbered handwriting pages.
const notePanel=el('details','card workspace-notepad');notePanel.id='androidHandwriting';notePanel.append(el('summary','',tr('El yazısı defteri','Handwriting notebook')));
const noteInfo=status(),notePage=el('input','field');notePage.type='number';notePage.min=1;notePage.max=100;notePage.value=1;
const template=el('select','field');for(const [k,a,b] of [['plain','Boş','Plain'],['lined','Çizgili','Lined'],['grid','Kareli','Grid'],['dots','Noktalı','Dots']])template.append(new Option(tr(a,b),k));
const noteStage=el('div','workspace-note-stage'),base=el('canvas','workspace-note-paper'),noteInk=el('canvas','workspace-note-ink');base.width=noteInk.width=1100;base.height=noteInk.height=1500;noteInk.setAttribute('aria-label',tr('El yazısı sayfası','Handwriting page'));noteStage.append(base,noteInk);
const noteEditor=makeInk(noteInk,noteInfo,{onPaper:k=>{template.value=k;paper(base.getContext('2d'),k,base.width,base.height)}});
function currentNote(){return selectedNote6();}
let currentNoteId=null;
function setNotePage(n){notePage.value=String(Math.max(1,Math.min(100,Math.round(Number(n)||1))));const item=currentNote();noteInfo.textContent=item?item.title:tr('Önce bir ders notu seç veya oluştur.','Choose or create a study note first.');noteStage.hidden=!item;noteEditor.tools.hidden=!item;noteEditor.load(item?inkKey('note',item.id,notePage.value):null);}
notePage.onchange=()=>setNotePage(notePage.value);
template.onchange=()=>noteEditor.setPaper(template.value);
notePanel.append(noteInfo,el('div','workspace-note-nav'),noteEditor.tools,noteStage,button(tr('El yazısı sayfasını PNG indir','Export handwritten page PNG'),()=>{if(!noteEditor.canDraw)return;const c=el('canvas');c.width=base.width;c.height=base.height;c.getContext('2d').drawImage(base,0,0);c.getContext('2d').drawImage(noteInk,0,0);png(c,'Bilvion-defter-'+notePage.value+'.png')}));
notePanel.querySelector('.workspace-note-nav').append(button('‹',()=>setNotePage(Number(notePage.value)-1)),field(tr('Sayfa','Page'),notePage),button('›',()=>setNotePage(Number(notePage.value)+1)),field(tr('Kağıt','Paper'),template));
$('notebookBody').after(notePanel);
function refreshNote(){const id=currentNote()?.id||null;if(id!==currentNoteId){currentNoteId=id;setNotePage(1);}}
new MutationObserver(refreshNote).observe($('notebookList'),{childList:true,subtree:true});notePanel.ontoggle=()=>{if(notePanel.open){refreshNote();setNotePage(notePage.value)}};refreshNote();
const backup=el('details','card workspace-ink-backup');backup.id='androidInkBackup';backup.append(el('summary','',tr('Çizim yedeği','Ink backup')));
const backupMsg=status(),importInk=el('input');importInk.type='file';importInk.accept='.json,application/json';importInk.hidden=true;
backup.append(button(tr('Çizimleri dışa aktar','Export all ink'),async()=>{try{const map=new Map((await dbAll('ink')).map(x=>[x.id,x]));for(const v of [...pdfEditor.pending,...noteEditor.pending])map.set(v.id,v);saveBlob(new Blob([JSON.stringify({format:'bilvion-ink-17',records:[...map.values()]})],{type:'application/json'}),'Bilvion-cizim-yedegi.json');}catch{backupMsg.textContent=tr('Yedek alınamadı.','Could not export backup.')}}),button(tr('Çizim yedeği içe aktar','Import ink backup'),()=>importInk.click()),importInk,backupMsg);
importInk.onchange=async()=>{const f=importInk.files?.[0];importInk.value='';if(!f)return;try{if(f.size>30*1024*1024)throw Error();const raw=JSON.parse(await f.text());if(raw.format!=='bilvion-ink-17'||!Array.isArray(raw.records)||raw.records.length>2000)throw Error();const list=raw.records.map(normalizeInk);if(list.some(x=>!x))throw Error();let count=0;for(const v of list){if(await dbGet('ink',v.id)||pdfEditor.pending.some(x=>x.id===v.id)||noteEditor.pending.some(x=>x.id===v.id))continue;await dbWrite('ink',v);count++}backupMsg.textContent=tr(count+' yeni çizim sayfası eklendi; mevcut sayfalar korunuyor.',count+' ink pages imported; existing pages preserved.')}catch{backupMsg.textContent=tr('Yedek açılamadı veya kısmen aktarıldı. Mevcut sayfalar silinmedi.','Backup invalid or partially imported. Existing pages were not deleted.')}};
notePanel.after(backup);
// Lectures: independent audio segments, durable on-device storage, explicit upload consent.
const lecturePanel=el('details','card workspace-lecture');lecturePanel.id='androidLectures';
lecturePanel.append(el('summary','',tr('Ders kaydı ve akıllı notlar','Lecture recording & smart notes')),el('p','muted',tr('İzinli dersleri kaydet. Sesler cihazda kalır; bulut transkripsiyonu isteğe bağlıdır. Kayıt sırasında uygulamayı açık tut.','Record only with permission. Audio stays on device; cloud transcription is optional. Keep the app open while recording.')));
const lectureTitle=el('input','field');lectureTitle.maxLength=100;lectureTitle.placeholder=tr('Ders adı','Lecture title');
const lectureSelect=el('select','field'),lectureMsg=status(),segmentsBox=el('div','workspace-segments'),transcript=el('textarea','field'),notes=el('textarea','field'),consent=el('input');transcript.rows=7;transcript.maxLength=200000;notes.rows=8;notes.maxLength=200000;consent.type='checkbox';
const fileInput=el('input');fileInput.type='file';fileInput.accept='audio/*,video/webm';fileInput.multiple=true;fileInput.hidden=true;
let activeLecture=null,session=null,lectureBusy=false,selectToken=0,playingAudio=null,playingUrl=null;
const limit=12*1024*1024,segmentMs=180000,maxDuration=60*60000;
const sayLecture=(a,b)=>lectureMsg.textContent=tr(a,b);
async function lectureList(id){
 const all=(await dbAll('lectures')).sort((a,b)=>b.updated-a.updated);lectureSelect.replaceChildren(new Option(tr('Kayıt seç','Choose recording'),''),...all.map(x=>new Option(x.title,x.id)));lectureSelect.value=id||activeLecture?.id||'';await selectLecture();
}
async function selectLecture(){
 const token=++selectToken,id=lectureSelect.value;const item=id?await dbGet('lectures',id):null;if(token!==selectToken)return;
 activeLecture=item||null;transcript.value=item?.transcript||'';notes.value=item?.notes||'';await renderSegments();switchLectureControls();
}
async function newLecture(){
 if(activeLecture&&(transcript.value!==activeLecture.transcript||notes.value!==activeLecture.notes)&&!confirm(tr('Kaydedilmemiş düzenlemeleri bırakmak istiyor musun?','Discard unsaved edits?')))return;
 const title=lectureTitle.value.trim();if(!title){sayLecture('Önce ders adı yaz.','Enter a lecture title first.');return}
 const item={id:uid17(),title,created:Date.now(),updated:Date.now(),transcript:'',notes:''};await dbWrite('lectures',item);lectureTitle.value='';await lectureList(item.id);sayLecture('Ders kaydı oluşturuldu.','Lecture created.');
}
async function renderSegments(){
 const id=activeLecture?.id;if(playingAudio){playingAudio.pause();playingAudio=null;}if(playingUrl){URL.revokeObjectURL(playingUrl);playingUrl=null;}if(!id){segmentsBox.replaceChildren();return}
 const rows=(await dbAll('audio')).filter(x=>x.lectureId===id).sort((a,b)=>a.created-b.created);if(activeLecture?.id!==id)return;
 segmentsBox.replaceChildren(el('p','muted',tr(rows.length+' ses bölümü · '+Math.round(rows.reduce((a,x)=>a+x.blob.size,0)/1024/1024*10)/10+' MB',rows.length+' audio segments')));
 rows.forEach((s,i)=>{const r=el('div','workspace-segment');r.append(el('span','',tr('Bölüm ','Segment ')+(i+1)+(s.transcript?' ✓':'')+' · '+(s.blob.size/1024/1024).toFixed(1)+' MB'),button(tr('Sesi indir','Download audio'),()=>saveBlob(s.blob,activeLecture.title.replace(/[^\p{L}\p{N} _-]/gu,'')+'-'+(i+1)+'.'+(s.type.includes('mp4')?'m4a':s.type.includes('wav')?'wav':s.type.includes('mpeg')?'mp3':s.type.includes('ogg')?'ogg':'webm'))));r.append(button(tr('Dinle','Play'),()=>{if(playingAudio){playingAudio.pause();playingAudio.remove();}if(playingUrl)URL.revokeObjectURL(playingUrl);playingUrl=URL.createObjectURL(s.blob);playingAudio=el('audio');playingAudio.controls=true;playingAudio.src=playingUrl;r.append(playingAudio);playingAudio.play().catch(()=>{})}));segmentsBox.append(r)});
}
function switchLectureControls(){const busy=!!session||lectureBusy;lectureSelect.disabled=busy;create.disabled=busy;record.disabled=busy||!activeLecture;stop.disabled=!session;importButton.disabled=busy||!activeLecture;convert.disabled=busy||!activeLecture;removeLecture.disabled=busy||!activeLecture;}
async function storeAudio(id,blob,type,duration){
 if(!blob.size||blob.size>limit)throw Error(tr('Ses bölümü 12 MB sınırını aştı.','Audio segment exceeds 12 MB.'));
 await dbWrite('audio',{id:uid17(),lectureId:id,blob,type,created:Date.now(),duration,transcript:''});await renderSegments();
}
function stopRecording(){if(!session)return;session.stop=true;clearTimeout(session.timer);if(session.rec?.state==='recording')session.rec.stop();else if(!session.rec){session.stream?.getTracks().forEach(t=>t.stop());session=null;switchLectureControls()}}
async function finishSession(s){if(session!==s)return;clearTimeout(s.timer);s.stream.getTracks().forEach(t=>t.stop());session=null;switchLectureControls();}
async function startRecording(){
 if(!activeLecture||session||lectureBusy)return;
 if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder){sayLecture('Bu cihazda mikrofon kaydı desteklenmiyor. Ses dosyası ekleyebilirsin.','Recording unavailable. Import audio instead.');return}
 if(!confirm(tr('Dersi kaydetmek için konuşmacıların izninin olduğunu onaylıyor musun?','Confirm that you have permission to record the speakers.')))return;
 lectureBusy=true;switchLectureControls();
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(document.hidden){stream.getTracks().forEach(t=>t.stop());return}const s={stream,id:activeLecture.id,started:Date.now(),stop:false,timer:null,rec:null};session=s;
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  function next(){
   if(s.stop||Date.now()-s.started>=maxDuration){finishSession(s);return}
   try{
    const rec=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:64000}:undefined);s.rec=rec;const chunks=[],started=Date.now();rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onerror=()=>{s.stop=true;clearTimeout(s.timer);if(rec.state!=='inactive')rec.stop();else finishSession(s);sayLecture('Mikrofon kaydında hata. Önceki bölümler korunur.','Recording error. Earlier segments remain saved.')};
    rec.onstop=async()=>{clearTimeout(s.timer);try{const type=rec.mimeType.split(';')[0]||'audio/webm';await storeAudio(s.id,new Blob(chunks,{type}),type,Date.now()-started);if(!s.stop&&Date.now()-s.started<maxDuration){next();return}sayLecture('Kayıt tamamlandı.','Recording saved.')}catch(e){s.stop=true;lectureMsg.textContent=String(e.message||e)}finally{if(s.stop||Date.now()-s.started>=maxDuration)await finishSession(s)}};
    rec.start(1000);s.timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},Math.min(segmentMs,maxDuration-(Date.now()-s.started)));sayLecture('● Ders kaydediliyor · en çok 60 dk','● Recording lecture · up to 60 min');
   }catch(e){finishSession(s);sayLecture('Kayıt başlatılamadı.','Recording could not start.')}
  }
  next();
 }catch{sayLecture('Mikrofon açılamadı. Android izinlerini kontrol et veya dosya ekle.','Microphone unavailable. Check permissions or import audio.')}finally{lectureBusy=false;switchLectureControls()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRecording()});window.addEventListener('pagehide',stopRecording);const app17=globalThis.Capacitor?.Plugins?.App;if(app17?.addListener)Promise.resolve(app17.addListener('appStateChange',v=>{if(!v.isActive)stopRecording()})).catch(()=>{});
async function persistLecture(){if(!activeLecture)return false;const updated={...activeLecture,transcript:transcript.value,notes:notes.value,updated:Date.now()};await dbWrite('lectures',updated);activeLecture=updated;return true}
const create=button(tr('Yeni ders kaydı','New lecture'),()=>newLecture().catch(()=>sayLecture('Kayıt oluşturulamadı.','Could not create recording.')),'btn primary');
const record=button(tr('Mikrofonu başlat','Start recording'),startRecording,'btn primary'),stop=button(tr('Kaydı bitir','Stop recording'),stopRecording),importButton=button(tr('Ses dosyaları ekle','Import audio files'),()=>fileInput.click());
fileInput.onchange=async()=>{const files=[...fileInput.files];fileInput.value='';if(!activeLecture||!files.length)return;lectureBusy=true;switchLectureControls();try{for(const f of files){if(!/^(audio\/(webm|mp4|mpeg|wav|x-wav|ogg|m4a|x-m4a)|video\/webm)$/.test(f.type))throw Error(tr('Desteklenmeyen dosya türü.','Unsupported audio type.'));await storeAudio(activeLecture.id,f,f.type,0)}sayLecture('Ses bölümleri kaydedildi.','Audio saved.')}catch(e){lectureMsg.textContent=String(e.message||e)}finally{lectureBusy=false;switchLectureControls()}};
const convert=button(tr('İzin ver ve sesleri yazıya çevir','Consent and transcribe'),async()=>{
 if(!activeLecture||!consent.checked){sayLecture('Sesin buluta gönderilmesini onayla.','Consent to cloud audio upload first.');return}
 const gateway=globalThis.BilvionAndroid?.aiGateway;if(!gateway){sayLecture('Bulut transkripsiyonu henüz yapılandırılmadı. Metni elle ekleyebilirsin.','Cloud transcription not configured. Paste a transcript manually.');return}
 lectureBusy=true;switchLectureControls();try{
  const base=gateway.replace(/\/$/,'');const st=await fetch(base+'/status',{signal:AbortSignal.timeout(12000)}).then(r=>r.json());if(!st.audio)throw Error(tr('Bulut ses hizmeti etkin değil.','Cloud audio service not enabled.'));
  const rows=(await dbAll('audio')).filter(x=>x.lectureId===activeLecture.id).sort((a,b)=>a.created-b.created);if(!rows.length)throw Error(tr('Önce ses kaydı ekle.','Add audio first.'));
  for(const [i,s] of rows.entries()){if(s.transcript)continue;if(!consent.checked)throw Error(tr('Onay kaldırıldı.','Consent withdrawn.'));lectureMsg.textContent=tr('Yazıya çevriliyor: ','Transcribing: ')+(i+1)+'/'+rows.length;const r=await fetch(base+'/transcribe',{method:'POST',headers:{'Content-Type':s.type,'X-Bilvion-Consent':'true'},body:s.blob,signal:AbortSignal.timeout(95000)});const v=await r.json();if(!r.ok||typeof v.text!=='string'||!v.text.trim())throw Error(tr('Bulut transkripsiyonu kesildi. Kaydedilmiş bölümler korunur.','Transcription interrupted. Completed segments remain saved.'));s.transcript=v.text;await dbWrite('audio',s);}
  const combined=rows.map((s,i)=>'['+tr('Bölüm ','Segment ')+(i+1)+']\n'+s.transcript).join('\n\n');if(combined.length>200000)throw Error(tr('Metin çok uzun. Bölüm kayıtları korunuyor.','Transcript too long; segment data remains saved.'));
  if(transcript.value.trim()&&transcript.value!==combined&&!confirm(tr('Mevcut metni yeni transkriptle değiştirelim mi?','Replace existing transcript with the new one?')))return;
  transcript.value=combined;await persistLecture();await renderSegments();sayLecture('Transkript hazır. Hataları düzenleyip akıllı not oluştur.','Transcript ready. Review errors and generate notes.');
 }catch(e){lectureMsg.textContent=String(e.message||e);await renderSegments()}finally{lectureBusy=false;switchLectureControls()}
});
const generate=button(tr('Cihazda akıllı not çıkar','Generate smart notes on device'),async()=>{try{
 const source=transcript.value.trim();if(source.length<40)throw Error(tr('En az 40 karakterlik transkript gir.','Enter a transcript of at least 40 characters.'));
 const parts=source.match(/[^]{1,10000}/g)||[],out=[];for(const [i,part] of parts.entries()){if(part.trim().length<40)continue;const result=localStudy({mode:'source',text:part,language:document.documentElement.lang});out.push('## '+tr('Bölüm ','Section ')+(i+1)+'\n'+result.summary.map(x=>'- '+x.text).join('\n')+'\n\n'+tr('Aktif hatırlama','Active recall')+'\n'+result.cards.map(c=>'- '+c.question+' → '+c.answer).join('\n'));}
 if(!out.length)throw Error(tr('Özetlenebilir cümle yok.','No summarizable sentences.'));
 if(notes.value.trim()&&!confirm(tr('Mevcut akıllı notu yeniden oluştur?','Replace existing smart notes?')))return;notes.value=out.join('\n\n');await persistLecture();sayLecture('Kaynağa dayalı özet hazır; doğruluğunu kontrol et.','Source-based notes ready; review them for accuracy.');
 }catch(e){lectureMsg.textContent=String(e.message||e)}});
const removeLecture=button(tr('Bu ders kaydını sil','Delete this lecture'),async()=>{if(!activeLecture||!confirm(tr('Bu dersin sesleri ve transkripti cihazdan silinsin mi?','Delete this lecture audio and transcript from this device?')))return;const id=activeLecture.id;lectureBusy=true;switchLectureControls();try{for(const s of (await dbAll('audio')).filter(x=>x.lectureId===id))await dbRemove('audio',s.id);await dbRemove('lectures',id);activeLecture=null;await lectureList('')}catch{sayLecture('Silme tamamlanamadı.','Deletion incomplete.')}finally{lectureBusy=false;switchLectureControls()}});
lecturePanel.append(field(tr('Ders adı','Lecture name'),lectureTitle),create,field(tr('Ders kayıtlarım','My lecture recordings'),lectureSelect),el('div','workspace-lecture-controls'),segmentsBox,field(tr('Sesin bulut sağlayıcısına işlenmek üzere gönderilmesini kabul ediyorum.','I consent to sending audio to the cloud provider for processing.'),consent),convert,field(tr('Transkript (düzenlenebilir)','Transcript (editable)'),transcript),generate,field(tr('Akıllı ders notu','Smart lecture notes'),notes),button(tr('Metni ve notu kaydet','Save transcript and notes'),()=>persistLecture().then(ok=>sayLecture(ok?'Kaydedildi.':'Önce ders seç.',ok?'Saved.':'Choose a lecture first.')).catch(()=>sayLecture('Kaydedilemedi.','Not saved.'))),button(tr('Ders notunu deftere ekle','Add lecture notes to notebook'),()=>{if(!activeLecture||!notes.value.trim())return;const n={id:uid17(),title:activeLecture.title,subject:'',tags:tr('Ders kaydı','Lecture'),body:notes.value,pinned:false,updated:Date.now()};v6.notes.unshift(n);if(!save6()){v6.notes.shift();return}notebookSelected6=n.id;renderNotebook6();sayLecture('Not defterine eklendi.','Added to notebook.')}),button(tr('Transkript ve notları indir','Export transcript and notes'),()=>{if(activeLecture)saveBlob(new Blob([transcript.value+'\n\n'+notes.value],{type:'text/plain;charset=utf-8'}),'Bilvion-ders-notu.txt')}),removeLecture,lectureMsg);
lecturePanel.querySelector('.workspace-lecture-controls').append(record,stop,importButton,fileInput);backup.after(lecturePanel);lectureSelect.onchange=()=>{if(activeLecture&&(transcript.value!==activeLecture.transcript||notes.value!==activeLecture.notes)&&!confirm(tr('Kaydedilmemiş düzenlemeleri bırakmak istiyor musun?','Discard unsaved edits?'))){lectureSelect.value=activeLecture.id;return}selectLecture().catch(()=>sayLecture('Kayıt açılamadı.','Could not open lecture.'))};lecturePanel.ontoggle=()=>{if(lecturePanel.open&&!lectureBusy&&!session&&!activeLecture)lectureList(activeLecture?.id).catch(()=>sayLecture('Kayıt deposu açılamadı.','Lecture storage unavailable.'))};switchLectureControls();
// Live, evidence-based next action. No fake readiness estimate or predicted score.
const coach=el('section','card workspace-live-coach');coach.id='androidLiveCoach';
const companion=el('section','card workspace-companion');companion.id='androidCompanion';
const duo=el('div','workspace-home-duo');duo.append(coach,companion);$('androidStudyRoadmap').after(duo);
const companionKey='bilvion-companion-enabled-v1';let previous='';
function homeRefresh(){
 if(document.hidden)return;
 const today=day(),sessions=data.sessions.filter(s=>s.day===today),total=sessions.reduce((n,s)=>n+Math.max(0,Number(s.minutes)||0),0),all=data.sessions.reduce((n,s)=>n+Math.max(0,Number(s.minutes)||0),0),due=data.cards.filter(c=>!c.due||c.due<=today).length;
 const core=globalThis.BilvionStudyCore;let goal=null,enabled=true;
 try{goal=core.normalize(JSON.parse(localStorage.getItem('bilvion-study-roadmap-v1')),today);enabled=localStorage.getItem(companionKey)!=='0'}catch{}
 const evidence=goal?core.evidence(v4.attempts,goal.topics.map(t=>t.name),goal.target):[];
 const c=buildCoach({goal,evidence,today,minutes:total,dueCards:due,focus:data.settings.focus,core});
 const signature=JSON.stringify([c,goal?.title,total,all,enabled,document.documentElement.lang]);if(signature===previous)return;previous=signature;
 const title=el('h2','',tr('Şimdi ne çalışmalıyım?','What should I study now?'));coach.replaceChildren(title);
 const actions=globalThis.BilvionCoachActions;
 const labels={goal:tr('Sınavını ve günlük süreni belirle.','Set your exam and daily study budget.'),expired:tr('Sınav tarihi geçti. Yeni hedef belirleyebilirsin.','The exam date passed. Set a new goal.'),done:tr('Bugünkü önerilen çalışmalar tamamlandı. İstersen dinlen.','Today’s suggested work is complete. Rest if you wish.'),review:tr('Tekrar zamanı gelen kartların var.','You have flashcards due.'),study:tr('Sıradaki konu: ','Next topic: ')+c.topic,weak:tr('Ek tekrar önerisi: ','Review suggested: ')+c.topic};
 coach.append(el('strong','workspace-coach-action',labels[c.state]));
 if(goal){const progress=el('progress');progress.max=goal.budget;progress.value=Math.min(total,goal.budget);progress.setAttribute('aria-label',tr('Günlük çalışma hedefi','Daily study goal'));coach.append(progress,el('small','muted',total+'/'+goal.budget+tr(' dk bugün · ',' min today · ')+due+tr(' tekrar kartı',' due cards')));}
 if(c.questions)coach.append(el('p','muted',c.questions+tr(' farklı soruda ',' distinct questions · ')+c.accuracy+'% '+tr(' doğruluk. Bu bir sınav sonucu tahmini değildir.',' accuracy. This is not a predicted exam result.')));
 if(c.topic){coach.append(button(tr('Konuya odaklan','Focus on topic'),()=>actions.study(c.topic),'btn primary'),button(tr('Konu testi','Topic test'),()=>actions.test(c.topic)));if(c.remaining<data.settings.focus)coach.append(el('small','muted',tr('Kalan bütçen odak süresinden kısa; sayaç süresini ayarlayabilirsin.','Remaining budget is shorter than your focus timer; adjust timer length.')));}
 else if(c.state==='goal'||c.state==='expired')coach.append(button(tr('Hedef belirle','Set goal'),actions.edit,'btn primary'));else if(c.state==='review')coach.append(button(tr('Tekrar kartları','Review cards'),()=>navigate('cards'),'btn primary'));
 companion.replaceChildren(el('h2','',tr('Bilvi · çalışma arkadaşın','Bilvi · your study companion')));
 const toggle=button(enabled?tr('Gizle','Hide'):tr('Arkadaşımı göster','Show companion'),()=>{try{localStorage.setItem(companionKey,enabled?'0':'1');previous='';homeRefresh()}catch{toast(tr('Tercih kaydedilemedi.','Could not save preference.'))}},'btn workspace-companion-toggle');
 if(enabled){
  const body=el('div','workspace-bilvi-body'),face=el('div','workspace-bilvi-face');face.setAttribute('aria-hidden','true');face.append(el('i','workspace-bilvi-leaf'),el('i','workspace-bilvi-eye'),el('i','workspace-bilvi-eye'));body.append(face);
  const level=all<60?0:all<300?1:all<900?2:3;face.dataset.level=String(level);
  const words=[tr('Merhaba! Küçük bir adımla başlayalım.','Hello! Let’s start with one small step.'),tr('Güzel ilerliyorsun. Birlikte devam edelim.','Nice progress. Let’s keep going.'),tr('Düzenli emeğin değerli. Kendine mola hakkı ver.','Your consistent effort matters. Give yourself breaks.'),tr('Öğrenme yolculuğunda yanındayım.','I’m here for your learning journey.')];
  body.append(el('p','',total>0?words[level]:tr('Hazır olduğunda buradayım.','I’m here when you’re ready.')));companion.append(body,el('small','muted',tr('Birlikte tamamlanan odak: ','Focus completed together: ')+Math.round(all)+tr(' dk',' min')));
 }companion.append(toggle);
}
homeRefresh();setInterval(homeRefresh,5000);document.addEventListener('visibilitychange',homeRefresh);

const libraryHead=$('library')?.querySelector('.pagehead');if(libraryHead)libraryHead.append(button(tr('Ders kaydı ve akıllı not','Lecture recording & smart notes'),()=>{navigate('notebook');lecturePanel.open=true;lecturePanel.scrollIntoView({block:'start',behavior:'smooth'})}));
