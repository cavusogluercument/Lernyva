import {prepare,validate,schema,localStudy,localQuiz,prepareGroundedQuestion,validateGroundedQuestion,prepareTutor,validateTutor,tutorSchema,validateAssistantImage} from './android-ai-core.mjs';
const $=id=>document.getElementById(id), tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const label=(node,a,b)=>{node.textContent=tr(a,b);node.dataset.langTr=a;node.dataset.langEn=b;return node};
const button=(a,b,fn,cls='btn')=>{const n=label(el('button',cls),a,b);n.type='button';n.onclick=fn;return n};
const wrap=(a,b,node)=>{const n=el('label','android-ai-field');n.append(label(el('span'),a,b),node);return n};
const root=$('coach'),head=root.querySelector('.pagehead');
label(head.querySelector('h1'),'Bilvion Asistan','Bilvion Assistant');
label(head.querySelector('p'),'Bilvion Technology · Öğren, üret, konuş.','Bilvion Technology · Learn, create, talk.');
head.querySelector('.eyebrow')?.remove();
for(const c of root.children)if(c!==head)c.classList.add('android-panel-hidden');
const panel=el('section','card android-ai-panel');panel.id='androidAiPanel';
const mode=el('select','field');mode.id='androidAiMode';mode.hidden=true;mode.setAttribute('aria-label',tr('Yapay zeka işlevi','AI task'));
const modes=[['source','▤','Özet & kart','Summary & cards'],['question','?','Kaynağa sor','Ask source'],['quiz','✓','Kendini sına','Self-test'],['plan','▦','Planla','Plan'],['tutor','✦','Sohbet','Chat']];
const tabs=el('div','android-ai-mode-grid');tabs.id='androidAiModes';tabs.setAttribute('role','group');tabs.setAttribute('aria-label',tr('Yapay zeka işlevi','AI task'));
for(const [value,symbol,a,b] of modes){
 const o=label(el('option'),a,b);o.value=value;mode.append(o);
 const n=button(a,b,()=>{mode.value=value;mode.onchange()},'android-ai-mode');delete n.dataset.langTr;delete n.dataset.langEn;
 const icon=el('span','android-ai-mode-icon');icon.dataset.uiIcon=({source:'notes',question:'question',quiz:'check',plan:'calendar',tutor:'spark'})[value];icon.setAttribute('aria-hidden','true');n.replaceChildren(icon,label(el('span'),a,b));n.dataset.aiMode=value;n.setAttribute('aria-pressed','false');tabs.append(n);
}
const source=el('textarea','field');source.id='androidAiText';source.rows=4;source.maxLength=12000;source.placeholder=tr('Ders metnini buraya yapıştır…','Paste study text here…');
const sourceCount=el('small','muted android-ai-count');
const question=el('textarea','field');question.id='androidAiQuestion';question.rows=2;question.maxLength=300;question.placeholder=tr('Örn. Fotosentezin amacı nedir?','E.g. What is the purpose of photosynthesis?');
const minutes=el('input','field');minutes.id='androidAiMinutes';minutes.type='number';minutes.min='10';minutes.max='480';minutes.value='60';
const questionWrap=wrap('Sorun','Your question',question),timeWrap=wrap('Süre (dakika)','Minutes',minutes);
const engine=el('select','field');engine.id='androidAiEngine';
for(const [value,a,b] of [['local','Cihaz içi kaynak analizi','On-device source analysis'],['device','Qwen · CPU dil modeli','Qwen · CPU language model'],['cloud','Bulut AI (isteğe bağlı)','Cloud AI (optional)']]){const o=label(el('option'),a,b);o.value=value;engine.append(o)}
const gateway=globalThis.BilvionAndroid.aiGateway;engine.value='local';
const consent=el('input');consent.type='checkbox';consent.id='androidAiConsent';
const consentLabel=el('label','android-ai-consent');const consentCopy=label(el('span'),'Bu isteği, varsa fotoğrafı ve sınırlı sohbet bağlamını AI sunucusuna göndermeyi onaylıyorum. Hassas bilgi paylaşma.','I agree to send this request, any photo and limited conversation context to the AI server. Do not share sensitive information.');consentLabel.append(consent,consentCopy);
const provider=el('p','muted android-ai-provider');provider.id='androidAiProvider';
const status=el('p','android-ai-status');status.id='androidAiStatus';status.setAttribute('role','status');
const result=el('div','android-ai-result');result.id='androidAiResult';
const generate=button('Oluştur','Generate',run,'btn primary');generate.id='androidAiGenerate';
const cancel=button('Durdur','Cancel',()=>{job++;controller?.abort();if(activeEngine==='device'&&devicePending26?.op==='chat')terminateDevice26(tr('AI işlemi durduruldu. Modeli tekrar hazırla.','AI stopped. Reload the model.'));busy=false;activeEngine='';status.textContent=tr('İşlem durduruldu. Metnin korundu.','Cancelled. Your text is preserved.');refresh();});cancel.id='androidAiCancel';
const pickPdf=button('Açık PDF sayfasını kullan','Use open PDF page',()=>{if(reading18?.rendered&&reading18.text?.trim()){source.value=reading18.text.trim().slice(0,source.maxLength);source.dispatchEvent(new Event('input'));status.textContent=tr('Açık sayfanın metni eklendi (karakter sınırına kadar).','Open page text added (up to character limit).')}else status.textContent=tr('Önce PDF okuyucuda metin içeren bir sayfa aç.','Open a text-based page in the PDF reader first.');});pickPdf.id='androidAiPdf';
const pickLibrary=el('details','android-ai-source');pickLibrary.id='androidAiLibrary';
const picker=el('select','field');picker.id='androidAiResource';const chunk=el('select','field');chunk.id='androidAiChunk';
picker.setAttribute('aria-label',tr('Kaynak','Resource'));chunk.setAttribute('aria-label',tr('Kaynak bölümü','Source part'));
let resources=[],chunks=[];
const resourceHint=el('p','muted');
function fillChunks(){
 const r=resources.find(x=>String(x.id)===picker.value);chunks=[];
 if(r){let cursor=0;while(cursor<r.text.length&&chunks.length<100){let end=Math.min(r.text.length,cursor+source.maxLength);if(end<r.text.length){let split=r.text.lastIndexOf(' ',end);if(split>cursor+100)end=split;}chunks.push(r.text.slice(cursor,end).trim());cursor=end;}}
 chunk.replaceChildren(...chunks.map((_,i)=>new Option(tr('Bölüm ','Part ')+(i+1)+' / '+chunks.length,String(i))));
 chunk.disabled=!chunks.length||busy;
}
picker.onchange=fillChunks;
const loadSource=button('Seçili bölümü kullan','Use selected part',()=>{const part=chunks[Number(chunk.value)];if(!part||busy){status.textContent=tr('Metin içeren bir kaynak seç.','Choose a source with text.');return;}source.value=part;source.dispatchEvent(new Event('input'));status.textContent=tr('Kaynak bölümü eklendi.','Source section added.');pickLibrary.open=false;});
pickLibrary.append(label(el('summary'),'Kütüphaneden kaynak seç','Choose from library'),picker,chunk,resourceHint,loadSource);
pickLibrary.addEventListener('toggle',async()=>{if(!pickLibrary.open)return;try{resources=(await libRequest('getAll')).filter(x=>typeof x.text==='string'&&x.text.trim().length>=40);picker.replaceChildren(new Option(tr('Metin kaynağı seç','Choose text source'),''),...resources.map(x=>new Option(x.title,String(x.id))));fillChunks();resourceHint.textContent=resources.length?'':tr('Kütüphaneye TXT veya metni çıkarılmış PDF ekle.','Add TXT or a PDF with extracted text to your library.');}catch{resourceHint.textContent=tr('Kaynaklar okunamadı.','Could not read resources.');}});
const textWrap=wrap('Kaynak metni','Source text',source);textWrap.append(sourceCount);
const engineWrap=wrap('İşleme yöntemi','Processing method',engine);
const engineDetails=el('details','android-ai-engine');engineDetails.id='androidAiEngineDetails';engineDetails.append(label(el('summary'),'İşleme seçenekleri','Processing options'),engineWrap,consentLabel);
const cloudHealth=el('p','android-ai-status');cloudHealth.setAttribute('role','status');
cloudHealth.textContent=gateway?tr('Bulut adresi ayarlı; hizmet henüz kontrol edilmedi.','Cloud address configured; service not checked yet.'):tr('Canlı bulut hizmeti henüz yapılandırılmadı. Yerel araçları kullanabilirsin.','Cloud service is not configured yet. Local tools remain available.');
const healthButton=button('Bulut durumunu kontrol et','Check cloud availability',async()=>{
 if(!gateway)return;healthButton.disabled=true;
 try{const r=await fetch(gateway+'/status',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});const v=await r.json();
 if(!r.ok||v.available!==true){cloudHealth.textContent=tr('Sunucu şu anda etkin değil. Cihaz içi çalışma seçeneği kullanılabilir.','Server is not enabled. On-device tools remain available.');return}
 const caps=[tr('Metin AI','Text AI')];if(v.vision)caps.push(tr('Görsel soru','Image questions'));if(v.oral)caps.push(tr('Sözlü prova','Oral practice'));if(v.audio)caps.push(tr('Ders sesini yazıya çevirme','Lecture transcription'));
 cloudHealth.textContent=tr('Sunucu etkin: ','Server enabled: ')+caps.join(' · ')+(typeof v.model==='string'?' · '+v.model.slice(0,60):'')+tr('. Gerçek istek kota ve sağlayıcı durumuna bağlıdır.','. Requests still depend on quota and provider status.');
 }catch{cloudHealth.textContent=tr('Bulut sunucusuna ulaşılamadı. İnterneti veya yerel modu kontrol et.','Cloud server unreachable. Check your internet or local mode.');}finally{healthButton.disabled=false}
});
healthButton.hidden=!gateway;engineDetails.append(cloudHealth,healthButton);

