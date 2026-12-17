import {searchSources,SEARCH_LIMITS,dailyReview,oralQuestions} from './android-learning-core.mjs';
import {localQuiz} from './android-ai-core.mjs';
import {dbAll} from './android-workspace-core.mjs';
const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
const button=(txt,action,cls='btn')=>{const b=el('button',cls,txt);b.type='button';b.onclick=action;return b;};
const status=()=>{const p=el('p','muted workspace-status');p.setAttribute('role','status');return p;};
const field=(title,input)=>{const l=el('label','workspace-field');l.append(el('span','',title),input);return l;};
const resourceLabel={resource:['PDF / kaynak','PDF / resource'],note:['Ders notu','Study note'],lecture:['Ders kaydı metni','Lecture transcript'],ocr:['Taranmış PDF sayfası','Scanned PDF page']};
async function allSources(){
 const docs=[];
 const resources=await libRequest('getAll');
 for(const r of resources)if(typeof r.text==='string'&&r.text.trim())docs.push({id:String(r.id),kind:'resource',title:r.title,topic:r.topic,text:r.text,updated:r.created||0});
 for(const n of v6.notes||[])if(typeof n.body==='string'&&n.body.trim())docs.push({id:String(n.id),kind:'note',title:n.title,topic:n.subject,text:n.body,updated:n.updated||0});
 for(const l of await dbAll('lectures'))if(typeof l.transcript==='string'&&l.transcript.trim())docs.push({id:String(l.id),kind:'lecture',title:l.title,topic:l.title,text:l.transcript,updated:l.updated||0});
 const ids=new Set(resources.map(r=>String(r.id)));
 for(const r of await dbAll('ocr'))if(ids.has(r.resourceId)&&typeof r.text==='string'&&r.text.trim())docs.push({...r,kind:'ocr',title:r.title+' · '+tr('Sayfa ','Page ')+r.page});
 return docs.sort((a,b)=>(b.updated||0)-(a.updated||0));
}
function revealOral(qs,doc){
 const pool=BILVIONViva.dedupe(oralQuestions(qs,doc,document.documentElement.lang));
 if(!pool.length)throw Error(tr('Kaynağa bağlı yeterli soru bulunmadı.','No source-grounded questions found.'));
 if(v23.active){navigate('vivaVoice');toast(tr('Açık sözlü provan korunuyor.','Your active oral practice is preserved.'));return;}
 if(v4.active||paper10||v19.active||v27.active){toast(tr('Önce açık sınav veya tekrar oturumunu tamamla.','Finish the active exam or review first.'));return;}
 openSynapseVoice27(pool.map(q=>({q})));$('voiceStyle23').value='coach';$('voiceFollow23').value='1';$('voiceEngine23').value='auto';$('voiceConsent23').checked=false;updateVoiceSetup23();
 $('vivaVoice').querySelector('[data-workspace-tab="0"]')?.click();
}
function quizSource(text,doc,count=5){try{revealOral(localQuiz({text:text.slice(0,12000),language:document.documentElement.lang,count}),doc)}catch(e){toast(String(e.message||e).slice(0,180))}}
async function openSource(hit){
 try{
  if(hit.kind==='resource'||hit.kind==='ocr'){const r=(await libRequest('getAll')).find(x=>String(x.id)===(hit.resourceId||hit.id));if(!r)throw Error();await openReader18(r);if(hit.kind==='ocr'&&reading18?.resource.id===r.id&&reading18.kind==='pdf'&&Number.isInteger(hit.page))await goPage18(hit.page);return;}
  if(hit.kind==='note'&&globalThis.BilvionWorkspaceActions?.openNote(hit.id))return;
  if(hit.kind==='lecture'){await globalThis.BilvionWorkspaceActions?.openLecture(hit.id);return;}
  throw Error();
 }catch{toast(tr('Kaynak artık bulunamıyor. Aramayı yenile.','Source unavailable. Refresh the search.'))}
}
function askFromHit(hit){
 navigate('coach');if($('androidAiCancel')&&!$('androidAiCancel').hidden){toast(tr('Açık AI işlemini önce tamamla.','Finish the active AI operation first.'));return}document.querySelector('[data-ai-mode="question"]')?.click();
 if($('androidAiMode').value!=='question'){toast(tr('Açık AI işlemini önce tamamla.','Finish the active AI operation first.'));return}
 const text=$('androidAiText'),question=$('androidAiQuestion');text.value=hit.text;text.dispatchEvent(new Event('input'));question.value='';question.dispatchEvent(new Event('input'));question.focus();
}
// One local search surface for PDF text, notebook documents, and lecture transcripts.
const searchBox=el('details','card learning-search');searchBox.id='androidLearningSearch';searchBox.append(el('summary','',tr('Kaynaklarımda akıllı ara','Search my study sources')),el('p','muted',tr('PDF metinleri, ders notları ve ders kayıtlarında cihaz içi arama. Sayfa numarası bilinmiyorsa yalnızca gerçek kaynak alıntısı gösterilir.','Private on-device search across extracted PDF text, notes and transcripts. No guessed page numbers.')));
const term=el('input','field');term.type='search';term.maxLength=180;term.placeholder=tr('Örn. surfaktan mekanizması','e.g. photosynthesis mechanism');
const scope=el('select','field');scope.append(new Option(tr('Tüm kaynaklar','All sources'),'all'),...Object.entries(resourceLabel).map(([kind,labels])=>new Option(tr(...labels),kind)));
const form=el('form','learning-search-form'),searchStatus=status(),results=el('div','learning-search-results');const submit=el('button','btn primary',tr('Ara','Search'));submit.type='submit';
form.append(field(tr('Aranan konu','Search topic'),term),field(tr('Kaynak türü','Source type'),scope),submit);searchBox.append(form,searchStatus,results);$('library').querySelector('.pagehead').after(searchBox);
let searchJob=0;form.onsubmit=async e=>{e.preventDefault();const q=term.value.trim(),id=++searchJob;if(q.length<2){searchStatus.textContent=tr('Bir anahtar kavram yaz.','Enter a search concept.');return;}submit.disabled=true;searchStatus.textContent=tr('Kaynaklar aranıyor…','Searching sources…');results.replaceChildren();
 try{const docs=await allSources(),r=searchSources(docs,q,{scope:scope.value});if(id!==searchJob)return;
  searchStatus.textContent=tr(r.searched+' kaynakta '+r.hits.length+' alıntı bulundu.',r.hits.length+' passages found in '+r.searched+' sources.')+(r.truncated?tr(' Arama sınırı nedeniyle bazı uzun/eski kaynaklar taranmadı.',' Some long/older sources were omitted by the search limit.'):'');
  if(!r.hits.length){results.append(el('p','muted',tr('Eşleşme bulunamadı. Başka anahtar kelimeler dene; taranmış PDF için çıkarılmış metin gerekir.','No match. Try other keywords; scanned PDFs require extracted text.')));return;}
  for(const h of r.hits){const card=el('article','learning-search-hit'),actions=el('div','learning-action-row');
   card.append(el('small','muted',tr(...resourceLabel[h.kind])+(h.topic?' · '+h.topic:'')),el('h3','',h.title||tr('Adsız kaynak','Untitled source')),el('p','learning-quote',h.text));
   actions.append(button(tr('Kaynağı aç','Open source'),()=>openSource(h)),button(tr('AI ile çalış','Study with AI'),()=>askFromHit(h)),button(tr('Sözlü prova','Oral practice'),()=>{
    const d=docs.find(x=>x.kind===h.kind&&x.id===h.id);
    const from=Math.max(0,h.offset-1000),excerpt=d?.text.slice(from,from+12000)||h.text;quizSource(excerpt,d||h,5);
   }));card.append(actions);results.append(card);
  }
 }catch(e){if(id===searchJob)searchStatus.textContent=tr('Kaynaklar okunamadı. Yeniden dene.','Could not read sources. Retry.')}finally{if(id===searchJob)submit.disabled=false;}
};
scope.onchange=()=>{searchJob++;submit.disabled=false;results.replaceChildren();searchStatus.textContent='';};
term.oninput=()=>{searchJob++;submit.disabled=false;results.replaceChildren();searchStatus.textContent='';};

