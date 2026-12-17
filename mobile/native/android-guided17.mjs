// Guided, resumeable active recall in the existing Study workspace. Local only.
import {allSources,openSource,revealOral} from './android-learning17.mjs';
import {STUDY_LIMITS,sourceParts,makeStudy,currentQuestion,studyTimes,beginRecall,draftStudy,revealStudy,rateStudy,retryQueue,beginRetry,latestWeak,summarizeStudy,reflectStudy,finishStudy,historyWith,normalizeStudy} from './android-guided-core.mjs';
const $=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
const el=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;};
const button=(text,fn,cls='btn')=>{const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;};
const field=(title,input)=>{const n=el('label','workspace-field');n.append(el('span','',title),input);return n;};
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const key='bilvion-guided-study-v1';
const stateError=el('p','muted workspace-status');stateError.setAttribute('role','status');
let state={active:null,history:[]},storageWarning=false;
try{
 const stored=localStorage.getItem(key);
 if(stored){const raw=JSON.parse(stored);if(!raw||raw.version!==1)throw Error('Invalid study storage');
  const active=raw.active===null?null:normalizeStudy(raw.active);
  if(raw.active!==null&&!active)throw Error('Invalid study session');
  const history=Array.isArray(raw.history)?raw.history.filter(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&x.title.length<=160&&Number.isFinite(x.updated)&&Number.isInteger(x.questions)&&x.questions>0&&x.questions<=8&&x.initial&&x.retry&&['again','partial','known'].every(g=>Number.isInteger(x.initial[g])&&x.initial[g]>=0&&x.initial[g]<=8&&Number.isInteger(x.retry[g])&&x.retry[g]>=0&&x.retry[g]<=8)).slice(0,STUDY_LIMITS.history):[];
  state={active,history};
 }
}catch{storageWarning=true;}
function commit(active,history=state.history){
 if(storageWarning){stateError.textContent=tr('Önce okunamayan seans kaydını sıfırla.','Reset the unreadable session record before continuing.');return false;}
 try{localStorage.setItem(key,JSON.stringify({version:1,active,history}));state={active,history};stateError.textContent='';return true;}
 catch{stateError.textContent=tr('Kaydedilemedi. Cihaz depolama alanını kontrol et; mevcut seans değiştirilmedi.','Could not save. Check device storage; the existing session was not changed.');return false;}
}
function change(next){if(next&&commit(next)){renderGuided();return true;}return false;}
const panel=el('details','card guided-study17');panel.id='androidGuidedStudy17';
const head=el('summary','guided-summary17');
const heading=el('span','guided-heading17'),glyph=el('span','study-hub-icon17');glyph.dataset.uiIcon='spark';glyph.setAttribute('aria-hidden','true');
const headingText=el('span','guided-heading-copy17');headingText.append(el('strong','',tr('Akıllı çalışma seansı','Guided study session')),el('small','muted',tr('Oku, hatırla, eksiklerini pekiştir','Read, recall, reinforce')));
heading.append(glyph,headingText);head.append(heading,el('span','guided-chevron17','›'));
const content=el('div','guided-content17');panel.append(head,content,stateError);
const hub=$('androidStudyHub17');if(hub)hub.before(panel);else $('library').querySelector('.pagehead').after(panel);
const homeButton=button(tr('Akıllı çalışma','Guided study'),()=>openGuided(),'btn android-ai-home');homeButton.id='androidGuidedHome17';document.querySelector('#home .android-actions')?.append(homeButton);
function updateHome(){const s=state.active;homeButton.textContent=s&&s.phase!=='done'?tr('Çalışmaya devam et','Resume study'):tr('Akıllı çalışma','Guided study');}
function openGuided(){navigate('library');panel.open=true;panel.scrollIntoView({block:'start',behavior:'smooth'});if(!state.active&&!docs.length&&!loading)loadSources();}
let docs=[],loading=false,sourceToken=0,preferredTopic='',sourceFilter='',selectedKey='',selectedPart=0,manualTitle='',manualText='',selectedMinutes=20,selectedCount=5;
const sourceKey=d=>d.kind+':'+d.id;
const normalize=s=>String(s||'').toLocaleLowerCase('tr-TR').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
const tokens=s=>normalize(s).split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=3);
function recommendation(){
 try{const list=S27.topicStats(readSynapse27()).filter(t=>t.objective.n>=3&&t.objective.correct<t.objective.n).sort((a,b)=>a.objective.correct/a.objective.n-b.objective.correct/b.objective.n||b.due-a.due);return list[0]||null;}catch{return null;}
}
function sortedDocs(){
 const terms=tokens(sourceFilter),topic=tokens(preferredTopic),score=(d,t)=>t.reduce((n,w)=>n+Number(normalize(d.title+' '+(d.topic||'')).includes(w)),0);
 return docs.filter(d=>!terms.length||score(d,terms)===terms.length).sort((a,b)=>score(b,topic)-score(a,topic)||(b.updated||0)-(a.updated||0));
}
async function loadSources(){
 if(loading)return;loading=true;const token=++sourceToken;renderGuided();
 try{const list=await allSources();if(token!==sourceToken)return;docs=list.filter(d=>typeof d.text==='string'&&d.text.trim().length>=40).slice(0,150);}
 catch{stateError.textContent=tr('Kaynaklar okunamadı. Kendi metninle devam edebilirsin.','Could not read sources. You can use your own text.');}
 finally{if(token===sourceToken){loading=false;if(!state.active)renderGuided();}}
}
function setup(){
 content.append(el('p','muted',tr('PDF metni, kayıt transkripti, OCR sayfası veya ders notundan kısa bir öğrenme turu hazırla. Sorular cihazda, kaynak cümlelerinden çıkarılır.','Build a short study loop from PDF text, transcript, OCR page or notes. Questions are extracted on device from source sentences.')));
 const rec=recommendation();
 if(rec){const suggestion=el('div','guided-recommend17');suggestion.append(el('small','muted',tr('Nesnel soru kayıtlarına göre öneri','Suggested from objective question records')),el('strong','',rec.topic),el('small','muted',rec.objective.correct+'/'+rec.objective.n+tr(' son benzersiz soru doğru',' latest unique questions correct')),button(tr('Bu konuya kaynak ara','Find a source for this topic'),()=>{preferredTopic=rec.topic;sourceFilter=rec.topic;selectedKey='';selectedPart=0;renderGuided()}));content.append(suggestion);}
 const filter=el('input','field');filter.type='search';filter.maxLength=100;filter.placeholder=tr('Başlık veya ders adı','Title or subject');filter.value=sourceFilter;
 const select=el('select','field'),which=el('select','field'),preview=el('p','guided-source-preview17'),previewLabel=el('small','muted');
 const ownTitle=el('input','field');ownTitle.maxLength=120;ownTitle.value=manualTitle;const own=el('textarea','field');own.rows=6;own.maxLength=STUDY_LIMITS.sourceChars;own.value=manualText;
 const ownFields=el('div','guided-own17');ownFields.append(field(tr('Konu adı','Topic name'),ownTitle),field(tr('Ders metnin','Your study text'),own));
 const sectionFields=el('div','guided-source-section17');sectionFields.append(field(tr('Çalışılacak bölüm','Study section'),which),previewLabel,preview);
 let chosen=null,parts=[];
 function fillParts(){
  chosen=docs.find(d=>sourceKey(d)===selectedKey)||null;ownFields.hidden=!!chosen;sectionFields.hidden=!chosen;which.replaceChildren();preview.textContent='';previewLabel.textContent='';
  if(!chosen)return;
  const result=sourceParts(chosen.text);parts=result.parts;selectedPart=Math.max(0,Math.min(selectedPart,parts.length-1));which.append(...parts.map((p,i)=>new Option(tr('Bölüm ','Section ')+(i+1)+' / '+parts.length,String(i))));which.value=String(selectedPart);
  const text=parts[selectedPart]?.text||'';preview.textContent=text.slice(0,400)+(text.length>400?'…':'');
  previewLabel.textContent=tr(text.length+' karakter · gerçek kaynak metni',text.length+' characters · source text')+(result.truncated?tr(' · uzun kaynak için ilk 50 bölüm listelendi',' · first 50 sections listed'):'');
 }
 function fillSource(){
  const list=sortedDocs();select.replaceChildren(new Option(tr('Kendi metnimi kullan','Use my own text'),''));
  for(const d of list){const type={resource:tr('Belge','Document'),note:tr('Not','Note'),lecture:tr('Ses metni','Transcript'),ocr:'OCR'}[d.kind]||'';select.append(new Option(type+' · '+d.title,sourceKey(d)));}
  if(selectedKey&&!list.some(d=>sourceKey(d)===selectedKey))selectedKey='';
  select.value=selectedKey;fillParts();
 }
 filter.oninput=()=>{sourceFilter=filter.value;fillSource()};
 select.onchange=()=>{selectedKey=select.value;selectedPart=0;fillParts()};which.onchange=()=>{selectedPart=Number(which.value);fillParts()};
 ownTitle.oninput=()=>manualTitle=ownTitle.value;own.oninput=()=>manualText=own.value;
 const minutes=el('select','field');for(const m of [10,20,30,45])minutes.append(new Option(m+tr(' dakika',' minutes'),String(m)));minutes.value=String(selectedMinutes);minutes.onchange=()=>selectedMinutes=Number(minutes.value);
 const count=el('select','field');for(const n of [3,5,8])count.append(new Option(n+tr(' soru hedefi',' questions target'),String(n)));count.value=String(selectedCount);count.onchange=()=>selectedCount=Number(count.value);
 const row=el('div','guided-fields17');row.append(field(tr('Önerilen süre','Suggested time'),minutes),field(tr('Soru hedefi','Question target'),count));
 const clearFilter=button(tr('Tüm kaynaklar','All sources'),()=>{preferredTopic='';sourceFilter='';selectedKey='';selectedPart=0;renderGuided()});const reload=button(loading?tr('Kaynaklar yükleniyor…','Loading sources…'):tr('Kaynakları yenile','Refresh sources'),loadSources);reload.disabled=loading;
 const sourceActions=el('div','learning-action-row');sourceActions.append(clearFilter,reload);
 content.append(field(tr('Kaynak ara','Find source'),filter),sourceActions,field(tr('Çalışma kaynağı','Study source'),select),sectionFields,ownFields,row);
 fillSource();
 content.append(button(tr('Öğrenme seansını başlat','Start learning session'),()=>{
  try{
   const text=chosen?parts[selectedPart]?.text:own.value;
   if(!text?.trim()||text.trim().length<40){stateError.textContent=tr('En az 40 karakter okunabilir ders metni seç veya yaz.','Select or enter at least 40 characters of readable study text.');return;}
   const source=chosen||{kind:'manual',title:ownTitle.value.trim()||tr('Kendi ders metnim','My study text'),topic:ownTitle.value.trim()};
   const s=makeStudy({source,text,count:selectedCount,minutes:selectedMinutes,language:document.documentElement.lang,id:uid()});
   if(commit(s)){manualText='';manualTitle='';renderGuided();}
  }catch(e){stateError.textContent=String(e?.message||e).slice(0,180);}
 },'btn primary'));
}
function stepper(s){
 const row=el('div','guided-steps17'),step=s.phase==='read'?0:s.phase==='recall'?1:2;
 for(const [i,label] of [tr('Oku','Read'),tr('Hatırla','Recall'),tr('Pekiştir','Reinforce')].entries()){const n=el('span','',label);n.classList.toggle('guided-current17',i===step);n.classList.toggle('guided-past17',i<step||s.phase==='done');if(i===step)n.setAttribute('aria-current','step');row.append(n);}
 return row;
}
function sourceMap(s){
 const map=el('details','guided-map17');map.append(el('summary','',tr('Kaynağın kavram haritası','Source concept map')),el('p','muted',tr('Dallar kaynakta geçen kelimeler ve cümlelerdir; bağlantılar nedensellik iddiası taşımaz.','Branches show source terms and excerpts; links do not assert causality.')));
 const root=el('div','guided-map-root17',s.source.topic||s.source.title),branches=el('div','guided-map-branches17');
 s.questions.forEach(q=>{const d=el('details','guided-map-node17');d.append(el('summary','',q.answer),el('p','learning-quote',q.evidence));branches.append(d);});
 map.append(root,branches);return map;
}
function renderRead(s){
 const time=studyTimes(s.minutes);content.append(el('small','muted',tr(s.questions.length+' kaynağa dayalı hatırlama sorusu hazır.',s.questions.length+' source-grounded recall questions ready.')),el('h3','',tr('Kaynağı anlayarak oku','Read your source for understanding')),el('p','muted',tr('Öneri: '+time.read+' dk oku · '+time.recall+' dk hatırla · '+time.reflect+' dk pekiştir. Süreler zorunlu değildir.','Suggested: '+time.read+' min read · '+time.recall+' min recall · '+time.reflect+' min reinforce. Timing is flexible.')));
 const txt=el('div','guided-reading17');txt.textContent=s.excerpt;txt.tabIndex=0;txt.setAttribute('role','region');txt.setAttribute('aria-label',tr('Seçili öğrenme metni','Selected study text'));content.append(txt,sourceMap(s));
 if(s.source.kind!=='manual')content.append(button(tr('Özgün kaynağı aç','Open original source'),()=>openSource(s.source)));
 content.append(button(tr('Okudum, hatırlamaya geç','Start recall'),()=>change(beginRecall(s)),'btn primary'));
}
let pendingDraft=null,saveTimer=0;
function queueDraft(input,active,kind){
 clearTimeout(saveTimer);pendingDraft={input,id:active.id,phase:active.phase,pass:active.pass,index:active.index,kind};
 saveTimer=setTimeout(flushDraft,240);
}
function flushDraft(){
 clearTimeout(saveTimer);const d=pendingDraft;pendingDraft=null;if(!d)return true;
 const s=state.active;if(!s||s.id!==d.id||s.phase!==d.phase||s.pass!==d.pass||s.index!==d.index)return true;
 const next=d.kind==='reflect'?reflectStudy(s,d.input.value):draftStudy(s,d.input.value);
 if(next===s)return true;return commit(next);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushDraft()});window.addEventListener('pagehide',flushDraft);