const modelRow=el('div','android-ai-model-row'),modelInfo=el('div','android-ai-model-info'),modelLabel=el('strong'),modelHint=el('small','muted');
modelInfo.append(modelLabel,modelHint);
const modelOpen=button('Modeli hazırla','Set up model',()=>{if(busy)return;if(mode.value==='quiz'){mode.value='source';mode.onchange()}engine.value='device';refresh();deviceDetails.open=true;deviceDetails.scrollIntoView({block:'start',behavior:'smooth'});},'btn android-ai-model-btn');
modelOpen.id='androidAiModelOpen';modelRow.append(modelInfo,modelOpen);
const help=el('p','muted android-ai-help');
const sourceFirst=button('Ders kaynağına sor','Ask your study source',()=>{mode.value='question';mode.onchange();pickLibrary.open=true;},'btn study-source-action');sourceFirst.hidden=true;
const sourceTools=el('div','android-ai-input-tools');sourceTools.append(pickLibrary,pickPdf);
const goalImport=button('Tamamlanmamış görevlerimi kullan','Use unfinished tasks',()=>{
 const tasks=[...data.tasks].filter(x=>!x.done&&typeof x.title==='string'&&x.title.trim()).sort((a,b)=>Number(/yüksek|high/i.test(b.priority))-Number(/yüksek|high/i.test(a.priority))).slice(0,8);
 if(!tasks.length){status.textContent=tr('Henüz tamamlanmamış görev yok. Hedeflerini yaz.','No unfinished tasks yet. Enter your goals.');return;}
 source.value=tasks.map(x=>(/yüksek|high/i.test(x.priority)?tr('Öncelik: ','Priority: '):'')+x.title.replace(/[,;\n]+/g,' ')).join('\n');source.dispatchEvent(new Event('input'));status.textContent=tr('Görevler yerel olarak eklendi.','Tasks added on device.');
});goalImport.id='androidAiGoalImport';
const assistantStyle=el('select','field');assistantStyle.id='androidAssistantStyle';
for(const [value,a,b] of [['general','Genel asistan','General assistant'],['explain','Adım adım anlat','Step-by-step'],['socratic','İpucu ile öğren','Learn with hints'],['oral','Sözlü prova','Oral practice'],['write','Yazı, kod ve çeviri','Writing, code & translation']]){const o=label(el('option'),a,b);o.value=value;assistantStyle.append(o);}
const styleWrap=wrap('Asistan tarzı','Assistant style',assistantStyle);
const voiceBar=el('div','android-assistant-voice');voiceBar.id='androidAssistantVoice';
const autoRead=el('input');autoRead.type='checkbox';autoRead.id='androidAssistantAutoRead';
const readLabel=el('label','android-ai-consent');readLabel.append(autoRead,label(el('span'),'Yanıtı sesli oku','Read answers aloud'));
let voiceBusy=false,recognition=null,voiceRevision=0;
const speechPlugin=()=>globalThis.Capacitor?.Plugins?.AssistantVoice;
function stopSpeaking(){voiceRevision++;try{speechPlugin()?.stop().catch(()=>{});globalThis.speechSynthesis?.cancel()}catch{}}
async function speakAnswer(value){
 const revision=++voiceRevision;try{
  const text=String(value).slice(0,6000);const native=speechPlugin();
  if(native?.speak)await native.speak({text,language:document.documentElement.lang});
  else if(globalThis.SpeechSynthesisUtterance&&globalThis.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=tr('tr-TR','en-US');u.onerror=()=>{if(revision===voiceRevision)status.textContent=tr('Seslendirme tamamlanamadı.','Could not play voice.')};speechSynthesis.speak(u);}
  else throw Error();
 }catch{if(revision===voiceRevision)status.textContent=tr('Seslendirme bu cihazda kullanılamıyor.','Voice playback is unavailable on this device.')}
}
async function dictate(){
 if(voiceBusy||busy||mode.value!=='tutor')return;stopSpeaking();voiceBusy=true;refresh();
 const baseline=question.value;const apply=text=>{if(mode.value!=='tutor'||!text?.trim())return;question.value=(baseline+' '+text).trim().slice(0,question.maxLength);question.dispatchEvent(new Event('input'));status.textContent=tr('Ses metne çevrildi. Göndermeden önce kontrol et.','Speech transcribed. Review before sending.');};
 status.textContent=tr('Cihazın ses hizmeti açılıyor; internet kullanabilir.','Opening device speech service; it may use the internet.');
 try{const native=speechPlugin();if(native?.dictate){const r=await native.dictate({language:document.documentElement.lang});apply(r.text)}
 else{const Speech=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;if(!Speech)throw Error();await new Promise((resolve,reject)=>{recognition=new Speech();recognition.lang=tr('tr-TR','en-US');recognition.interimResults=false;recognition.onresult=e=>{apply(e.results[0][0].transcript);resolve()};recognition.onerror=reject;recognition.onend=resolve;recognition.start()})}
 }catch{status.textContent=tr('Ses tanıma iptal edildi veya desteklenmiyor. Yazarak devam edebilirsin.','Speech recognition cancelled or unavailable. You can type instead.')}
 finally{recognition=null;voiceBusy=false;refresh()}
}
const mic=button('Mikrofon','Microphone',dictate,'btn android-assistant-mic');mic.id='androidAssistantMic';mic.setAttribute('aria-label',tr('Mikrofonla soru yaz','Dictate a question'));
const stopVoice=button('Sesi durdur','Stop voice',stopSpeaking,'btn');stopVoice.id='androidAssistantStop';
voiceBar.append(mic,stopVoice,readLabel);
const starters=el('div','android-assistant-starters');
for(const [a,b,q1,q2] of [['Bir konuyu anlamak','Understand a topic','Bir konuyu örneklerle öğrenmek istiyorum. Bana nasıl yardımcı olabilirsin?','I want to understand a topic with examples. How can you help?'],['Sözlüye hazırlan','Oral exam warm-up','Bir sözlü sınav provası yapalım. Önce hangi konuyu çalıştığımı sor.','Let’s practice for an oral exam. Ask me what topic I am studying.'],['Bir soru çöz','Solve a question','Bir soruyu adım adım çözmek istiyorum. Önce sorumu paylaşacağım.','I want to solve a question step by step. I will share the question first.']])starters.append(button(a,b,()=>{question.value=tr(q1,q2);question.focus();question.dispatchEvent(new Event('input'));},'btn'));
let attachedImage=null,attachmentRevision=0,attaching=false;
const photoBar=el('div','android-assistant-attachment');const photo=el('input');photo.type='file';photo.accept='image/jpeg,image/png,image/webp';photo.id='androidAssistantPhoto';photo.hidden=true;
const photoLabel=button('Soru fotoğrafı ekle','Attach question photo',()=>{if(!gateway){status.textContent=tr('Fotoğraf çözümü bulut AI yapılandırıldığında kullanılabilir.','Photo questions require the configured cloud AI service.');return;}photo.click()},'btn');
function resetPhoto(){attachmentRevision++;attaching=false;attachedImage=null;photo.value='';preview.removeAttribute('src');preview.hidden=true;removePhoto.hidden=true;consent.checked=false;}
const removePhoto=button('Fotoğrafı kaldır','Remove photo',()=>{resetPhoto();refresh()},'btn');
const preview=el('img','android-assistant-photo');preview.alt=tr('Seçilen soru fotoğrafı','Selected question photo');preview.hidden=true;removePhoto.hidden=true;
photoBar.append(photo,photoLabel,preview,removePhoto);
photo.onchange=async()=>{
 const id=++attachmentRevision;const f=photo.files?.[0];if(!f||!gateway)return;attaching=true;consent.checked=false;refresh();
 try{if(f.size>12*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
 const bitmap=await createImageBitmap(f);const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 let image=canvas.toDataURL('image/jpeg',0.82);for(const quality of [0.68,0.5,0.35]){if(image.length<=425000)break;image=canvas.toDataURL('image/jpeg',quality);}
 if(id!==attachmentRevision||mode.value!=='tutor')return;attachedImage=validateAssistantImage(image);preview.src=attachedImage;preview.hidden=false;removePhoto.hidden=false;engine.value='cloud';engineDetails.open=true;
 if(!question.value.trim())question.value=tr('Bu soruyu adım adım çöz ve mantığını açıkla.','Solve this question step by step and explain why.');assistantStyle.value='explain';
 status.textContent=tr('Fotoğraf cihazda hazır. Yalnız onaylarsan gönderilir.','Image ready on device. Sent only after consent.');
 }catch{if(id===attachmentRevision)status.textContent=tr('Fotoğraf hazırlanamadı. Daha küçük ve net bir JPG/PNG seç.','Could not prepare photo. Choose a smaller clear JPG/PNG.')}
 finally{if(id===attachmentRevision){attaching=false;refresh()}}
};
const inputActions=el('div','android-ai-actions');inputActions.append(generate,cancel);
panel.append(mode,tabs,modelRow,help,sourceFirst,textWrap,sourceTools,goalImport,styleWrap,starters,result,questionWrap,photoBar,voiceBar,timeWrap,provider,engineDetails,inputActions,status);
root.append(panel);
// The existing verified Qwen/WebGPU loader is reused; model bytes are only fetched after consent.
const devicePanel=$('devicePanel26'),oldDetails=devicePanel.closest('details'),deviceDetails=el('details','card android-ai-device');deviceDetails.id='androidAiDevice';
deviceDetails.append(label(el('summary'),'Yerel model · CPU','Local model · CPU'),devicePanel);
root.append(deviceDetails);oldDetails?.replaceWith(button('Cihaz içi AI ayarları','On-device AI settings',()=>{open('source');modelOpen.click();}));
const oldCloud=$('voiceKeyPanel24')?.closest('details');if(oldCloud)oldCloud.classList.add('android-panel-hidden');
$('voiceAIOption23').hidden=true;$('voiceAIOption23').disabled=true;$('voiceConsentRow23')?.classList.add('android-panel-hidden');$('voiceCloud26')?.classList.add('android-panel-hidden');
if($('voiceEngine23').value==='ai'){$('voiceEngine23').value='auto';$('voiceEngine23').dispatchEvent(new Event('change'));}
let busy=false,job=0,controller=null,activeEngine='',activeMode='source';
let tutorHistory=[],sourceDraft='',goalDraft='',questionDraft='',tutorDraft='';
function clear(){result.replaceChildren()}
function countSource(){sourceCount.textContent=source.value.length.toLocaleString()+' / '+source.maxLength.toLocaleString();sourceCount.classList.toggle('android-ai-over',source.value.length>source.maxLength);}
function updateModel(){
 const ready=deviceIsReady26(),supported=deviceSupported26(),loading=!!deviceOp26;
 modelLabel.textContent=ready?tr('● Qwen modeli hazır','● Qwen model ready'):loading?tr('◉ Model işlemi sürüyor','◉ Model operation in progress'):tr('Yerel AI · temel seviye','Local AI · basic level');
 modelHint.textContent=ready?(deviceLoaded26.startsWith('Qwen3-')?'Qwen3 1.7B':deviceLoaded26.includes('1.5B')?'Qwen 1.5B':'Qwen 0.5B')+' · CPU':supported?tr('Hafif, dengeli veya gelişmiş model · çevrimdışı','Light, balanced or advanced model · offline'):tr('WebView güncellemesi gerekli.','WebView update required.');
 modelOpen.textContent=ready?tr('Model ayarları','Model settings'):tr('Modeli hazırla','Set up model');
 modelOpen.disabled=busy;modelRow.classList.toggle('is-ready',ready);
}
function refresh(){
 const selected=mode.value,ask=selected==='question',tutor=selected==='tutor',quiz=selected==='quiz',plan=selected==='plan';
 if(quiz)engine.value='local';else if(tutor&&engine.value==='local')engine.value=deviceIsReady26()?'device':gateway?'cloud':'device';else if(ask&&engine.value==='cloud')engine.value='local';
 const cloud=engine.value==='cloud',local=engine.value==='local';
 textWrap.hidden=tutor;sourceTools.hidden=plan||tutor;goalImport.hidden=!plan;timeWrap.hidden=!plan;questionWrap.hidden=!(ask||tutor);
 source.maxLength=(local&&!plan||ask)?12000:2800;question.maxLength=tutor?(cloud?2400:800):300;
 question.rows=tutor?3:2;question.placeholder=tutor?tr('Bilvion’a bir şey sor…','Ask Bilvion anything…'):tr('Örn. Fotosentezin amacı nedir?','E.g. What is the purpose of photosynthesis?');
 label(textWrap.querySelector('span'),plan?'Çalışma hedeflerin':'Kaynak metni',plan?'Study goals':'Source text');
 source.placeholder=plan?tr('Örn. Pediatri, zor: yenidoğan, aktif tekrar…','E.g. Pediatrics, hard: newborn care, recall…'):tr('Ders metnini yapıştır veya kütüphaneden seç…','Paste study text or choose from your library…');
 engine.querySelector('[value="device"]').disabled=quiz;engine.querySelector('[value="local"]').disabled=tutor;engine.querySelector('[value="cloud"]').disabled=ask||quiz||!gateway;
 engineDetails.hidden=quiz;consentLabel.hidden=!cloud;
 if(tutor){panel.insertBefore(result,questionWrap);panel.insertBefore(styleWrap,questionWrap);panel.insertBefore(starters,questionWrap);if(cloud)panel.insertBefore(engineDetails,inputActions);else panel.append(engineDetails);}else{panel.append(result);panel.insertBefore(engineDetails,inputActions);}deviceDetails.hidden=engine.value!=='device';
 sourceFirst.hidden=true;panel.dataset.aiView=selected;styleWrap.hidden=!tutor;voiceBar.hidden=!tutor;photoBar.hidden=!tutor;photoLabel.disabled=busy||attaching;removePhoto.disabled=busy;starters.hidden=!tutor||!!tutorHistory.length;modelRow.hidden=quiz||plan||(tutor&&cloud);mic.disabled=busy||voiceBusy;assistantStyle.disabled=busy; // CPU model is discoverable but never required for source analysis.
 const descriptions={source:['Kaynağından önemli bilgileri çıkar ve hafıza kartları oluştur.','Extract key points and make flashcards.'],question:['Soruna kaynakta dayanak ara; yetersizse yanıt uydurulmaz.','Find supporting passages; abstain when insufficient.'],quiz:['Cevabı görmeden hatırla, eksiklerini tekrar listene ekle.','Recall before revealing; save the gaps to review.'],plan:['Hedeflerine ve ayırdığın süreye göre çalışma blokları hazırla.','Build study blocks from your goals and time.'],tutor:['Genel sohbet, öğrenme ve soru çözümü. Yanıtlar hata içerebilir.','General chat, learning and problem solving. Answers can be wrong.']};
 help.textContent=tr(...descriptions[selected]);provider.textContent=local?tr('Çevrimdışı · Cihaz içi analiz','Offline · On-device analysis'):cloud?tr('Bulut · Sadece açık onayla gönderilir.','Cloud · Only sent with explicit consent.'):tr('CPU · Metin cihazda kalır; GPU gerekmez.','CPU · text stays on device; no GPU needed.');
 const names={source:['Özet ve kart oluştur','Create summary & cards'],question:['Yanıtı bul','Find answer'],quiz:['Provayı başlat','Start self-test'],plan:['Plan oluştur','Create plan'],tutor:['Gönder','Send']};
 generate.textContent=busy?tr('İşleniyor…','Working…'):tr(...names[selected]);
 for(const n of [mode,source,question,minutes,engine,consent,pickPdf,picker,loadSource,goalImport,generate])n.disabled=busy;
 chunk.disabled=busy||!chunks.length;for(const tab of tabs.children){tab.disabled=busy;tab.setAttribute('aria-pressed',String(tab.dataset.aiMode===selected));}
 generate.disabled=busy||attaching;cancel.hidden=!busy;countSource();updateModel();
}
function open(m='source',pdf=false){navigate('coach');if(!busy){mode.value=m;mode.onchange();if(pdf)pickPdf.click();}}
const dataCards=()=>data.cards;
function saveCards(items){
 const existing=new Set(dataCards().map(c=>c.question+'\u0000'+c.answer)),fresh=[];
 for(const item of items){const key=item.question+'\u0000'+item.answer;if(existing.has(key))continue;existing.add(key);fresh.push({id:uid(),question:item.question,answer:item.answer,topic:'AI',due:day()});}
 if(!fresh.length)return 0;
 dataCards().push(...fresh);if(!save()){dataCards().splice(-fresh.length,fresh.length);throw Error(tr('Kart kaydedilemedi.','Could not save flashcards.'))}render();return fresh.length;
}
function cardButton(item){
 const b=button('Kartı kaydet','Save flashcard',()=>{try{saveCards([item]);b.disabled=true;b.textContent=tr('Kaydedildi','Saved')}catch(e){status.textContent=e.message}});
 if(dataCards().some(c=>c.question===item.question&&c.answer===item.answer)){b.disabled=true;b.textContent=tr('Zaten kayıtlı','Already saved');}return b;
}
async function copyText(text,host){
 try{await navigator.clipboard.writeText(text);status.textContent=tr('Panoya kopyalandı.','Copied.');}
 catch{const area=el('textarea','field');area.readOnly=true;area.value=text;host.append(area);area.focus();area.select();status.textContent=tr('Metni seçip kopyalayabilirsin.','Select and copy the text.');}
}
function addReport(host,excerpt){
 const report=button('AI sonucunu bildir','Report AI result',()=>{
  const form=el('div','android-ai-item'),reason=el('select','field');reason.setAttribute('aria-label',tr('Bildirim nedeni','Report reason'));
  for(const [v,a,b] of [['unsafe','Uygunsuz içerik','Unsafe content'],['inaccurate','Yanlış bilgi','Incorrect information'],['other','Diğer','Other']]){const o=label(el('option'),a,b);o.value=v;reason.append(o)}
  form.append(label(el('p'),gateway?'Gönderirsen yalnızca yanıtın ilk 1500 karakteri ve seçtiğin neden iletilir. Hassas bilgi varsa göndermemelisin.':'Bu önizlemede henüz canlı bildirim sunucusu yok. Raporu kopyalayıp geliştiriciye iletebilirsin.',gateway?'Only the first 1500 characters of the answer and the reason will be sent. Do not send sensitive information.':'No live reporting service in this preview. Copy the report and share it with the developer.'),reason);
  const submit=button(gateway?'Bildirimi gönder':'Raporu kopyala',gateway?'Submit report':'Copy report',async()=>{
   if(!gateway){await copyText(reason.value+'\n'+excerpt.slice(0,1500),form);return;}
   submit.disabled=true;try{const r=await fetch(gateway+'/report',{method:'POST',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,reason:reason.value,excerpt:excerpt.slice(0,1500)})});if(!r.ok||!(await r.json()).received)throw Error();form.replaceChildren(label(el('p'),'Bildirim alındı.','Report received.'));}catch{status.textContent=tr('Bildirim gönderilemedi. Tekrar dene.','Report failed. Try again.');submit.disabled=false;}
  },'btn primary');
  form.append(submit,button('İptal','Cancel',()=>{form.remove();report.disabled=false}));report.disabled=true;host.append(form);
 });host.append(report);
}
// Save a result as a real editable notebook entry, with source text and provenance.
function saveStudyNote(items,which,host){
 const entries=items.filter(item=>typeof item.text==='string'&&item.text.trim());
 if(!entries.length)return;
 const body=tr('## Çalışma özeti','## Study summary')+'\n\n'+entries.map(item=>'- '+item.text+(item.evidence&&item.evidence!==item.text?'\n  '+tr('Kaynak: ','Source: ')+item.evidence:'')).join('\n\n')+'\n\n'+tr('İşleme: ','Processing: ')+(which==='local'?tr('Cihaz içi kaynak analizi','On-device source analysis'):tr('Üretken AI · doğrula','Generative AI · verify'));
 const title=tr('Çalışma özeti: ','Study summary: ')+entries[0].text.replace(/\s+/g,' ').slice(0,78);
 const buttonNode=button('Ders notlarıma kaydet','Save to study notes',()=>{
   const existing=v6.notes.find(n=>n.subject==='BILVION AI'&&n.body===body);
   let target=existing;
   if(!target){
     if(v6.notes.length>=300){status.textContent=tr('Not sınırına ulaştın.','Study note limit reached.');return;}
     target={id:uid(),title,subject:'BILVION AI',tags:'',body,pinned:false,updated:Date.now()};
     v6.notes.unshift(target);
     if(!save6()){v6.notes.shift();status.textContent=tr('Not kaydedilemedi.','Could not save note.');return;}
     render();
   }
   buttonNode.textContent=tr('Kaydedildi · Notu aç','Saved · Open note');buttonNode.onclick=()=>{notebookSelected6=target.id;notePreview6=false;navigate('notebook');renderNotebook6();};
   status.textContent=existing?tr('Bu not zaten kayıtlıydı.','This note was already saved.'):tr('Ders notu cihazına kaydedildi.','Study note saved on your device.');
 },'btn primary');buttonNode.id='androidAiSaveNote';host.append(buttonNode);
}
function show(data,which){
 clear();result.append(el('h3','',which==='cloud'?tr('Bulut AI sonucu','Cloud AI result'):which==='local'?tr('Yerel çalışma sonucu','Local study result'):tr('Yerel dil modeli sonucu','Local language model result')));
 const note=el('p','muted',which==='local'?tr((mode.value==='plan'?'Cihazda hazırlandı; süreleri ve başlangıç saatini kontrol et.':'Cihazda işlendi; kaynak cümleleri değiştirilmeden gösterilir.'),(mode.value==='plan'?'Prepared on device; check durations and start time.':'Processed on device; source sentences are shown verbatim.')):tr('Taslağı kaynakla kontrol et. AI hata yapabilir.','Check the draft against your source. AI can make mistakes.'));result.append(note);
 if(data.noMatch){result.append(el('p','muted',tr('Bu soruyu destekleyen yeterli kaynak cümlesi bulunamadı. Başka bir soru veya kaynak dene.','No sufficiently matching source passage. Try another question or source.')));return;}
 for(const item of data.summary){const row=el('div','android-ai-item');row.append(el('p','',item.text));if(item.evidence&&item.text!==item.evidence)row.append(el('small','muted',item.evidence));result.append(row)}
 if(mode.value==='source'||mode.value==='question')saveStudyNote(data.summary,which,result);
 if(data.cards.length>1)result.append(button('Tüm kartları kaydet','Save all flashcards',()=>{try{const added=saveCards(data.cards);status.textContent=tr(added+' kart kaydedildi.',added+' cards saved.');show(data,which)}catch(e){status.textContent=e.message}}));
 for(const item of data.cards){const row=el('div','android-ai-item');row.append(el('strong','',item.question),el('p','',item.answer),el('small','muted',item.evidence),cardButton(item));result.append(row)}
 if(which==='local'&&mode.value==='plan'){
  const transfer=el('div','android-ai-item'),date=el('input','field'),time=el('input','field');date.type='date';date.value=day();time.type='time';time.value='19:00';
  const add=button('Takvime ekle','Add to calendar',()=>{
   const start=planTime28(time.value);if(start===null||planDate28(date.value)===null){status.textContent=tr('Geçerli tarih ve saat seç.','Choose a valid date and time.');return;}
   let cursor=start;const rows=[];
   for(const item of data.summary){if(item.break){cursor+=item.minutes;continue;}const count=Math.ceil(item.minutes/180);let remain=item.minutes;for(let i=0;i<count;i++){const n=Math.floor(remain/(count-i));const time=String(Math.floor(cursor/60)).padStart(2,'0')+':'+String(cursor%60).padStart(2,'0');rows.push({title:item.title,subject:'AI',time,date:date.value,duration:n});cursor+=n;remain-=n;}}
   if(cursor>1440||!commitPlan28(rows)){status.textContent=tr('Plan mevcut bloklarla çakışıyor veya gün sonunu aşıyor. Hiçbir kayıt eklenmedi.','Plan overlaps existing blocks or exceeds the day. No records added.');return;}
   add.disabled=true;add.textContent=tr('Takvime eklendi','Added to calendar');navigate('planner');selectPlanDay(date.value);document.querySelector('#planner [data-workspace-tab="0"]')?.click();
  },'btn primary');add.id='androidAiSavePlan';date.id='androidAiPlanDate';time.id='androidAiPlanTime';transfer.append(label(el('strong'),'Çalışma planını takvime aktar','Add study plan to calendar'),wrap('Tarih','Date',date),wrap('Başlangıç','Start',time),add);result.append(transfer);
 }
 const excerpt=[...data.summary.map(x=>x.text),...data.cards.map(x=>x.question+' '+x.answer)].join('\n');
 result.append(button('Sonucu kopyala','Copy result',()=>copyText(excerpt,result)));if(which!=='local')addReport(result,excerpt);
}
function showQuiz(items){
 let i=0,known=0,missed=0;
 const paint=()=>{
  clear();const box=el('div','android-ai-quiz');box.id='androidAiQuiz';
  if(i>=items.length){box.append(label(el('h3'),'Prova tamamlandı','Self-test complete'),el('strong','android-ai-score',known+' / '+items.length),el('p','muted',tr(missed+' soru tekrar listene eklendi veya önceden kayıtlıydı. Bu öz değerlendirmedir.',missed+' questions were saved to review or already in your cards. This is self-assessed.')),button('Tekrar merkezine git','Go to review',()=>navigate('synapse'),'btn primary'),button('Yeniden başla','Start again',()=>showQuiz(items)));result.append(box);return;}
  const item=items[i],progress=el('progress','android-ai-quiz-progress');progress.max=items.length;progress.value=i;progress.setAttribute('aria-label',tr('Prova ilerlemesi','Self-test progress'));
  box.append(el('p','muted',tr('Soru ','Question ')+(i+1)+' / '+items.length),progress,el('h3','',item.question),el('p','muted',tr('Boşluğu zihninden tamamla. Sonra cevabı aç.','Recall the missing word before revealing.')));
  const reveal=button('Cevabı göster','Reveal answer',()=>{reveal.remove();box.append(el('strong','android-ai-answer',item.answer),el('small','muted',item.evidence));const actions=el('div','android-ai-quiz-actions');
    const knew=button('Biliyordum','I knew it',()=>{known++;i++;paint()},'btn primary');knew.id='androidAiKnew';
    const again=button('Tekrar için kaydet','Save to review',()=>{try{saveCards([item]);missed++;i++;paint()}catch(e){status.textContent=e.message}});again.id='androidAiRepeat';actions.append(knew,again);box.append(actions);
  },'btn primary');reveal.id='androidAiReveal';box.append(reveal);result.append(box);
 };paint();
}
function assistantText(value){
 const host=el('div','android-assistant-answer');let code=null,list=null;
 for(const line of String(value).split(/\r?\n/)){
  if(line.startsWith('```')){if(code){code=null}else{code=el('code');const pre=el('pre');pre.append(code);host.append(pre)}list=null;continue;}
  if(code){code.textContent+=line+'\n';continue;}
  if(!line.trim()){list=null;continue;}
  const h=line.match(/^#{1,4}\s+(.+)$/),bullet=line.match(/^[-*]\s+(.+)$/);
  if(h){list=null;host.append(el('h4','',h[1]));continue;}
  if(bullet){if(!list){list=el('ul');host.append(list)}list.append(el('li','',bullet[1]));continue;}
  list=null;host.append(el('p','',line));
 }return host;
}
function showTutor(){
 clear();if(!tutorHistory.length)return;
 result.append(label(el('h3'),'Sohbet','Conversation'),label(el('p','muted'),'Küçük yerel modeller basit sorularda işe yarayabilir ancak yanlış bilgi üretebilir; önemli bilgileri doğrula. Sohbet oturum belleğinde kalır; bulutta yalnızca onaylanan bağlam gönderilir.','Small local models can help with simple prompts but may be wrong; verify important information. Chat stays in session memory; approved context is sent only in cloud mode.'));
 for(const [i,turn] of tutorHistory.entries()){
  const q=el('div','android-ai-message android-ai-message-user');q.append(label(el('small'),'Sen','You'),el('p','',turn.question));const a=el('div','android-ai-message android-ai-message-model');a.append(el('small','',turn.provider==='cloud'?'Bilvion · Cloud':'Bilvion · Qwen'),assistantText(turn.answer));a.append(button('Sesli oku','Read aloud',()=>speakAnswer(turn.answer),'btn android-assistant-read'));
  if(i===tutorHistory.length-1){for(const followup of turn.followups){const suggestion=button(followup,followup,()=>{question.value=followup;question.focus()});a.append(suggestion);}a.append(button('Kart olarak kaydet','Save as flashcard',()=>{try{saveCards([{question:turn.question,answer:turn.answer}]);status.textContent=tr('AI kartı kaydedildi. Bilgiyi doğrula.','AI card saved. Verify its content.')}catch(e){status.textContent=e.message}}));a.append(button('Yanıtı kopyala','Copy answer',()=>copyText(turn.answer,a)));saveStudyNote([{text:turn.answer}],turn.provider||'device',a);addReport(a,turn.answer);}
  result.append(q,a);
 }
 result.append(button('Sohbeti temizle','Clear conversation',()=>{if(busy)return;stopSpeaking();resetPhoto();tutorHistory=[];tutorDraft='';question.value='';clear();refresh();status.textContent=tr('Sohbet temizlendi.','Conversation cleared.');}));
}
const errors={vision_unavailable:['Fotoğraf çözümü bu sunucuda henüz etkin değil.','Photo solving is not enabled on this service yet.'],content_restricted:['Bu içerik güvenlik kontrolünden geçemedi.','This content did not pass the safety check.'],daily_limit:['Bugünkü AI kotası doldu.','Today’s AI quota is exhausted.'],rate_limit:['Biraz bekleyip tekrar dene.','Wait a moment and try again.'],unavailable:['AI sunucusu şu an kullanılamıyor.','AI service is unavailable.'],provider_limit:['AI sağlayıcı kotası doldu.','AI provider quota reached.']};
function acceptTutor(p,v,which){tutorHistory.push({question:p.question,...v,provider:which});tutorHistory=tutorHistory.slice(-8);question.value='';tutorDraft='';consent.checked=false;if(attachedImage)resetPhoto();showTutor();if(autoRead.checked)speakAnswer(v.answer);}
async function run(){
 if(busy||attaching)return;const which=engine.value,m=mode.value,language=document.documentElement.lang;let p;
 try{
  if(m==='tutor')p=prepareTutor({question:question.value,history:tutorHistory,language,style:assistantStyle.value,provider:which});
  else if(which==='device'&&m==='question'){p=prepareGroundedQuestion({text:source.value,question:question.value,language});if(!p){show({noMatch:true,summary:[],cards:[]},'local');status.textContent=tr('Kaynak tarandı.','Source checked.');return;}}
  else if(which!=='local')p=prepare({mode:m,text:source.value,minutes:minutes.value,language});
 }catch(e){status.textContent=e.message;return}
 if(m==='tutor'&&attachedImage&&which!=='cloud'){status.textContent=tr('Fotoğraf için bulut seç veya fotoğrafı kaldır.','Choose cloud for the photo or remove it.');return;}
 if(which==='cloud'&&(!gateway||!consent.checked)){status.textContent=tr('Bulut işleme için bağlantı ve açık onay gerekir.','Cloud processing requires connection and consent.');return;}
 if(which==='device'&&(!deviceIsReady26()||deviceOp26||deviceBusyVoice26()||devicePending26)){deviceDetails.open=true;status.textContent=tr('Önce uyumlu yerel modeli hazırla veya süren işlemi bitir.','Set up the local model or finish the current operation first.');deviceDetails.scrollIntoView({block:'start',behavior:'smooth'});return}
 busy=true;activeEngine=which;const id=++job;if(m!=='tutor')clear();status.textContent=tr('AI çalışıyor…','AI is working…');refresh();
 try{
  let parsed;
  if(m==='quiz'){const questions=localQuiz({text:source.value,language,count:5});if(id!==job)return;showQuiz(questions);}
  else if(which==='local'){parsed=localStudy({mode:m,text:source.value,question:question.value,minutes:minutes.value,language});if(id===job)show(parsed,which);}
  else if(which==='cloud'){
   controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),65000);
   try{const r=await fetch(gateway+(m==='tutor'?'/chat':'/study'),{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(m==='tutor'?{question:p.question,history:p.history,style:p.style,language:p.language,consent:true,image:attachedImage}:{mode:p.mode,text:p.source,minutes:p.minutes,language:p.language,consent:true})});const v=await r.json();if(!r.ok){const message=errors[v.error]||['AI isteği başarısız.','AI request failed.'];throw Error(tr(...message))}parsed=m==='tutor'?validateTutor(v.result,'cloud'):validate(v.result,p)}finally{clearTimeout(timeout)}
   if(id===job){if(m==='tutor')acceptTutor(p,parsed,which);else show(parsed,which);}
  }else{
   deviceOp26='assistant';paintDevice26();
   const response=await rpcDevice26('chat',{messages:[{role:'system',content:p.instructions},{role:'user',content:p.input}],schema:m==='tutor'?tutorSchema:schema,maxTokens:m==='tutor'?700:m==='question'?700:1300},180000);
   if(id!==job)return;const raw=JSON.parse(response.text);
   if(m==='tutor'){acceptTutor(p,validateTutor(raw),which);}
   else show(m==='question'?validateGroundedQuestion(raw,p):validate(raw,p),which);
  }
  if(id===job)status.textContent=tr(m==='quiz'?'Prova hazır.':'Taslak hazır.',m==='quiz'?'Self-test ready.':'Draft ready.');
 }catch(e){if(id===job){
   // A small model may not follow the strict source schema. Use only the
   // already available extractive analysis, visibly labelled, never fake AI.
   if(which==='device'&&['source','question','plan'].includes(m)&&e?.name!=='AbortError'){
    try{const fallback=localStudy({mode:m,text:source.value,question:question.value,minutes:minutes.value,language});show(fallback,'local');status.textContent=tr('Üretken model geçerli taslak tamamlayamadı. Çevrimdışı kaynak analizi gösteriliyor.','Generative model could not complete a valid draft. Showing offline source analysis.');}
    catch{status.textContent=String(e.message||e).slice(0,220)}
   }else status.textContent=e?.name==='AbortError'?tr('İstek durduruldu veya zaman aşımına uğradı.','Request cancelled or timed out.'):String(e.message||e).slice(0,220);
 }}
 finally{if(id===job){if(which==='device'&&deviceOp26==='assistant'){deviceOp26='';paintDevice26()}busy=false;activeEngine='';controller=null;refresh()}}
}
mode.onchange=()=>{
 stopSpeaking();recognition?.abort();if(mode.value!=='tutor')resetPhoto();
 if(busy){mode.value=activeMode;return;}
 if(activeMode==='plan')goalDraft=source.value;else if(activeMode!=='tutor')sourceDraft=source.value;
 if(activeMode==='tutor')tutorDraft=question.value;else if(activeMode==='question')questionDraft=question.value;
 if(mode.value==='plan')source.value=goalDraft;else if(mode.value!=='tutor')source.value=sourceDraft;
 question.value=mode.value==='tutor'?tutorDraft:questionDraft;
 if(activeMode==='tutor'&&mode.value!=='tutor')engine.value='local';
 activeMode=mode.value;clear();consent.checked=false;status.textContent='';engineDetails.open=mode.value==='tutor'&&!!gateway;refresh();if(mode.value==='tutor')showTutor();
};
engine.onchange=()=>{consent.checked=false;if(mode.value!=='tutor')clear();refresh();if(engine.value==='device')deviceDetails.open=true;if(pickLibrary.open)fillChunks();};
source.oninput=()=>{consent.checked=false;clear();countSource()};minutes.oninput=clear;question.oninput=()=>{consent.checked=false;if(mode.value!=='tutor')clear()};assistantStyle.onchange=()=>{consent.checked=false};
const action=(selector,a,b,m,pdf=false)=>{const target=document.querySelector(selector);if(!target)return;target.append(button(a,b,()=>open(m,pdf),'btn android-ai-open'))};
action('#androidPlanTools','AI ile planla','Plan with AI','plan');action('#androidResourceTools','AI ile çalış','Study with AI','source');action('#androidPdfTools','Bu sayfayı AI ile çalış','Study this page with AI','source',true);
// AI is also available in context, right beside the existing timer workspace.
const homeAction=button('AI ile öğren','Learn with AI',()=>open('source'),'btn android-ai-home');homeAction.id='androidAiHome';
document.querySelector('#home .android-actions')?.append(homeAction);
const voiceHome=button('Bilvion Asistan','Bilvion Assistant',()=>open('tutor'),'btn android-ai-home');voiceHome.id='androidAssistantHome';document.querySelector('#home .android-actions')?.append(voiceHome);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeaking()});
const privacy=$('androidPrivacy');privacy?.append(label(el('p','muted'),'AI: Varsayılan kaynak analizi çevrimdışıdır; Qwen isteğe bağlı ilk model indirmesi gerektirir. Yerel sohbet oturum belleğindedir. Bulut modu yalnızca açık onayla seçili metni, sınırlı sohbet bağlamını ve varsa soru fotoğrafını Bilvion Technology geçidine ve OpenAI hizmetine gönderir. Kayıtlar otomatik gönderilmez.','AI: default source analysis is offline; Qwen requires an optional initial model download. Local chat is held in session memory. Cloud mode sends selected text, bounded context and optional question photo only with consent to the Bilvion Technology gateway and OpenAI. Records are not uploaded automatically.'));
mode.value='tutor';activeMode='tutor';engineDetails.open=!!gateway;refresh();
new MutationObserver(()=>refresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(updateModel).observe($('deviceBadge26'),{childList:true,subtree:true,characterData:true});