// Bring fresh learning material to the existing real voice-practice flow.
const oralForm=el('details','learning-oral-source');oralForm.id='androidSourceOral';oralForm.append(el('summary','',tr('Ders kaynağımdan sözlü soru hazırla','Prepare oral questions from a source')));
const docSelect=el('select','field'),part=el('select','field'),oralText=el('textarea','field'),oralStatus=status();oralText.rows=5;oralText.maxLength=12000;oralText.placeholder=tr('Kaynağı seç veya kendi ders metnini yapıştır.','Select a source or paste your study text.');
let oralDocs=[],oralChunks=[];
function partsFor(d){const chunks=[];let start=0;while(start<d.text.length&&chunks.length<40){let end=Math.min(d.text.length,start+10000);if(end<d.text.length){let cut=d.text.lastIndexOf('\n',end);if(cut>start+6000)end=cut+1;}chunks.push(d.text.slice(start,end));start=end;}return chunks;}
function chooseDoc(){const d=oralDocs[Number(docSelect.value)],custom=docSelect.value===''||!d;oralChunks=custom?[]:partsFor(d);part.replaceChildren(...oralChunks.map((x,i)=>new Option(tr('Metin bölümü ','Text section ')+(i+1),String(i))));part.disabled=!oralChunks.length;if(oralChunks.length)oralText.value=oralChunks[0];}
docSelect.onchange=chooseDoc;part.onchange=()=>{if(oralChunks[Number(part.value)])oralText.value=oralChunks[Number(part.value)]};
const refreshSources=button(tr('Kaynakları yenile','Refresh sources'),async()=>{try{oralDocs=(await allSources()).slice(0,SEARCH_LIMITS.docs);docSelect.replaceChildren(new Option(tr('Kendi metnim','My own text'),''),...oralDocs.map((d,i)=>new Option(tr(...resourceLabel[d.kind])+' · '+d.title,String(i))));oralStatus.textContent=tr(oralDocs.length+' metin kaynağı hazır.',oralDocs.length+' text sources ready.')}catch{oralStatus.textContent=tr('Kaynaklar okunamadı.','Could not load sources.')}});
const oralCount=el('select','field');[1,3,5,8].forEach(n=>oralCount.append(new Option(String(n),String(n))));oralCount.value='5';
oralForm.append(refreshSources,field(tr('Kaynak','Source'),docSelect),field(tr('Metin bölümü','Text section'),part),field(tr('Prova metni','Practice text'),oralText),field(tr('Soru sayısı','Question count'),oralCount),button(tr('Kaynağa dayalı prova hazırla','Prepare source-grounded practice'),()=>{if(v23.active){toast(tr('Açık provan korunuyor.','Your active practice is preserved.'));return}const doc=docSelect.value===''?{kind:'note',title:tr('Kendi ders metnim','My study text'),topic:tr('Kaynak provası','Source practice')}:oralDocs[Number(docSelect.value)];quizSource(oralText.value,doc||{title:'BILVION'},Number(oralCount.value))},'btn primary'),oralStatus);
$('voiceSetup23').append(oralForm);oralForm.ontoggle=()=>{if(oralForm.open&&!oralDocs.length)refreshSources.click()};
docSelect.append(new Option(tr('Kendi metnim','My own text'),''));part.disabled=true;

