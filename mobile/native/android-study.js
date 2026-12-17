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
 const budget=make('input','field');budget.type='number';budget.min=20;budget.max=360;budget.step=5;budget.value='90';
 const topics=make('textarea','field');topics.rows=4;topics.maxLength=6000;topics.placeholder=tr('Her satıra bir konu yaz\nÖrn. Yenidoğan\nSolunum sistemi','One topic per line\ne.g. Algebra\nGeometry');
 const message=make('p','study-editor-status');message.setAttribute('role','status');
 const save=btn(tr('Rotayı oluştur / güncelle','Create / update roadmap'),()=>{
  const raw={title:title.value,date:date.value,budget:Number(budget.value),topics:topics.value.split(/\n/).filter(t=>t.trim())};
  const next=core.revise(raw,goal,day());
  if(!next||next.date<day()){message.textContent=tr('Geçerli sınav adı, bugünden ileri tarih, 20–360 dk ve en az bir konu gir.','Enter an exam, a valid future date, 20–360 min and at least one topic.');return}
  if(write(key,JSON.stringify(next))){goal=next;message.textContent=tr('Rotan hazır. Mevcut konuların ilerlemesi korundu.','Roadmap ready. Existing topic progress preserved.');planCard.open=false;refresh();}
 },'btn primary');
 const remove=btn(tr('Hedefi kaldır','Remove goal'),()=>{if(goal&&confirm(tr('Yalnız sınav rotası kaldırılacak. Çalışma kayıtların korunur.','Remove only the exam roadmap? Study records remain.'))&&write(key,'null')){goal=null;fill();refresh()}});
 editor.append(field(tr('Sınav adı','Exam name'),title),field(tr('Sınav tarihi','Exam date'),date),field(tr('Günlük ayırabileceğin dakika','Available minutes per day'),budget),field(tr('Çalışılacak konular (satır başına bir konu)','Topics (one per line)'),topics),save,remove,message);
 const list=make('div','study-topic-list');list.id='androidStudyTopicList';planCard.append(editor,list);
 const planner=$('planner');const anchor=planner.querySelector('.android-page-actions')||planner.querySelector('.pagehead');anchor.after(planCard);
 ($('androidTodayPlan')||document.querySelector('#home .dashboard')).after(homeCard);
 function fill(){title.value=goal?.title||'';date.value=goal?.date||'';budget.value=String(goal?.budget||90);topics.value=goal?.topics.map(t=>t.name).join('\n')||'';}
 function openEditor(){navigate('planner');planCard.open=true;planCard.scrollIntoView({block:'start',behavior:'smooth'});title.focus()}
 function startTopic(topic){
  if(running||phaseStarted>0){navigate('home');$('start').scrollIntoView({block:'center'});toast(tr('Açık seansın korunuyor. Önce onu tamamla.','Your current session is preserved. Finish it first.'));return;}
  if(data.settings.focus>goal.budget){toast(tr('Odak süren günlük bütçeyi aşıyor. Sayaç ayarından süreyi kısalt.','Focus length exceeds daily budget. Shorten it in timer settings.'));$('timerSettings').click();return;}
  const name=(goal.title+' · '+topic.name).slice(0,150);
  let task=data.tasks.find(t=>!t.done&&t.title===name);
  if(!task)task=addTask(name,goal.title,'Normal');
  if(!task)return;setMode('focus');selected=task.id;render();persistTimer();navigate('home');startTimer();$('start').scrollIntoView({block:'center'});
 }
 function mark(name,score){const next=core.rate(goal,name,score,day());if(next&&write(key,JSON.stringify(next))){goal=next;refresh();toast(tr('Tekrar tarihi güncellendi.','Review date updated.'))}}
 function refresh(){
  const plan=core.plan(goal,day(),data.settings.focus);
  homeCard.replaceChildren();list.replaceChildren();
  const head=make('div','study-roadmap-head');head.append(make('h2','',tr('Sınav rotam','My exam roadmap')),btn(goal?tr('Düzenle','Edit'):tr('Hedef ekle','Set goal'),openEditor,'android-dash-link'));homeCard.append(head);
  if(!plan){homeCard.append(make('p','study-roadmap-note',tr('Sınav tarihini, konularını ve ayırabileceğin süreyi gir. Bugünün çalışma rotasını oluştur.','Set your exam date, topics and available time to build today’s roadmap.')));return}
  const p=make('div','study-roadmap-progress');const left=make('div');left.append(make('strong','study-goal-title',plan.goal.title),make('small','',plan.days<0?tr('Sınav tarihi geçti','Exam date passed'):plan.days===0?tr('Sınav bugün','Exam today'):plan.days+tr(' gün kaldı',' days left')));
  const progress=make('div','study-roadmap-count');progress.append(make('strong','',plan.reviewed+'/'+plan.goal.topics.length),make('small','',tr('İşaretlenen konu','Topics assessed')));p.append(left,progress);homeCard.append(p);
  const bar=make('progress','study-roadmap-bar');bar.max=plan.goal.topics.length;bar.value=plan.reviewed;bar.setAttribute('aria-label',tr('Öz değerlendirilen konu sayısı','Self-assessed topics'));homeCard.append(bar);
  if(plan.days<0){homeCard.append(make('p','study-roadmap-note',tr('Yeni bir sınav tarihi belirleyebilirsin.','Set a new exam date.')));}
  else if(plan.daily.length){const t=plan.daily[0],row=make('div','study-topic-next');row.append(make('div','study-topic-copy',tr(t.score==='new'?'Yeni konu: ':'Tekrar: ',t.score==='new'?'New: ':'Review: ')+t.name),btn(tr('Çalış','Study'),()=>startTopic(t),'btn study-topic-start'));homeCard.append(row,make('small','study-roadmap-note',plan.daily.length+tr(' konu önerildi · ',' topics suggested · ')+plan.budget+tr(' dk bütçe',' min budget')));if(plan.needed>plan.capacity)homeCard.append(make('small','study-roadmap-note',tr('Kalan konu sayısı süreye göre fazla. Öncelikleri daralt veya bütçeni gözden geçir.','Remaining topics exceed the time budget. Narrow priorities or adjust your budget.')));}
  else homeCard.append(make('p','study-roadmap-note',tr('Bugünün tekrarları tamam. İstersen notlarını gözden geçir veya dinlen.','Today’s review is complete. Review notes or take a break.')));
  if(plan.daily.length){
   const daily=make('section','study-today-list');daily.append(make('h3','',tr('Bugünün çalışma rotası','Today’s learning route')),make('p','study-roadmap-note',tr('Önce kaynağı çalış, kapatıp hatırla, sonra kendini değerlendir.','Study the source, close it and recall, then assess yourself.')));
   for(const t of plan.daily){const row=make('div','study-topic-next');const label=make('div','study-topic-copy',t.name+' · '+t.minutes+tr(' dk',' min'));row.append(label,btn(tr('Odaklan','Focus'),()=>startTopic(t),'btn study-topic-start'));daily.append(row);}
   daily.append(btn(tr('Kaynağımla kendimi sınayayım','Quiz me from my source'),()=>{navigate('coach');document.querySelector('[data-ai-mode="quiz"]')?.click()},'btn study-source-action'));list.append(daily);
  }
  list.append(make('h3','',tr('Konu değerlendirmesi','Topic self-assessment')),make('p','study-roadmap-note',tr('Çalıştıktan sonra kendini değerlendir; tekrar tarihi buna göre belirlenir.','After studying, rate your recall to set a review date.')));
  for(const t of plan.goal.topics){const card=make('div','study-topic-item'),info=make('div','study-topic-info');info.append(make('strong','',t.name),make('small','',t.score==='new'?tr('Henüz değerlendirilmedi','Not yet assessed'):tr('Sonraki tekrar: ','Next review: ')+t.due));const rateRow=make('div','study-topic-ratings');for(const [score,a,b] of [['weak','Zor','Hard'],['okay','Orta','Okay'],['strong','İyi','Good']]){const bttn=btn(tr(a,b),()=>mark(t.name,score),'btn');bttn.setAttribute('aria-pressed',String(t.score===score));rateRow.append(bttn)}card.append(info,rateRow);list.append(card)}
 }
 // Celebrate only a real recorded focus session, never a fabricated streak or score.
 const previousComplete=complete;
 complete=function(){const count=data.sessions.length;const result=previousComplete.apply(this,arguments);if(data.sessions.length>count){const total=data.sessions.filter(s=>s.day===day()&&Number.isFinite(Number(s.minutes))&&Number(s.minutes)>0).reduce((sum,s)=>sum+Number(s.minutes),0);toast(tr('Bugün '+total+' dk odaklandın. Bir adım daha tamamlandı.','You focused for '+total+' min today. One more step complete.'));refresh()}return result};
 fill();refresh();let last=day();setInterval(()=>{const now=day();if(now!==last){last=now;refresh()}},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
