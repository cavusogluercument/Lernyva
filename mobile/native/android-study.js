'use strict';
(()=>{
 const core=globalThis.BilvionStudyCore,$=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const btn=(text,fn,cls='btn')=>{const b=make('button',cls,text);b.type='button';b.onclick=fn;return b};
 const key='bilvion-study-roadmap-v1',sceneKey='bilvion-study-scene-v1';
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
 const write=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{toast(tr('Tercih kaydedilemedi.','Unable to save preference.'));return false}};
 let goal=null;try{goal=core.normalize(JSON.parse(read(key)),day())}catch{}
 const scenes={classic:{tr:'Klasik kütüphane',en:'Classic library',sound:'brown'},daylight:{tr:'Gün ışığı',en:'Daylight',sound:'wind'},night:{tr:'Gece kütüphanesi',en:'Night library',sound:'rain'},plain:{tr:'Sade',en:'Plain',sound:null}};
 let scene=Object.hasOwn(scenes,read(sceneKey))?read(sceneKey):'classic',ownedSound='',audioOn=false;
 const timer=document.querySelector('#home .timer-card'),overlay=$('focusOverlay');
 const soundButton=n=>document.querySelector('[data-sound="'+n+'"]');
 function stopAudio(){if(ownedSound){const b=soundButton(ownedSound);if(b?.classList.contains('on'))b.click()}ownedSound='';audioOn=false;paintScene()}
 function toggleAudio(){
  if(audioOn){stopAudio();return}
  const name=scenes[scene].sound;if(!name)return;
  // The existing mixer is shared with the legacy screen. Stop other sounds to avoid layering.
  for(const b of document.querySelectorAll('[data-sound].on'))b.click();
  const b=soundButton(name);if(!b)return;b.click();
  if(b.classList.contains('on')){ownedSound=name;audioOn=true;}paintScene();
 }
 function chooseScene(v){if(!scenes[v])return;if(audioOn)stopAudio();scene=v;write(sceneKey,v);paintScene()}
 const controls=[],scenePick=(overlayMode=false)=>{
  const row=make('div','study-scene-row'),select=make('select','study-scene-select');select.setAttribute('aria-label',tr('Çalışma atmosferi','Study atmosphere'));
  Object.entries(scenes).forEach(([k,m])=>select.append(new Option(tr(m.tr,m.en),k)));
  select.onchange=()=>chooseScene(select.value);
  const audio=btn('',toggleAudio,'study-scene-audio');
  const volume=make('input','study-scene-volume');volume.type='range';volume.min=0;volume.max=100;volume.value=$('volume')?.value||'25';volume.setAttribute('aria-label',tr('Ses düzeyi','Sound volume'));volume.oninput=()=>{if($('volume')){$('volume').value=volume.value;$('volume').dispatchEvent(new Event('input'));}for(const c of controls)c.volume.value=volume.value;};
  row.append(select,audio);if(overlayMode)row.append(volume);else{volume.hidden=true;row.append(volume)}
  controls.push({select,audio,volume});return row;
 };
 const sceneBar=scenePick();sceneBar.id='androidStudyAtmosphere';timer.append(sceneBar);
 const overlayBar=scenePick(true);overlayBar.id='androidStudyOverlayAtmosphere';overlay.append(overlayBar);
 function paintScene(){
  timer.dataset.studyScene=scene;overlay.dataset.studyScene=scene;
  for(const {select,audio} of controls){select.value=scene;audio.textContent=audioOn?tr('Sesi kapat','Sound off'):tr('Sesi aç','Sound on');audio.disabled=!scenes[scene].sound;audio.setAttribute('aria-pressed',String(audioOn))}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAudio()});window.addEventListener('pagehide',stopAudio);
 const app=globalThis.Capacitor?.Plugins?.App;if(app?.addListener)Promise.resolve(app.addListener('appStateChange',s=>{if(!s.isActive)stopAudio()})).catch(()=>{});
 paintScene();
 const homeCard=make('section','card study-roadmap-card');homeCard.id='androidStudyRoadmap';
 const planCard=make('details','card study-roadmap-editor');planCard.id='androidStudyGoalEditor';
 const editorTitle=make('summary','',tr('Sınav hedefi ve öğrenme rotası','Exam goal & learning roadmap'));planCard.append(editorTitle);
 const editor=make('div','study-editor-fields');
 const field=(label,control)=>{const w=make('label','study-field');w.append(make('span','',label),control);return w};
 const title=make('input','field');title.maxLength=90;title.placeholder=tr('Örn. Pediatri, YDS, TYT','e.g. Pediatrics, IELTS');
 const date=make('input','field');date.type='date';date.min=day();
 const budget=make('input','field');budget.id='androidStudyBudget';budget.type='number';budget.min=20;budget.max=360;budget.step=5;budget.value='90';
 const target=make('input','field');target.id='androidStudyTarget';target.type='number';target.min=50;target.max=100;target.step=5;target.value='80';
 const topics=make('textarea','field');topics.rows=4;topics.maxLength=6000;topics.placeholder=tr('Her satıra bir konu yaz\nÖrn. Yenidoğan\nSolunum sistemi','One topic per line\ne.g. Algebra\nGeometry');
 const message=make('p','study-editor-status');message.setAttribute('role','status');
 const save=btn(tr('Rotayı oluştur / güncelle','Create / update roadmap'),()=>{
  const raw={title:title.value,date:date.value,budget:Number(budget.value),target:Number(target.value),topics:topics.value.split(/\n/).filter(t=>t.trim())};
  const next=core.revise(raw,goal,day());
  if(!next||next.date<day()){message.textContent=tr('Geçerli sınav adı, bugünden ileri tarih, 20–360 dk, %50–100 doğruluk hedefi ve en az bir konu gir.','Enter an exam, a valid future date, 20–360 min, 50–100% accuracy target and at least one topic.');return}
  if(write(key,JSON.stringify(next))){goal=next;message.textContent=tr('Rotan hazır. Mevcut konuların ilerlemesi korundu.','Roadmap ready. Existing topic progress preserved.');planCard.open=false;refresh();}
 },'btn primary');
 const remove=btn(tr('Hedefi kaldır','Remove goal'),()=>{if(goal&&confirm(tr('Yalnız sınav rotası kaldırılacak. Çalışma kayıtların korunur.','Remove only the exam roadmap? Study records remain.'))&&write(key,'null')){goal=null;fill();refresh()}});
 editor.append(field(tr('Sınav adı','Exam name'),title),field(tr('Sınav tarihi','Exam date'),date),field(tr('Günlük ayırabileceğin dakika','Available minutes per day'),budget),field(tr('Pratik doğruluk hedefi (%)','Practice accuracy target (%)'),target),field(tr('Çalışılacak konular (satır başına bir konu)','Topics (one per line)'),topics),save,remove,message);
 const list=make('div','study-topic-list');list.id='androidStudyTopicList';planCard.append(editor,list);
 const planner=$('planner');const anchor=planner.querySelector('.android-page-actions')||planner.querySelector('.pagehead');anchor.after(planCard);
 ($('androidTodayPlan')||document.querySelector('#home .dashboard')).after(homeCard);
 function fill(){title.value=goal?.title||'';date.value=goal?.date||'';budget.value=String(goal?.budget||90);target.value=String(goal?.target||80);topics.value=goal?.topics.map(t=>t.name).join('\n')||'';}
 function openEditor(){navigate('planner');planCard.open=true;planCard.scrollIntoView({block:'start',behavior:'smooth'});title.focus()}
 function startTopic(topic){
  if(running||phaseStarted>0){navigate('home');$('start').scrollIntoView({block:'center'});toast(tr('Açık seansın korunuyor. Önce onu tamamla.','Your current session is preserved. Finish it first.'));return;}
  if(data.settings.focus>goal.budget){toast(tr('Odak süren günlük bütçeyi aşıyor. Sayaç ayarından süreyi kısalt.','Focus length exceeds daily budget. Shorten it in timer settings.'));$('timerSettings').click();return;}
  const name=(goal.title+' · '+topic.name).slice(0,150);
  let task=data.tasks.find(t=>!t.done&&t.title===name);
  if(!task)task=addTask(name,goal.title,'Normal');
  if(!task)return;setMode('focus');selected=task.id;render();persistTimer();navigate('home');startTimer();$('start').scrollIntoView({block:'center'});
 }
 function topicCheck(topic){
  if(v4.active){navigate('simulator');toast(tr('Açık denemen korunuyor. Önce tamamla.','Your existing exam is preserved. Finish it first.'));return}
  if(typeof paper10!=='undefined'&&paper10){navigate('immersiveExam');return}
  if(typeof guardActive20==='function'&&!guardActive20()){toast(tr('Önce açık çalışma veya prova işlemini tamamla.','Finish the current study or practice session first.'));return}
  const questions=core.diagnostic(v4.bank,v4.attempts,topic.name,8);
  if(questions.length<3){
   navigate('simulator');const tabs=$('simulator').querySelectorAll('[data-workspace-tab]');tabs[1]?.click();
   const input=$('bankTopic');if(input)input.value=topic.name;
   toast(tr('Bu konu için en az 3 soru ekle; kaynaklarından soru da üretebilirsin.','Add at least 3 questions for this topic, or build questions from a source.'));return;
  }
  if(!confirm(tr(topic.name+' · '+questions.length+' soruluk tanı testi başlatılsın mı?',topic.name+' · Start a '+questions.length+' question diagnostic?')))return;
  startExam4((goal.title+' · '+topic.name+' · '+tr('Tanı testi','Diagnostic')).slice(0,150),questions,Math.max(5,questions.length*2),0);
 }
 function mark(name,score){const next=core.rate(goal,name,score,day());if(next&&write(key,JSON.stringify(next))){goal=next;refresh();toast(tr('Tekrar tarihi güncellendi.','Review date updated.'))}}
 function refresh(){
  const plan=core.smartReviewPlan(goal,day(),data.settings.focus,v4.attempts);
  homeCard.replaceChildren();list.replaceChildren();
  const head=make('div','study-roadmap-head');head.append(make('h2','',tr('Sınav rotam','My exam roadmap')),btn(goal?tr('Düzenle','Edit'):tr('Hedef ekle','Set goal'),openEditor,'android-dash-link'));homeCard.append(head);
  if(!plan){homeCard.append(make('p','study-roadmap-note',tr('Sınav tarihini, konularını ve ayırabileceğin süreyi gir. Bugünün çalışma rotasını oluştur.','Set your exam date, topics and available time to build today’s roadmap.')));return}
  const evidence=core.evidence(v4.attempts,plan.goal.topics.map(t=>t.name),plan.goal.target),measured=evidence.filter(x=>x.total>=5),need=evidence.filter(x=>x.status==='needs-review'),unmeasured=evidence.filter(x=>x.status==='insufficient');
  const bankReady=plan.goal.topics.filter(t=>core.diagnostic(v4.bank,v4.attempts,t.name,8).length>=3);
  const target=[...need,...unmeasured,...measured].find(t=>bankReady.some(x=>x.name===t.name));
  const p=make('div','study-roadmap-progress');const left=make('div');left.append(make('strong','study-goal-title',plan.goal.title),make('small','',plan.days<0?tr('Sınav tarihi geçti','Exam date passed'):plan.days===0?tr('Sınav bugün','Exam today'):plan.days+tr(' gün kaldı',' days left')));
  const progress=make('div','study-roadmap-count');progress.append(make('strong','',plan.reviewed+'/'+plan.goal.topics.length),make('small','',tr('İşaretlenen konu','Topics assessed')));p.append(left,progress);homeCard.append(p);
  const bar=make('progress','study-roadmap-bar');bar.max=plan.goal.topics.length;bar.value=plan.reviewed;bar.setAttribute('aria-label',tr('Öz değerlendirilen konu sayısı','Self-assessed topics'));homeCard.append(bar);
  const evidenceCard=make('div','study-evidence-summary');evidenceCard.append(make('strong','',tr('Soru performansı · hedef %','Question evidence · target ')+plan.goal.target+(document.documentElement.lang==='en'?'%':'')),make('small','',measured.length?measured.length+'/'+plan.goal.topics.length+tr(' konuda en az 5 farklı soru',' topics with at least 5 distinct questions'):tr('Henüz yeterli soru ölçümü yok.','Not enough question evidence yet.')));
  if(need.length)evidenceCard.append(make('small','',need.length+tr(' konu ek tekrar istiyor.',' topics need review.')));
  homeCard.append(evidenceCard);
  const weekly=core.weeklyReport(data.sessions,v4.attempts,day(),goal?.target||80),weeklyCard=make('section','study-weekly-report');
  weeklyCard.setAttribute('aria-label',tr('Son yedi günün öğrenme özeti','Last seven days learning summary'));
  weeklyCard.append(make('strong','',tr('Son 7 gün','Last 7 days')));
  const weeklyGrid=make('div','study-weekly-grid');
  const metric=(value,label)=>{const cell=make('div','study-weekly-metric');cell.append(make('strong','',String(value)),make('small','',label));weeklyGrid.append(cell)};
  metric(weekly.focusMinutes+tr(' dk',' min'),tr('Gerçek odak','Focus time'));
  metric(weekly.focusSessions,tr('Oturum','Sessions'));
  metric(weekly.activeDays,tr('Aktif gün','Active days'));
  metric(weekly.questions,tr('Farklı soru','Distinct questions'));
  metric(weekly.accuracy===null?tr('—','—'):weekly.accuracy+'%',tr('Son yanıt doğruluğu','Latest answer accuracy'));
  weeklyCard.append(weeklyGrid,make('small','study-roadmap-note',weekly.sampleStatus==='measured'?tr('Doğruluk yalnızca son 7 gündeki farklı soruların en güncel yanıtlarından hesaplanır.','Accuracy uses only the latest result for distinct questions in the last 7 days.'):tr('Doğruluk için en az 5 farklı soru gerekir; küçük örneklem başarı göstergesi değildir.','At least 5 distinct questions are needed; a small sample is not a performance indicator.')));
  const topicPanel=make('div','study-weekly-topics');
  topicPanel.append(make('strong','',tr('Konu bazında son yanıtlar','Recent results by topic')));
  if(!weekly.topicBreakdown.length)topicPanel.append(make('small','study-roadmap-note',tr('Bu hafta konu eşleştirmeli soru kaydı yok.','No topic-tagged question records this week.')));
  else for(const item of weekly.topicBreakdown.slice(0,5)){
   const line=make('div','study-weekly-topic'),copy=make('div','study-weekly-topic-copy');
   copy.append(make('strong','',item.topic),make('small','',item.questions<5?item.questions+tr(' soru · yetersiz örneklem',' questions · insufficient sample'):item.accuracy+'% · '+item.questions+tr(' farklı soru',' distinct questions')));
   const status=make('span','study-weekly-topic-status',item.status==='needs-review'?tr('Tekrar et','Review'):item.status==='practiced'?tr('Hedefte','On target'):tr('Veri az','Low data'));
   if(item.status==='needs-review')status.dataset.state='review';else if(item.status==='practiced')status.dataset.state='ok';
   line.append(copy,status);topicPanel.append(line);
  }
  weeklyCard.append(topicPanel);
  homeCard.append(weeklyCard);
  const missed=core.missedQuestionQueue(v4.bank,v4.attempts,10),missedCard=make('section','study-missed-review');
  missedCard.append(make('strong','',tr('Yanlışlarını tekrar et','Review missed questions')));
  const wrongCount=missed.filter(q=>q.reviewReason==='wrong').length,blankCount=missed.length-wrongCount;
  missedCard.append(make('small','study-roadmap-note',missed.length?wrongCount+tr(' yanlış · ',' wrong · ')+blankCount+tr(' boş yanıt · en son yanıtı dikkate alır',' blank · latest answer only'):tr('Tekrar kuyruğunda soru yok. Yeni soru çözdükçe burası güncellenir.','No questions in the review queue. It updates as you answer questions.')));
  if(missed.length)missedCard.append(btn(tr('Yanlış / boş soruları çöz ('+missed.length+')','Practice missed / blank ('+missed.length+')'),()=>{
   if(v4.active||typeof guardActive20==='function'&&!guardActive20()){toast(tr('Önce açık deneme veya çalışma işlemini tamamla.','Finish the active exam or study session first.'));return}
   if(typeof paper10!=='undefined'&&paper10){navigate('immersiveExam');return}
   if(!confirm(tr(missed.length+' soruluk tekrar testi başlatılsın mı?','Start a '+missed.length+' question review?')))return;
   startExam4((goal.title+' · '+tr('Yanlış soru tekrarı','Missed question review')).slice(0,150),missed,Math.max(5,missed.length*2),0);
  },'btn study-source-action'));
  homeCard.append(missedCard);
  const recall=core.spacedRecall(v4.bank,v4.attempts,day()),due=recall.filter(q=>q.due<=day()).slice(0,10),recallCard=make('section','study-missed-review');
  recallCard.append(make('strong','',tr('Aralıklı hatırlama','Spaced recall')),make('small','study-roadmap-note',recall.filter(q=>q.due<=day()).length+tr(' soru tekrar bekliyor',' questions due')));
  if(due.length)recallCard.append(btn(tr('Hatırlama testi','Recall test'),()=>{
   if(v4.active||typeof guardActive20==='function'&&!guardActive20()){toast(tr('Önce açık çalışmayı tamamla.','Finish active study first.'));return}
   if(typeof paper10!=='undefined'&&paper10){navigate('immersiveExam');return}
   if(confirm(tr('Hatırlama testi başlatılsın mı?','Start recall test?')))startExam4(tr('Aralıklı hatırlama','Spaced recall'),due,Math.max(5,due.length*2),0);
  },'btn study-source-action'));
  homeCard.append(recallCard);
  if(target&&plan.days>=0)homeCard.append(btn(tr('Tanı testi: ','Diagnostic: ')+target.name,()=>topicCheck(target),'btn study-source-action'));
  if(plan.days<0){homeCard.append(make('p','study-roadmap-note',tr('Yeni bir sınav tarihi belirleyebilirsin.','Set a new exam date.')));}
  else if(plan.daily.length){const t=plan.daily[0],row=make('div','study-topic-next');row.append(make('div','study-topic-copy',tr(t.score==='new'?'Yeni konu: ':'Tekrar: ',t.score==='new'?'New: ':'Review: ')+t.name),btn(tr('Çalış','Study'),()=>startTopic(t),'btn study-topic-start'));homeCard.append(row,make('small','study-roadmap-note',plan.daily.length+tr(' konu önerildi · ',' topics suggested · ')+plan.budget+tr(' dk bütçe',' min budget')));if(plan.needed>plan.capacity)homeCard.append(make('small','study-roadmap-note',tr('Kalan konu sayısı süreye göre fazla. Öncelikleri daralt veya bütçeni gözden geçir.','Remaining topics exceed the time budget. Narrow priorities or adjust your budget.')));}
  else homeCard.append(make('p','study-roadmap-note',tr('Bugünün tekrarları tamam. İstersen notlarını gözden geçir veya dinlen.','Today’s review is complete. Review notes or take a break.')));
  if(plan.daily.length){
   const daily=make('section','study-today-list');daily.append(make('h3','',tr('Bugünün çalışma rotası','Today’s learning route')),make('p','study-roadmap-note',tr('Önce kaynağı çalış, kapatıp hatırla, sonra kendini değerlendir.','Study the source, close it and recall, then assess yourself.')));
   for(const t of plan.daily){const row=make('div','study-topic-next');const reason=t.reason==='self-rated-weak'?tr('Zor olarak işaretlendi','Marked difficult'):t.reason==='below-target'?tr('Başarı hedefinin altında','Below target'):t.reason==='new-topic'?tr('Yeni konu','New topic'):tr('Tekrar zamanı','Review due');const label=make('div','study-topic-copy');label.append(make('strong','',t.name+' · '+t.minutes+tr(' dk',' min')),make('small','study-review-reason',reason+(t.questions?' · '+t.accuracy+'% / '+t.questions+tr(' soru',' questions'):'')));row.append(label,btn(tr('Odaklan','Focus'),()=>startTopic(t),'btn study-topic-start'));daily.append(row);}
   if(plan.nextWeek.length){
    const preview=make('div','study-review-preview');preview.append(make('strong','',tr('Önümüzdeki 7 gün','Next 7 days')));
    for(const item of plan.nextWeek.slice(0,5)){const row=make('div','study-review-preview-row');row.append(make('span','',item.name),make('small','',item.due));preview.append(row)}
    daily.append(preview);
   }
   daily.append(btn(tr('Kaynağımla kendimi sınayayım','Quiz me from my source'),()=>{navigate('coach');document.querySelector('[data-ai-mode="quiz"]')?.click()},'btn study-source-action'));list.append(daily);
  }
  list.append(make('h3','',tr('Konu değerlendirmesi','Topic self-assessment')),make('p','study-roadmap-note',tr('Çalıştıktan sonra kendini değerlendir; tekrar tarihi buna göre belirlenir.','After studying, rate your recall to set a review date.')));
  for(const t of plan.goal.topics){const card=make('div','study-topic-item'),info=make('div','study-topic-info');info.append(make('strong','',t.name),make('small','',t.score==='new'?tr('Henüz değerlendirilmedi','Not yet assessed'):tr('Sonraki tekrar: ','Next review: ')+t.due));const ev=evidence.find(e=>e.name===t.name);const stat=make('small','study-question-evidence',ev?.total?ev.correct+'/'+ev.total+tr(' son farklı soru doğru · ',' latest distinct questions correct · ')+ev.accuracy+'%'+(ev.total<5?tr(' · düşük örneklem',' · small sample'):''):tr('Soru ölçümü yok','No question evidence'));info.append(stat);const rateRow=make('div','study-topic-ratings');for(const [score,a,b] of [['weak','Zor','Hard'],['okay','Orta','Okay'],['strong','İyi','Good']]){const bttn=btn(tr(a,b),()=>mark(t.name,score),'btn');bttn.setAttribute('aria-pressed',String(t.score===score));rateRow.append(bttn)}card.append(info,rateRow,btn(tr('Konu testi','Topic test'),()=>topicCheck(t),'btn study-topic-test'));list.append(card)}
 }
 // Celebrate only a real recorded focus session, never a fabricated streak or score.
 const previousComplete=complete;
 complete=function(){const count=data.sessions.length;const result=previousComplete.apply(this,arguments);if(data.sessions.length>count){const total=data.sessions.filter(s=>s.day===day()&&Number.isFinite(Number(s.minutes))&&Number(s.minutes)>0).reduce((sum,s)=>sum+Number(s.minutes),0);toast(tr('Bugün '+total+' dk odaklandın. Bir adım daha tamamlandı.','You focused for '+total+' min today. One more step complete.'));refresh()}return result};
 const prevFinish=finishExam4;finishExam4=function(...args){const result=prevFinish.apply(this,args);refresh();return result};
 fill();refresh();let last=day();setInterval(()=>{const now=day();if(now!==last){last=now;refresh()}},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