// Personalized daily plan directly from existing Synapse evidence and schedule.
const reviewBox=el('section','card learning-review-plan');reviewBox.id='androidDailyReview';const budget=el('select','field'),reviewDisplay=el('div','learning-review-summary'),reviewStatus=status();
for(const n of [5,10,15,20,30,45,60])budget.append(new Option(n+tr(' dakika',' minutes'),String(n)));
let pref;try{pref=localStorage.getItem('bilvion-review-budget-v17')}catch{}budget.value=[5,10,15,20,30,45,60].includes(Number(pref))?pref:'15';
const plan=()=>dailyReview(readSynapse27(),{minutes:Number(budget.value)});
function renderReview(){const p=plan();reviewDisplay.replaceChildren();
 if(v27.active){reviewDisplay.append(el('strong','',tr('Yarım kalan tekrar oturumun var.','You have an unfinished review session.')));return}
 if(!p.picked.length){reviewDisplay.append(el('p','muted',tr('Bugün zamanı gelen tekrar yok. Yeni bir soru çöz veya dinlen.','No reviews due today. Practice a new question or take a break.')));return}
 reviewDisplay.append(el('strong','learning-review-main',p.picked.length+tr(' soru · yaklaşık ',' questions · about ')+p.estimatedMinutes+tr(' dk',' min')),el('small','muted',p.total+tr(' zamanı gelen soru · ',' due questions · ')+p.wrong+tr(' nesnel yanlış/boş seçildi.',' objective mistakes selected.')));
 const list=el('div','learning-topic-list');for(const t of p.topics.slice(0,5)){const row=el('div','learning-topic-row');row.append(el('span','',t.name),el('strong','',String(t.count)));list.append(row)}reviewDisplay.append(list);
}
const startReview=button(tr('Bugünkü tekrarı başlat','Start today’s review'),()=>{const p=plan();if(v27.active){startSynapse27();return}if(!p.picked.length){renderReview();return}
 const picker=$('synapseCount27'),options=[...picker.options].map(x=>Number(x.value)).filter(Number.isFinite).sort((a,b)=>a-b),count=options.find(x=>x>=p.picked.length)||options.at(-1);if(count)picker.value=String(count);navigate('synapse');startSynapse27(p.picked);renderReview();
},'btn primary');
const oralReview=button(tr('Yanlışları sözlü çalış','Practice mistakes orally'),()=>{const p=plan();const list=p.picked.filter(x=>x.channels?.objective&&x.channels.objective.result!=='correct');if(!list.length){reviewStatus.textContent=tr('Seçili rotada nesnel yanlış yok.','No objective mistakes in this plan.');return}openSynapseVoice27(list)});
reviewBox.append(el('h2','',tr('Günlük akıllı tekrar','Smart daily review')),field(tr('Bugünkü ayırabileceğin süre','Time available today'),budget),reviewDisplay,el('div','learning-action-row'),reviewStatus);reviewBox.querySelector('.learning-action-row').append(startReview,oralReview);
$('synapse').querySelector('.pagehead').after(reviewBox);
budget.onchange=()=>{try{localStorage.setItem('bilvion-review-budget-v17',budget.value)}catch{}renderReview()};
const synapseObserver=new MutationObserver(()=>{if($('synapse').classList.contains('active'))renderReview()});synapseObserver.observe($('synapse'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('synapse').classList.contains('active'))renderReview()});
let reviewSig='';setInterval(()=>{if(document.hidden||!$('synapse').classList.contains('active'))return;const sig=JSON.stringify([v27.active?.id,v27.events.length,v4.attempts.length,data.cards.length,day()]);if(sig!==reviewSig){reviewSig=sig;renderReview()}},5000);
renderReview();

