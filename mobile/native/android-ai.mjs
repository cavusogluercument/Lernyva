import {prepare,validate,schema} from './android-ai-core.mjs';
const $=id=>document.getElementById(id), tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
const label=(node,a,b)=>{node.textContent=tr(a,b);node.dataset.langTr=a;node.dataset.langEn=b;return node};
const button=(a,b,fn,cls='btn')=>{const n=label(el('button',cls),a,b);n.type='button';n.onclick=fn;return n};
const root=$('coach'),head=root.querySelector('.pagehead');
label(head.querySelector('h1'),'AI çalışma asistanı','AI study assistant');
label(head.querySelector('p'),'Kaynağını özetle, hafıza kartı oluştur veya çalışma planı hazırla.','Summarize sources, create flashcards or prepare a study plan.');
head.querySelector('.eyebrow')?.remove();
for(const c of root.children)if(c!==head)c.classList.add('android-panel-hidden');
const panel=el('section','card android-ai-panel');panel.id='androidAiPanel';
const mode=el('select','field');mode.id='androidAiMode';
for(const [value,a,b] of [['source','Kaynak özeti ve kartlar','Source summary & cards'],['plan','Çalışma planı','Study plan']]){const o=label(el('option'),a,b);o.value=value;mode.append(o)}
const source=el('textarea','field');source.id='androidAiText';source.rows=6;source.maxLength=2800;source.placeholder=tr('Ders metnini buraya yapıştır…','Paste study text here…');
const minutes=el('input','field');minutes.id='androidAiMinutes';minutes.type='number';minutes.min='10';minutes.max='480';minutes.value='60';
const wrap=(a,b,node)=>{const n=el('label','android-ai-field');n.append(label(el('span'),a,b),node);return n};
const timeWrap=wrap('Süre (dakika)','Minutes',minutes);timeWrap.hidden=true;
const engine=el('select','field');engine.id='androidAiEngine';
for(const [value,a,b] of [['device','Cihaz içi AI','On-device AI'],['cloud','Bulut AI','Cloud AI']]){const o=label(el('option'),a,b);o.value=value;engine.append(o)}
const gateway=globalThis.BilvionAndroid.aiGateway;
if(gateway)engine.value='cloud';else engine.querySelector('[value="cloud"]').disabled=true;
const consent=el('input');consent.type='checkbox';consent.id='androidAiConsent';
const consentLabel=el('label','android-ai-consent');consentLabel.append(consent,label(el('span'),'Bu metni AI sunucusuna göndermeyi onaylıyorum. Kişisel veya hassas bilgileri paylaşma.','I agree to send this text to the AI server. Do not include personal or sensitive data.'));
const provider=el('p','muted android-ai-provider');provider.id='androidAiProvider';
const status=el('p','android-ai-status');status.id='androidAiStatus';status.setAttribute('role','status');
const result=el('div','android-ai-result');result.id='androidAiResult';
const generate=button('Oluştur','Generate',run,'btn primary');generate.id='androidAiGenerate';
const cancel=button('Durdur','Cancel',()=>{job++;controller?.abort();if(activeEngine==='device'&&devicePending26?.op==='chat')terminateDevice26(tr('AI işlemi durduruldu. Modeli tekrar hazırla.','AI stopped. Reload the model.'));busy=false;activeEngine='';status.textContent=tr('İşlem durduruldu. Metnin korundu.','Cancelled. Your text is preserved.');refresh();});cancel.id='androidAiCancel';
const pickPdf=button('Açık PDF sayfasını kullan','Use open PDF page',()=>{if(reading18?.rendered&&reading18.text?.trim()){source.value=reading18.text.trim().slice(0,2800);consent.checked=false;status.textContent=tr('Açık sayfanın ilk 2800 karakteri eklendi.','First 2800 characters from the open page added.')}else status.textContent=tr('Önce PDF okuyucuda metin içeren bir sayfa aç.','Open a text-based page in the PDF reader first.');clear();});pickPdf.id='androidAiPdf';
const selectedLabel=wrap('Yapay zekâ işlevi','AI task',mode),textWrap=wrap('Kaynak veya hedef','Source or goal',source),engineWrap=wrap('İşleme yöntemi','Processing method',engine);
panel.append(selectedLabel,textWrap,pickPdf,timeWrap,engineWrap,provider,consentLabel,generate,cancel,status,result);
root.append(panel);
// The existing real model loader stays single-instance and remains accessible from Viva.
const devicePanel=$('devicePanel26'),oldDetails=devicePanel.closest('details'),deviceDetails=el('details','card android-ai-device');deviceDetails.id='androidAiDevice';
deviceDetails.append(label(el('summary'),'Cihaz içi modeli hazırla','Set up on-device model'),devicePanel);
root.append(deviceDetails);oldDetails?.replaceWith(button('Cihaz içi AI ayarları','On-device AI settings',()=>{open('source');deviceDetails.open=true;}));
const oldCloud=$('voiceKeyPanel24')?.closest('details');if(oldCloud)oldCloud.classList.add('android-panel-hidden');
$('voiceAIOption23').hidden=true;$('voiceCloud26')?.classList.add('android-panel-hidden');
// No per-user API key, no automatic source uploads. Classic/local Viva remains intact.
let busy=false,job=0,controller=null,activeEngine='';
function clear(){result.replaceChildren()}
function refresh(){
 const cloud=engine.value==='cloud';timeWrap.hidden=mode.value!=='plan';pickPdf.hidden=mode.value!=='source';
 consentLabel.hidden=!cloud;deviceDetails.hidden=cloud;
 provider.textContent=cloud?tr('Ortak sunucu üzerinden; kişisel API anahtarı gerekmez.','Shared server; no personal API key required.'):gateway?tr('Model hazırlandıktan sonra metinler cihazda işlenir.','After model setup, text is processed on your device.'):tr('Bulut hizmeti henüz yayında değil. Uyumlu cihazda yerel modeli hazırla.','Cloud service is not yet deployed. Set up the local model on a compatible device.');
 for(const n of [mode,source,minutes,engine,consent,pickPdf,generate])n.disabled=busy;
 cancel.hidden=!busy;
}
function open(m='source',pdf=false){navigate('coach');if(!busy){mode.value=m;mode.onchange();if(pdf)pickPdf.click();}}
function show(data,which){
 clear();
 const title=el('h3','',which==='cloud'?tr('Bulut AI sonucu','Cloud AI result'):tr('Cihaz içi AI sonucu','On-device AI result'));result.append(title);
 const note=el('p','muted',tr('Taslağı kaynakla kontrol et. AI hata yapabilir.','Check the draft against your source. AI can make mistakes.'));result.append(note);
 for(const item of data.summary){const row=el('div','android-ai-item');row.append(el('p','',item.text));if(item.evidence)row.append(el('small','muted',item.evidence));result.append(row)}
 for(const item of data.cards){
  const row=el('div','android-ai-item');row.append(el('strong','',item.question),el('p','',item.answer),el('small','muted',item.evidence));
  const saveCard=button('Kartı kaydet','Save flashcard',()=>{const existing=dataCards().find(c=>c.question===item.question&&c.answer===item.answer);if(existing){saveCard.disabled=true;return;}
   const record={id:uid(),question:item.question,answer:item.answer,topic:'AI',due:day()};dataCards().push(record);if(!save()){dataCards().pop();status.textContent=tr('Kart kaydedilemedi.','Card could not be saved.');return;}render();saveCard.disabled=true;saveCard.textContent=tr('Kaydedildi','Saved');});
  if(dataCards().some(c=>c.question===item.question&&c.answer===item.answer)){saveCard.disabled=true;saveCard.textContent=tr('Zaten kayıtlı','Already saved');}
  row.append(saveCard);result.append(row);
 }
 if(gateway){
  const report=button('AI sonucunu bildir','Report AI result',async()=>{
   const form=el('div','android-ai-item'),reason=el('select','field');
   for(const [v,a,b] of [['unsafe','Uygunsuz içerik','Unsafe content'],['inaccurate','Yanlış bilgi','Incorrect information'],['other','Diğer','Other']]){const o=label(el('option'),a,b);o.value=v;reason.append(o)}
   form.append(label(el('p'),'Bildirim gönderirsen yalnızca üretilen yanıtın ilk 1500 karakteri ve seçtiğin neden inceleme için gönderilir.','If you submit, only the first 1500 characters of generated content and the chosen reason will be sent for review.'),reason);
   const submit=button('Bildirimi gönder','Submit report',async()=>{submit.disabled=true;try{const excerpt=[...data.summary.map(x=>x.text),...data.cards.map(x=>x.question+' '+x.answer)].join('\n').slice(0,1500);
    const r=await fetch(gateway+'/report',{method:'POST',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,reason:reason.value,excerpt})});
    if(!r.ok||!(await r.json()).received)throw Error();form.replaceChildren(label(el('p'),'Bildirim alındı.','Report received.'));}catch{status.textContent=tr('Bildirim gönderilemedi. Tekrar dene.','Report failed. Try again.');submit.disabled=false;}},'btn primary');
   form.append(submit,button('İptal','Cancel',()=>{form.remove();report.disabled=false}));report.disabled=true;result.append(form);
  });result.append(report);
 }
}
const dataCards=()=>data.cards;
const errors={content_restricted:['Bu içerik güvenlik kontrolünden geçemedi.','This content did not pass the safety check.'],daily_limit:['Bugünkü AI kotası doldu.','Today’s AI quota is exhausted.'],rate_limit:['Biraz bekleyip tekrar dene.','Wait a moment and try again.'],unavailable:['AI sunucusu şu an kullanılamıyor.','AI service is currently unavailable.'],provider_limit:['AI sağlayıcı kotası doldu.','AI provider quota reached.']};
async function run(){
 if(busy)return;let p;try{p=prepare({mode:mode.value,text:source.value,minutes:minutes.value,language:document.documentElement.lang})}catch(e){status.textContent=e.message;return}
 const which=engine.value;
 if(which==='cloud'&&(!gateway||!consent.checked)){status.textContent=tr('Bulut işleme için bağlantı ve açık onay gerekir.','Cloud processing requires connection and consent.');return;}
 if(which==='device'&&(!deviceIsReady26()||deviceOp26||deviceBusyVoice26()||devicePending26)){deviceDetails.open=true;status.textContent=tr('Önce uyumlu yerel modeli hazırla veya süren işlemi bitir.','Set up the local model or finish the current operation first.');return}
 busy=true;activeEngine=which;const id=++job;clear();status.textContent=tr('AI çalışıyor…','AI is working…');refresh();
 try{
  let parsed;
  if(which==='cloud'){
   controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),65000);
   try{const r=await fetch(gateway+'/study',{method:'POST',credentials:'omit',redirect:'error',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:p.mode,text:p.source,minutes:p.minutes,language:p.language,consent:true})});const v=await r.json();if(!r.ok){const message=errors[v.error]||['AI isteği başarısız.','AI request failed.'];throw Error(tr(...message))}parsed=validate(v.result,p)}finally{clearTimeout(timeout)}
  }else{
   deviceOp26='assistant';paintDevice26();
   const response=await rpcDevice26('chat',{messages:[{role:'system',content:p.instructions},{role:'user',content:p.input}],schema,maxTokens:1300},180000);parsed=validate(JSON.parse(response.text),p);
  }
  if(id!==job)return;show(parsed,which);status.textContent=tr('Taslak hazır.','Draft ready.');
 }catch(e){if(id===job)status.textContent=e?.name==='AbortError'?tr('İstek durduruldu veya zaman aşımına uğradı.','Request cancelled or timed out.'):String(e.message||e).slice(0,220)}
 finally{if(id===job){if(which==='device'&&deviceOp26==='assistant'){deviceOp26='';paintDevice26()}busy=false;activeEngine='';controller=null;refresh()}}
}
mode.onchange=()=>{clear();consent.checked=false;source.placeholder=mode.value==='plan'?tr('Örn. pediatri sınavına hazırlanmak','E.g. prepare for a pediatrics exam'):tr('Ders metnini buraya yapıştır…','Paste study text here…');refresh()};
engine.onchange=()=>{consent.checked=false;clear();refresh()};source.oninput=()=>{consent.checked=false;clear()};minutes.oninput=clear;
const action=(selector,a,b,m,pdf=false)=>{const target=document.querySelector(selector);if(!target)return;const btt=button(a,b,()=>open(m,pdf),'btn android-ai-open');target.append(btt)};
action('#androidPlanTools','AI ile planla','Plan with AI','plan');
action('#androidResourceTools','AI ile çalış','Study with AI','source');
action('#androidPdfTools','Bu sayfayı AI ile çalış','Study this page with AI','source',true);
const homeAction=button('✦ AI çalışma asistanı','✦ AI study assistant',()=>open('source'),'btn android-ai-home');homeAction.id='androidAiHome';
document.getElementById('androidInsights')?.before(homeAction);
const privacy=$('androidPrivacy');privacy?.append(label(el('p','muted'),'AI: Cihaz içi mod seçildiğinde çalışma metni yerel modelde işlenir. Bulut modu açık onaydan sonra seçilen metni BILVION sunucusu ve OpenAI hizmetine gönderir; diğer kayıtlar otomatik gönderilmez.','AI: on-device mode processes study text locally. Cloud mode sends only the selected text to the BILVION server and OpenAI after consent; other records are not uploaded automatically.'));
refresh();
new MutationObserver(()=>refresh()).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