function renderRecall(s){
 const q=currentQuestion(s);if(!q)return;
 content.append(el('small','muted',(s.pass===2?tr('Pekiştirme turu','Reinforcement round'):tr('İlk hatırlama turu','First recall round'))+' · '+(s.index+1)+' / '+s.queue.length));
 const progress=el('progress');progress.max=s.queue.length;progress.value=s.index+1;progress.setAttribute('aria-label',tr('Soru sırası','Question progress'));content.append(progress);
 const question=el('div','guided-question17');question.append(el('small','muted',tr('Eksik kavramı kaynak olmadan hatırla','Recall the missing term without notes')),el('h3','',q.question));content.append(question);
 const answer=el('textarea','field');answer.rows=3;answer.maxLength=STUDY_LIMITS.answerChars;answer.value=s.draft;answer.readOnly=s.revealed;answer.placeholder=tr('Cevabını yaz veya önce sesli söyle…','Write your answer or say it aloud first…');answer.oninput=()=>queueDraft(answer,s,'recall');answer.onblur=flushDraft;content.append(field(tr('Hatırladığım','My recall'),answer));
 if(!s.revealed){content.append(button(tr('Kaynak cevabı göster','Reveal source answer'),()=>{clearTimeout(saveTimer);pendingDraft=null;change(revealStudy(state.active,answer.value));},'btn primary'));return;}
 const solution=el('div','guided-solution17');solution.append(el('small','muted',tr('Kaynak cevabı','Source answer')),el('strong','',q.answer),el('p','learning-quote',q.evidence));content.append(solution,el('p','muted',tr('Kendi hatırlama düzeyini seç. Bu bir otomatik sınav puanı değildir.','Rate your own recall. This is not an automated exam grade.')));
 const ratings=el('div','guided-ratings17');for(const [grade,a,b] of [['again','Hatırlayamadım','Missed'],['partial','Kısmen','Partly'],['known','Hatırladım','Recalled']]){ratings.append(button(tr(a,b),()=>change(rateStudy(state.active,grade)),'btn guided-rate17 guided-'+grade));}content.append(ratings);
}
function saveCards(s,onlyWeak){
 const indices=onlyWeak?latestWeak(s):s.questions.map((_,i)=>i);
 const existing=new Set((data.cards||[]).map(c=>String(c.question||'').trim()+'\0'+String(c.answer||'').trim()));const fresh=[];
 for(const i of indices){const q=s.questions[i],question=tr('Boşluğu tamamla: ','Fill the blank: ')+q.question,answer=q.answer;const k=question+'\0'+answer,k0=q.question+'\0'+answer,k1='Boşluğu tamamla: '+k0,k2='Fill the blank: '+k0,k3='Fill in the blank: '+k0;if([k,k0,k1,k2,k3].some(x=>existing.has(x)))continue;existing.add(k);fresh.push({id:uid(),question,answer,topic:(s.source.topic||s.source.title).slice(0,120),due:day()});}
 if(!fresh.length){stateError.textContent=tr('Yeni kart yok; mevcut tekrarların korunuyor.','No new cards; existing reviews are preserved.');return;}
 if(!confirm(tr(fresh.length+' kaynaklı kart tekrar listesine eklensin mi?', 'Add '+fresh.length+' source-grounded cards to review?')))return;
 data.cards.push(...fresh);if(!save()){data.cards.splice(-fresh.length,fresh.length);stateError.textContent=tr('Tekrar kartları kaydedilemedi.','Could not save review cards.');return;}
 render();renderSynapse27();stateError.textContent=tr(fresh.length+' kart tekrar listesine eklendi.',fresh.length+' cards added to review.');
}
function saveReflection(s,value){
 const text=value.trim();if(!text){stateError.textContent=tr('Önce kendi anlatımını yaz.','Enter your explanation first.');return;}
 if(!commit(reflectStudy(s,text)))return;
 const title=(s.source.title+' · '+tr('Kendi anlatımım','My explanation')).slice(0,120),body=tr('# Kendi anlatımım (öz değerlendirme)','# My explanation (self-assessment)')+'\n'+text;
 if(v6.notes.some(n=>n.title===title&&n.body===body)){stateError.textContent=tr('Bu anlatım zaten defterinde.','This explanation is already in the notebook.');return;}
 if(!confirm(tr('Kendi anlatımını ders notlarına eklemek istiyor musun?','Save your explanation to study notes?')))return;
 const note={id:uid(),title,subject:(s.source.topic||s.source.title).slice(0,100),tags:'',body,pinned:false,updated:Date.now()};v6.notes.unshift(note);
 if(!save6()){v6.notes.shift();stateError.textContent=tr('Ders notu kaydedilemedi.','Could not save study note.');return;}
 renderNotebook6();stateError.textContent=tr('Kendi anlatımın ders notlarına eklendi.','Your explanation was added to your notes.');
}
function deepenWithAssistant(s){
 if($('androidAiCancel')&&!$('androidAiCancel').hidden){stateError.textContent=tr('Önce açık AI işlemini tamamla.','Finish the active AI operation first.');return;}
 navigate('coach');document.querySelector('[data-ai-mode="source"]')?.click();
 if($('androidAiMode')?.value!=='source'){toast(tr('AI çalışma modu açılamadı.','Could not open source study mode.'));return;}
 const source=$('androidAiText');source.value=s.excerpt;source.dispatchEvent(new Event('input'));
 source.focus();toast(tr('Kaynak taslak olarak hazır. Motoru seçip işlemi sen başlatabilirsin.','Source draft ready. Choose an engine and start the operation yourself.'));
}
function prepareOral(s){
 try{revealOral(s.questions,s.source)}catch(e){stateError.textContent=String(e?.message||e).slice(0,180);}
}
function renderSummary(s){
 const score=summarizeStudy(s),metrics=el('div','guided-results17');
 for(const [name,n] of [[tr('İlk tur: hatırladım','First: recalled'),score.initial.known],[tr('İlk tur: kısmen','First: partly'),score.initial.partial],[tr('İlk tur: eksik','First: missed'),score.initial.again]]){const b=el('div');b.append(el('strong','',String(n)),el('small','muted',name));metrics.append(b);}
 content.append(el('h3','',s.phase==='done'?tr('Çalışma seansı tamamlandı','Study session completed'):tr('Öğrendiklerini pekiştir','Reinforce your learning')),metrics);
 if(s.pass===2)content.append(el('p','muted',tr('Pekiştirme turu: '+score.retry.known+' hatırladım · '+score.retry.partial+' kısmen · '+score.retry.again+' eksik.', 'Reinforcement: '+score.retry.known+' recalled · '+score.retry.partial+' partly · '+score.retry.again+' missed.')));
 content.append(el('p','muted',tr(score.weak+' kavram için ek tekrar işaretledin. Sonuçlar öz değerlendirmedir, sınav sonucu değildir.',score.weak+' concepts marked for review. These are self-ratings, not exam results.')));
 if(retryQueue(s).length)content.append(button(tr('Eksikleri tekrar sor','Retry missed concepts'),()=>{if(flushDraft())change(beginRetry(state.active));},'btn primary'));
 const row=el('div','learning-action-row');row.append(button(tr('Eksikleri kart yap','Make cards from gaps'),()=>saveCards(state.active,true)),button(tr('Tümünü kart yap','Make cards from all'),()=>saveCards(state.active,false)));content.append(row,sourceMap(s));const deeper=el('div','learning-action-row');deeper.append(button(tr('Asistanla derinleştir','Explore with assistant'),()=>{if(flushDraft())deepenWithAssistant(state.active)}),button(tr('Sesli sözlü prova','Voice oral practice'),()=>{if(flushDraft())prepareOral(state.active)}));content.append(deeper);
 const reflection=el('textarea','field');reflection.rows=5;reflection.maxLength=STUDY_LIMITS.reflectionChars;reflection.value=s.reflection;reflection.placeholder=tr('Bu konuyu bir arkadaşına anlatır gibi kendi cümlelerinle açıklayabilir misin?','Explain the topic in your own words as if teaching a friend.');reflection.oninput=()=>queueDraft(reflection,s,'reflect');reflection.onblur=flushDraft;
 content.append(field(tr('Kendi anlatımım','Teach-back'),reflection),button(tr('Anlatımı deftere kaydet','Save explanation to notebook'),()=>{clearTimeout(saveTimer);pendingDraft=null;saveReflection(state.active,reflection.value)}));
 if(s.phase==='summary')content.append(button(tr('Seansı tamamla','Finish session'),()=>{if(!flushDraft())return;const next=finishStudy(state.active);if(commit(next,historyWith(state.history,next)))renderGuided()},'btn primary'));
 else content.append(button(tr('Yeni çalışma hazırla','Prepare new study'),()=>{if(!flushDraft())return;if(commit(null))renderGuided();},'btn primary'));
}
function historyView(){
 if(!state.history.length)return;
 const details=el('details','guided-history17');details.append(el('summary','',tr('Tamamlanan öğrenme seansları','Completed learning sessions')));
 for(const h of state.history.slice(0,10)){const row=el('div','guided-history-row17');const label=el('div');label.append(el('strong','',h.title),el('small','muted',new Date(h.updated).toLocaleDateString(document.documentElement.lang==='en'?'en-US':'tr-TR')+' · '+h.questions+tr(' soru · öz değerlendirme',' questions · self-rated')));row.append(label,el('span','',''+h.initial.known+'/'+h.questions));details.append(row);}content.append(details);
}
function renderGuided(){
 content.replaceChildren();updateHome();
 if(storageWarning){content.append(el('p','muted',tr('Önceki öğrenme kaydı okunamıyor. Sadece akıllı çalışma seansı kaydını sıfırlayabilirsin. Defter ve diğer veriler korunur.','Previous guided study storage is unreadable. Reset only guided study data; other notes and records are preserved.')),button(tr('Öğrenme kaydını sıfırla','Reset guided study'),()=>{if(!confirm(tr('Öğrenme seansı kaydı silinsin mi?','Delete guided study record?')))return;try{localStorage.removeItem(key);storageWarning=false;state={active:null,history:[]};renderGuided();}catch{stateError.textContent=tr('Kayıt silinemedi.','Could not delete record.');}}));return;}
 const s=state.active;if(!s)setup();else{
  content.append(stepper(s),el('strong','guided-source-title17',s.source.title));
  if(s.phase==='read')renderRead(s);else if(s.phase==='recall')renderRecall(s);else renderSummary(s);
  if(s.phase!=='done')content.append(button(tr('Bu seansı bırak','Discard this session'),()=>{if(!confirm(tr('Yarım kalan öğrenme seansı ve taslağı silinsin mi? Önceki seanslar ve kaynaklar korunur.','Discard this unfinished session and draft? Earlier sessions and sources are preserved.')))return;clearTimeout(saveTimer);pendingDraft=null;if(commit(null))renderGuided();}));
 }
 if(!s||s.phase==='done')historyView();
}
panel.ontoggle=()=>{if(panel.open&&!state.active&&!docs.length&&!loading)loadSources();};
const privacy=$('androidPrivacy');if(privacy){privacy.append(button(tr('Akıllı çalışma geçmişini sil','Delete guided study history'),()=>{if(!confirm(tr('Akıllı çalışma seansı, yanıt taslakları ve seans geçmişi silinsin mi? Defter ve tekrar kartların korunur.','Delete guided study session, answer drafts and history? Notes and review cards are preserved.')))return;clearTimeout(saveTimer);pendingDraft=null;try{localStorage.removeItem(key);state={active:null,history:[]};storageWarning=false;renderGuided();toast(tr('Akıllı çalışma geçmişi silindi.','Guided study history deleted.'));}catch{toast(tr('Kayıt silinemedi.','Could not delete record.'));}}));}
renderGuided();