const gateway=globalThis.BilvionAndroid?.aiGateway||'';
const cloudPanel=el('details','learning-oral-source'),cloudInfo=status();
cloudPanel.id='androidOralCloud';cloudPanel.append(el('summary','',tr('İsteğe bağlı bulut hoca','Optional cloud tutor')),cloudInfo);
let cloudOralReady=false,cloudAudioReady=false,cloudChecking=false;
const voiceOption=$('voiceAIOption23'),voiceConsent=$('voiceConsent23');
function cloudState(){
 aiReady23=cloudOralReady;aiStatusKnown23=true;voiceOption.hidden=!gateway;voiceOption.disabled=!cloudOralReady;
 $('voiceConnection23').textContent=cloudOralReady?tr('Bulut hoca sunucusu etkin · açık onay gerekli.','Cloud tutor server enabled · consent required.'):tr('Cihaz içi sözlü prova kullanılabilir. Bulut henüz doğrulanmadı.','On-device oral practice available. Cloud not verified.');
 if(!gateway)cloudInfo.textContent=tr('Bulut sunucusu henüz yapılandırılmamış.','Cloud server not configured.');
 else cloudInfo.textContent=cloudOralReady?tr('Metin değerlendirmesi etkin. ','Text evaluation enabled. ')+(cloudAudioReady?tr('Ses transkripsiyonu etkin.','Audio transcription enabled.'):tr('Ses gönderimi kapalı; yazılı cevap veya cihaz ses tanımasını kullan.','Audio upload disabled; use text or device dictation.')):tr('Bulut hoca etkin değil veya henüz kontrol edilmedi.','Cloud tutor is disabled or not checked yet.');
 if(!v23.active&&$('voiceEngine23').value==='ai'&&!cloudOralReady)$('voiceEngine23').value='auto';
 updateVoiceSetup23();updateVoiceControls23();
}
const checkCloud=button(tr('Sunucu durumunu kontrol et','Check server availability'),async()=>{
 if(!gateway||cloudChecking||voiceBusy23)return;cloudChecking=true;checkCloud.disabled=true;
 try{const r=await fetch(gateway+'/status',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)}),v=await r.json();cloudOralReady=r.ok&&v.available===true&&v.oral===true;cloudAudioReady=cloudOralReady&&v.audio===true;}catch{cloudOralReady=cloudAudioReady=false}finally{cloudChecking=false;checkCloud.disabled=false;cloudState();}
});
checkCloud.hidden=!gateway;cloudPanel.append(checkCloud);$('voiceSetup23').append(cloudPanel);
// Also accessible when resuming a cloud session after the app was restarted.
$('voiceActive23').prepend(button(tr('Bulut bağlantısını kontrol et','Check cloud connection'),()=>checkCloud.click(),'btn learning-cloud-active-check'));
$('voiceActive23').querySelector('.learning-cloud-active-check').hidden=!gateway;
// Old Android account-key panels remain inert. Replace status hooks invoked by
// legacy navigation; the PWA itself and its owner API remain unchanged.
paintVoiceKey24=function(){cloudState()};
refreshAI23=async function(){cloudState()};
const originalVoiceControls=updateVoiceControls23;
updateVoiceControls23=function(){const r=originalVoiceControls.apply(this,arguments);if(!cloudAudioReady){for(const id of ['voiceRecord23','voiceRecordStop23','voiceTranscribe23'])$(id).hidden=true;}return r};
const originalVoiceSetup=updateVoiceSetup23;
updateVoiceSetup23=function(){const r=originalVoiceSetup.apply(this,arguments);$('voiceConsentRow23').hidden=$('voiceEngine23').value!=='ai'||!gateway;return r};
voiceOption.textContent=tr('Bulut AI hoca · ortak güvenli sunucu','Cloud tutor · shared secure gateway');
$('voiceConsentRow23').classList.remove('android-panel-hidden');voiceConsent.checked=false;
requestVoice23=async function(path,body,form=false){
 if(!gateway||!cloudOralReady||v23.active?.engine!=='ai'||v23.active?.aiConsent!==true)throw Error(tr('Bulut hoca etkin değil veya oturum onayı yok.','Cloud tutor inactive or no session consent.'));
 const controller=new AbortController();voiceAbort23=controller;const timer=setTimeout(()=>controller.abort(),path==='ai/viva/transcribe'?95000:65000);
 try{
  let response;
  if(path==='ai/viva'&&!form){if(body?.consent!==true)throw Error('Consent required');response=await fetch(gateway+'/oral',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,language:document.documentElement.lang})});}
  else if(path==='ai/viva/transcribe'&&form&&cloudAudioReady){const audio=body.get('audio');if(!(audio instanceof Blob)||!audio.size)throw Error('No audio');response=await fetch(gateway+'/transcribe',{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{'Content-Type':audio.type.split(';')[0],'X-Bilvion-Consent':'true'},body:audio});}
  else throw Error(tr('Bu bulut işlemi etkin değil.','This cloud operation is disabled.'));
  const value=await response.json();if(!response.ok)throw Error(value.error==='daily_limit'?tr('Bulut hizmeti kotası doldu. Cevabın cihazda korunuyor.','Cloud quota reached. Your answer is retained.'):value.error==='rate_limit'?tr('İstek sınırı. Bir dakika sonra tekrar dene.','Rate limit. Retry in one minute.'):tr('Bulut isteği tamamlanamadı. Cevabın korunuyor.','Cloud request failed. Your answer is retained.'));
  return path==='ai/viva'?value.result:value;
 }finally{clearTimeout(timer)}
};
cloudState();
// Preserve in-progress exam/review sessions even if the user changes routes
// between source selection and pressing Start.
const originalStartVoice=startVoice23;
startVoice23=function(){if(v4.active||paper10||v19.active||v27.active){toast(tr('Önce açık sınav veya tekrar oturumunu tamamla.','Finish the active exam or review first.'));return;}return originalStartVoice.apply(this,arguments)};

// Shared source catalog, physical-page links and source handling for guided study.
export {allSources,openSource,revealOral};
