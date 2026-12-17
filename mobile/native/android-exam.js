'use strict';
(()=>{
 const core=globalThis.BilvionExamCore,$=id=>document.getElementById(id),t=(tr,en)=>document.documentElement.lang==='en'?en:tr;
 const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
 const copy=(e,tr,en)=>{e.dataset.langTr=tr;e.dataset.langEn=en;e.textContent=t(tr,en);return e};
 const btn=(tr,en,fn,cls='btn')=>{const b=copy(make('button',cls),tr,en);b.type='button';b.onclick=fn;return b};
 const page=$('immersiveExam'),form=$('hallForm10'),hall=$('examExperience10'),head=page.querySelector('.pagehead'),grid=page.querySelector('.exam-preview-grid10');
 const preview=grid.firstElementChild,setup=grid.lastElementChild;
 copy(head.querySelector('h1'),'Sınav salonu','Exam hall');
 copy(head.querySelector('p'),'Gerçek sınav ritmini kendi kitapçığın veya soru bankanla prova et.','Rehearse under exam conditions with your own booklet or question bank.');
 head.querySelector('.eyebrow').hidden=true;
 preview.classList.add('android-exam-hero');const scene=preview.querySelector('.hall-preview10');
 scene.setAttribute('role','img');scene.setAttribute('aria-label',t('Bir sınav salonunda çalışma masasından görünüm','View from a desk in an exam hall'));
 const heroBody=make('div','android-exam-hero-body');copy(preview.querySelector('h2'),'Sınav masan hazır','Your exam desk is ready');copy(preview.querySelector('p'),'Süre durmaz. Cevaplarını işaretle, kontrol et ve teslim et.','Time keeps running. Mark, review and submit your answers.');
 heroBody.append(preview.querySelector('h2'),preview.querySelector('p'),$('examHallBank10'));preview.append(heroBody);
 const tags=make('div','android-exam-tags');['Süreli prova|Timed practice','Optik form|Answer sheet','Yerel kayıt|Local records'].forEach(s=>{const [tr,en]=s.split('|');tags.append(copy(make('span'),tr,en))});heroBody.append(tags);
 const continueBtn=$('hallContinue10');continueBtn.classList.add('primary','android-exam-resume');preview.append(continueBtn);
 copy(setup.querySelector('h2'),'Sınavını hazırla','Prepare your exam');
 // Original form controls stay in use; all setup inputs and the real exam engine are shared.
 const options=$('hallPreset10');options.replaceChildren(...core.presets.map(p=>{const o=make('option','',t(p.tr,p.en)+' · '+p.minutes+' '+t('dk','min')+' / '+p.count);o.value=p.id;return o}),make('option','','Özel süre ve soru sayısı'));
 options.lastElementChild.value='custom';options.lastElementChild.textContent=t('Özel süre ve soru sayısı','Custom time and question count');options.value='quick';
 const minutes=$('hallMinutes10'),count=$('hallCount10'),mode=$('hallMode10'),penalty=$('hallPenalty11');
 const presetButtons=make('div','android-exam-presets');presetButtons.setAttribute('role','group');presetButtons.setAttribute('aria-label',t('Prova şablonları','Practice presets'));
 const settingStatus=make('p','android-exam-status');settingStatus.id='androidExamSetupStatus';settingStatus.setAttribute('aria-live','polite');
 const selectPreset=id=>{const p=core.presets.find(x=>x.id===id);if(p){options.value=id;minutes.value=p.minutes;count.value=p.count;}syncSetup()};
 for(const p of core.presets){const b=btn(p.tr,p.en,()=>selectPreset(p.id),'android-exam-preset');b.dataset.examPreset=p.id;b.append(make('small','',p.minutes+' '+t('dk','min')+' · '+p.count+' '+t('soru','questions')));presetButtons.append(b)}
 const presetLabel=options.closest('label');presetLabel.hidden=true;const modeLabel=mode.closest('label');
 const source=make('div','android-exam-sources');source.setAttribute('role','group');source.setAttribute('aria-label',t('Kitapçık türü','Booklet type'));
 for(const [value,tr,en,subTr,subEn] of [['paper','Kendi kitapçığım','My booklet','Basılı veya PDF','Printed or PDF'],['bank','Soru bankam','My question bank','Uygulama içindeki sorular','Questions in the app']]){
  const b=btn(tr,en,()=>{mode.value=value;mode.dispatchEvent(new Event('change',{bubbles:true}));syncSetup()},'android-exam-source');b.dataset.examSource=value;b.append(copy(make('small'),subTr,subEn));source.append(b);
 }
 modeLabel.hidden=true;modeLabel.before(copy(make('h3','android-exam-field-title'),'Kitapçık türü','Booklet type'),source);
 presetLabel.before(copy(make('h3','android-exam-field-title'),'Prova süresi','Practice length'),presetButtons);
 const pdfLabel=$('hallPdfFile10').closest('label'),pdfStatus=$('hallPdfStatus10');
 const customInputs=minutes.closest('.plan-form-grid');customInputs.classList.add('android-exam-custom');customInputs.after(settingStatus);
 const advanced=make('details','android-exam-advanced');advanced.append(copy(make('summary'),'Sınav kuralları ve ses','Exam rules and sound'),$('hallSections11').closest('label'),penalty.closest('label'),$('hallAnnouncements10').closest('label'),$('hallAmbience10').closest('label'));
 const submit=form.querySelector('button.primary');submit.id='androidExamStart';copy(submit,'Hazırlık ekranına geç','Continue to check-in');submit.before(advanced);
 const tools=make('div','android-exam-tools');tools.append(btn('Soru bankası ve hızlı deneme','Question bank and quick exam',()=>navigate('simulator')),btn('PDF’den soru hazırla','Create questions from PDF',()=>navigate('booklet')));
 setup.append(tools);for(const b of setup.querySelectorAll(':scope > [data-go]'))b.hidden=true;
 const oldNotice=setup.querySelector(':scope > .notice');if(oldNotice)copy(oldNotice,'Bu prova resmî sınav değildir. Kendi kaynaklarınla çalışırsın; süre başladıktan sonra duraklatılmaz.','This is not an official exam. Use your own material; after starting, time cannot pause.');
 function syncSetup(){
  const state=core.setup({mode:mode.value,count:count.value,minutes:minutes.value,bankSize:v4.bank.length,active:!!(paper10||v4.active),penalty:penalty.value});
  const bank=mode.value==='bank';pdfLabel.hidden=bank;pdfStatus.hidden=bank;
  for(const b of source.children)b.setAttribute('aria-pressed',String(b.dataset.examSource===mode.value));
  for(const b of presetButtons.children)b.setAttribute('aria-pressed',String(core.presets.some(p=>p.id===b.dataset.examPreset&&p.count===Number(count.value)&&p.minutes===Number(minutes.value))));
  const pace=Number(count.value)>0&&Number(minutes.value)>0?Math.round(Number(minutes.value)*60/Number(count.value)):0;
  settingStatus.textContent=state.ok?t('Ortalama süre: ','Average pace: ')+pace+t(' sn/soru',' sec/question'):state.reason==='active'?t('Açık sınavın var. Süre işlemeye devam ediyor.','An exam is active. Time continues to run.'):state.reason==='bank'?t('Bankadaki soru sayısı: ','Questions available: ')+v4.bank.length+t('. Soru sayısını azalt veya kendi kitapçığını seç.','. Reduce the count or use your own booklet.'):t('1–100 soru ve 1–180 dakika seç.','Choose 1–100 questions and 1–180 minutes.');
  submit.disabled=!state.ok;continueBtn.hidden=!(paper10||v4.active);
  $('examHallBank10').textContent=v4.bank.length+t(' kayıtlı soru',' saved questions')+(paper10||v4.active?t(' · Açık sınav var',' · Active exam'):'');
 }
 options.onchange=()=>selectPreset(options.value);[mode,count,minutes,penalty].forEach(e=>e.addEventListener('input',syncSetup));mode.addEventListener('change',syncSetup);
 const origHallInfo=examHallInfo10;examHallInfo10=function(){origHallInfo();syncSetup();renderReport()};
 const oldSetup=form.onsubmit;form.onsubmit=e=>{syncSetup();if(submit.disabled){e.preventDefault();return}oldSetup(e)};
 // Only interrupt a running focus timer after the user's explicit approval,
 // not when the check-in preview is merely opened or cancelled.
 const pauseFocusForExam=()=>{if(!running)return true;if(!confirm(t('Odak sayacın çalışıyor. Sınavdan önce duraklatılsın mı?','Your focus timer is running. Pause it before starting the exam?')))return false;startTimer();return !running};
 const oldConfirmed=startConfirmed11;startConfirmed11=function(){if(!pendingStart11)return;if(!pauseFocusForExam()){resetPreflight11();return}oldConfirmed()};
 const oldContinue=continueBtn.onclick;continueBtn.onclick=e=>{if(pauseFocusForExam())oldContinue(e)};
 selectPreset('quick');
 // Results remain part of the same route. Restore the previous paper submission and key workflow.
 const report=make('section','card android-exam-report');report.id='androidExamReport';const reportHead=make('div','android-exam-report-head');reportHead.append(copy(make('h2'),'Prova geçmişi','Practice history'));
 const history=make('select','field');history.id='androidExamHistory';history.setAttribute('aria-label',t('Prova seç','Choose a practice exam'));reportHead.append(history);const body=make('div','android-exam-report-content');report.append(reportHead,body);
 page.append(report);const paperResult=$('paperResult10');paperResult.classList.add('android-exam-key');report.append(paperResult);
 let selected=null,previousKey=null;
 function fmt(sec){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
 function renderReport(){
  const all=v11.journal.slice().reverse();if(!selected||!all.some(j=>j.id===selected))selected=all[0]?.id||null;
  const entry=all.find(j=>j.id===selected);history.replaceChildren(...all.map(j=>{const o=make('option','',new Date(j.created).toLocaleDateString(document.documentElement.lang==='en'?'en':'tr')+' · '+j.title);o.value=j.id;return o}));history.hidden=!entry;if(entry)history.value=entry.id;
  body.replaceChildren();const r=core.result(entry);
  if(!r){body.append(copy(make('p','muted'),'İlk sınavını tamamladığında sonuçların burada görünecek.','Your results will appear here after your first exam.'));paperResult.classList.add('hidden');return}
  const row=make('div','android-exam-metrics');for(const [val,tr,en] of [[r.answered+'/'+r.count,'Yanıt','Answered'],[r.scored?r.net.toFixed(2):'—','Net','Net'],[fmt(r.duration),'Süre','Time'],[r.scored?r.accuracy+'%':'—','Doğruluk','Accuracy']]){const c=make('div');c.append(make('strong','',val),copy(make('small'),tr,en));row.append(c)}
  body.append(row);
  if(r.scored){body.append(make('p','android-exam-scoreline',r.correct+t(' doğru',' correct')+' · '+r.wrong+t(' yanlış',' wrong')+' · '+r.blank+t(' boş',' blank')))}
  else body.append(copy(make('p','muted'),'Cevap anahtarı bulunmadığı için net ve doğruluk hesaplanmadı.','No answer key: net and accuracy have not been calculated.'));
  const timing=make('div','android-exam-timing');timing.append(copy(make('b'),'Süre analizi','Time analysis'),make('span','',r.secondsPerQuestion===null?t('Yanıt yok','No answers'):t('Yanıt başına ortalama ','Average per answer: ')+r.secondsPerQuestion+t(' sn',' sec')),make('span','',t('Cevap değişikliği: ','Answer changes: ')+r.changes));
  if(r.slow.length)timing.append(make('span','',t('En uzun soru ekranları: ','Longest question visits: ')+r.slow.map(v=>v.number+' ('+v.seconds+'s)').join(' · ')));
  body.append(timing);
  if(r.scored&&entry.mode==='bank')body.append(btn('Yanlışlarımı tekrar et','Review my mistakes',()=>navigate('mistakes'),'btn primary'));
  if(entry.mode==='paper'){
   paperResult10={...entry,answers:{...entry.answers},count:entry.count};paperResult.classList.remove('hidden');$('paperResultStats10').textContent=r.answered+'/'+r.count+t(' işaretli',' answered')+' · '+r.blank+t(' boş',' blank');
   if(previousKey!==entry.id){$('paperKey10').value='';previousKey=entry.id;}
   if(r.scored)$('paperScore10').textContent=r.correct+t(' doğru',' correct')+' · '+r.wrong+t(' yanlış',' wrong')+' · '+r.blank+t(' boş',' blank')+' · '+r.net.toFixed(2)+t(' net. Resmî puan değildir.',' net. Not an official score.');
   else $('paperScore10').textContent=t('Cevap anahtarı olmadan doğru/yanlış hesaplanmaz.','Correct and incorrect answers require an answer key.');
  }else paperResult.classList.add('hidden');
 }
 history.onchange=()=>{selected=history.value;renderReport()};
 const storeJournal=storeJournal11;storeJournal11=function(entry){storeJournal(entry);selected=entry.id;renderReport();syncSetup()};
 const evaluatePaper=$('paperEvaluate10').onclick;$('paperEvaluate10').onclick=async e=>{await evaluatePaper(e);renderReport()};
 // Use the real existing interactive exam room; no mock result / duplicate route.
 const roomTitle=hall.querySelector('.exam-desk-head10');hall.classList.add('android-exam-room');
 const sceneStrip=$('hallScene11');sceneStrip.classList.add('android-exam-mural');copy(sceneStrip.querySelector('small'),'Sessiz sınav ortamı','Quiet exam hall');
 const counts=make('div','android-exam-room-counts');counts.id='androidExamRoomCounts';
 const pace=make('small','android-exam-pace');pace.id='androidExamPace';counts.append(pace);
 $('sanctuaryExamBar21').append(counts);
 // Keep the main header compact and actions reachable; a visible scene can be collapsed.
 const headLabel=roomTitle.querySelector('b');copy(headLabel,'Sınav salonu','Exam hall');
 copy($('hallClose10'),'Çık','Exit');copy($('hallFullscreen10'),'Tam ekran','Fullscreen');copy($('hallSound10'),'Ses','Sound');
 const oldShow=showHall10;showHall10=function(m){
  for(const b of document.querySelectorAll('[data-sound].on'))b.click();
  if(ambienceOwner10&&ambienceOwner10!=='exam')stopAllAmbient10();
  oldShow(m);if(document.querySelector('.view.active')!==page)navigate('immersiveExam');if(matchMedia('(max-width: 710px)').matches)setHallLayout21('paper');else setHallLayout21('both');
  hall.scrollTop=0;syncRoom();$('hallTitle10').setAttribute('tabindex','-1');$('hallTitle10').focus({preventScroll:true});
 };
 const oldRender=renderHall10;renderHall10=function(){oldRender();syncRoom()};
 function syncRoom(updateA11y=true){
  if(!hall.classList.contains('open'))return;const s=hallState10();if(!s)return;
  const keys=Array.from({length:s.count},(_,i)=>hallKey10(s,i));const p=core.progress(s.count,keys,s.answers,s.flag);
  const left=core.remaining(s.time),per=p.blank?Math.floor(left/p.blank):null;
  pace.textContent=per===null?t('Tüm sorular yanıtlandı.','All questions answered.'):p.blank+t(' boş · ',' blank · ')+per+t(' sn / boş soru',' sec / blank question');
  hall.dataset.timeLevel=left<=60?'urgent':left<=300?'warning':'normal';
  $('hallClock10').setAttribute('aria-label',t('Kalan sınav süresi','Remaining exam time'));
  if(!updateA11y)return;
  $('hallOptions10').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
  $('hallOptical10').querySelectorAll('.optical-bubble10').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('selected'))));
 }
 const clockUpdate=updateHallClock10;updateHallClock10=function(){clockUpdate();syncRoom(false)};
 const oldClose=$('hallClose10').onclick;$('hallClose10').onclick=()=>{if(!hallState10()||confirm(t('Salondan çıkarsan sınav süresi işlemeye devam edecek. Çıkmak istiyor musun?','The exam clock will keep running if you leave. Exit the room?')))oldClose()};
 // Background time is still part of the exam deadline; do not falsely attribute it to a question.
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(metaActive11)captureVisit11()}else if(hall.classList.contains('open')&&hallState10()&&metaActive11)enterVisit11(hallState10().index)});
 const preflight=$('preflight11');const small=preflight.querySelector('.preflight-card11 > small');copy(small,'BILVION kişisel sınav provasıdır; resmî sınav veya gözetmen sistemi değildir.','BILVION is a personal practice environment, not an official or proctored exam.');
 // Search/plan and practice exams all lead to the same single context.
 const optical=$('simulator').querySelector('.android-context-actions button');if(optical){copy(optical,'Sınav salonuna gir','Enter exam hall');optical.classList.add('primary')}
 const planTools=$('androidPlanTools');if(planTools)planTools.append(btn('Sınav salonu','Exam hall',()=>navigate('immersiveExam')));
 const permanent=btn('Sınav salonu','Exam hall',()=>navigate('immersiveExam'),'android-dash-link android-exam-home-link');permanent.id='androidExamHomeLink';
 const planHead=document.querySelector('#androidTodayPlan .android-dash-head'),planLink=$('androidOpenTodayPlan');
 if(planHead&&planLink){const wrap=make('div','android-exam-home-links');planLink.before(wrap);wrap.append(permanent,planLink)}
 else document.querySelector('#home .android-actions .android-dash-head')?.append(permanent);
 const origNav=navigate;navigate=function(id,...a){const r=origNav(id,...a);if(document.querySelector('.view.active')===page){syncSetup();renderReport()}return r};
 renderReport();syncSetup();
})();
