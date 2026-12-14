'use strict';
// Compass: account-local profile, completed sessions, actual planner/card/task records.
const L15=L5;
let groupPrefs15;
try{groupPrefs15=JSON.parse(localStorage.getItem('bilvion-focus-nav-v15')||'{}')||{}}catch{groupPrefs15={}}
if(typeof groupPrefs15!=='object'||Array.isArray(groupPrefs15))groupPrefs15={};
const groupButtons15=qa('[data-group15]');
function navApply15(){
 const search=$('navSearch6').value.trim().toLocaleLowerCase('tr-TR');
 for(const b of groupButtons15){
  const g=b.dataset.group15,n=$('nav15-'+g);
  const items=Array.from(n.querySelectorAll('[data-view]'));let matched=0;
  for(const item of items){const ok=!search||item.textContent.toLocaleLowerCase('tr-TR').includes(search);item.classList.toggle('nav-filtered6',!ok);if(ok)matched++}
  const expanded=!!search||groupPrefs15[g]!==false;
  n.classList.toggle('collapsed15',!expanded||(!matched&&!!search));
  b.classList.toggle('nav-filtered6',!matched&&!!search);b.setAttribute('aria-expanded',String(expanded&&!!matched));
 }
}
function saveNav15(){try{localStorage.setItem('bilvion-focus-nav-v15',JSON.stringify(groupPrefs15))}catch{}}
for(const b of groupButtons15)b.onclick=()=>{if($('navSearch6').value.trim()){$('navSearch6').value='';navApply15()}const g=b.dataset.group15;groupPrefs15[g]=groupPrefs15[g]===false;saveNav15();navApply15()};
$('navSearch6').oninput=navApply15;
function revealGroup15(view){for(const b of groupButtons15){const g=b.dataset.group15;if(Array.from($('nav15-'+g).querySelectorAll('[data-view]')).some(n=>n.dataset.view===view)&&groupPrefs15[g]===false){groupPrefs15[g]=true;saveNav15()}}navApply15()}
function goalState15(){const completed=Math.max(0,minutes(today())),goal=Math.max(1,Number(data.settings.goal)||120),percent=Math.min(100,Math.floor(completed/goal*100));return{completed,goal,percent,left:Math.max(0,goal-completed)}}
function greeting15(hour){return hour<6?L15('İyi geceler','Good evening'):hour<12?L15('Günaydın','Good morning'):hour<18?L15('İyi günler','Good afternoon'):L15('İyi akşamlar','Good evening')}
function goReview15(){navigate('review');makeQueue()}
function openStation15(){navigate('home');$('clock').scrollIntoView({block:'center',behavior:'auto'})}
function nextStep15(){
 const g=goalState15(),blocks=byDay(day()).filter(b=>!b.done),cards=dueCards(),tasks=data.tasks.filter(t=>!t.done);
 if(paper10||v4.active)return{icon:'◎',title:L15('Açık sınavın var','Your exam is in progress'),detail:L15('Tamamlanmamış denemeni kaldığın yerden sürdür.','Resume your unfinished exam.'),label:L15('Sınava dön','Resume exam'),action:()=>{navigate('immersiveExam');$('hallContinue10').click()}};
 if(running||remaining<data.settings[mode]*60)return{icon:'◷',title:running?L15('Oturumun devam ediyor','Your session is running'):L15('Duraklatılan oturumun var','Your session is paused'),detail:L15('Mevcut sayacın ve çalışma görevin korunuyor.','Your current timer and task are preserved.'),label:L15('Odak istasyonu','Focus station'),action:openStation15};
 if(blocks.length){const b=blocks[0];return{icon:'▦',title:b.title,detail:b.time+' · '+b.duration+L15(' dk · Bugünkü planından',' min · From today’s plan'),label:L15('Planı aç','Open plan'),action:()=>{navigate('planner');selectPlanDay(day())}}}
 if(cards.length)return{icon:'✦',title:cards.length+L15(' kart tekrar bekliyor',' cards due for review'),detail:L15('Zamanı gelen kartları şimdi yeniden hatırla.','Recall your due cards now.'),label:L15('Tekrar et','Review'),action:goReview15};
 const task=tasks.find(t=>/yüksek|high|acil/i.test(t.priority||''))||tasks[0];
 if(task)return{icon:'☑',title:task.title,detail:L15('Tamamlanmamış görevlerinden sıradaki adım.','Your next unfinished task.'),label:L15('Görevleri aç','Open tasks'),action:()=>navigate('tasks')};
 if(g.left===0)return{icon:'✓',title:L15('Günlük hedefine ulaştın!','Daily goal complete!'),detail:L15('Bugünkü emeğini gör veya yarını planla.','See today’s work or plan tomorrow.'),label:L15('Analizi aç','View analysis'),action:()=>navigate('stats')};
 return{icon:'✦',title:L15('Bir odak seansı başlat','Start a focus session'),detail:g.left+L15(' dk ile günlük hedefine yaklaşabilirsin.',' min remaining to reach your daily goal.'),label:L15('Odaklan','Start focus'),action:()=>{if(!running){if(mode!=='focus')setMode('focus');startTimer()}openStation15()}};
}
function renderCompass15(){
 const g=goalState15(),name=String(v5.profile.name||'').trim().split(/\s+/)[0],hello=greeting15(new Date().getHours());
 $('welcomeEyebrow15').textContent=L15('BILVION 32.0 · GÜNLÜK RİTMİN','BILVION 32.0 · YOUR DAILY RHYTHM');
 $('welcomeTitle15').textContent=hello+(name?', '+name:'')+'!';
 $('welcomeCopy15').textContent=v5.profile.goal?L15('Hedefin: ','Your goal: ')+v5.profile.goal:L15('Bugün de kendine yatırım yap. Küçük adımlarla büyük hedeflere ulaş.','Invest in yourself today, one small step at a time.');
 $('goalLabel15').textContent=L15('GÜNLÜK ODAK HEDEFİ','DAILY FOCUS GOAL');$('goalBtn').textContent=L15('◎ Günlük hedefi düzenle','◎ Edit daily goal');
 $('goalTotal15').textContent=g.completed+' / '+g.goal+L15(' dk',' min');$('goalPercent15').textContent=g.percent+'%';$('goalFill15').style.width=g.percent+'%';$('goalDonut15').style.setProperty('--goal-angle',g.percent*3.6+'deg');$('goalTrack15').setAttribute('aria-valuenow',g.percent);$('goalTrack15').setAttribute('aria-valuetext',g.completed+' / '+g.goal+L15(' dakika',' minutes'));
 $('goalHint15').textContent=g.left?g.left+L15(' dk kaldı · Tamamlanan seanslara göre',' min remaining · Completed sessions only'):L15('Hedef tamamlandı! Harika iş.','Goal completed! Great work.');
 $('orbitReview17').textContent=String(dueCards().length);$('orbitPlan17').textContent=String(byDay(day()).filter(b=>!b.done).length);$('orbitTask17').textContent=String(data.tasks.filter(t=>!t.done).length);
 const n=nextStep15();$('nextIcon15').textContent=n.icon;$('nextTitle15').textContent=n.title;$('nextDetail15').textContent=n.detail;$('nextAction15').textContent=n.label;$('nextAction15').onclick=n.action;
}
function syncMini15(){
 const active=qa('.view.active')[0]?.id,show=active&&active!=='home';
 $('miniFocus15').classList.toggle('show15',!!show);document.body.classList.toggle('has-mini15',!!show);$('miniFocus15').classList.toggle('running15',running);
 $('miniProgress17').style.width=Math.max(0,Math.min(100,100*(1-remaining/Math.max(1,data.settings[mode]*60))))+'%';
 $('miniClock15').textContent=$('clock').textContent;$('miniPhase15').textContent=mode==='focus'?L15('ODAK','FOCUS'):mode==='short'?L15('KISA MOLA','SHORT BREAK'):L15('UZUN MOLA','LONG BREAK');
 $('miniTask15').textContent=data.tasks.find(t=>t.id===selected)?.title||L15('Serbest çalışma','Free study');
 const label=running?L15('Sayacı duraklat','Pause timer'):L15('Sayacı başlat','Start timer');$('miniPlay15').textContent=running?'Ⅱ':'▶';$('miniPlay15').setAttribute('aria-label',label);$('miniPlay15').setAttribute('title',label);
}
$('navShade17').onclick=()=>{$('sidebar').classList.remove('open');$('menuBtn').setAttribute('aria-expanded','false');$('menuBtn').focus()};
$('orbitDeep17').onclick=()=>$('immersiveBtn').click();
$('miniOpen15').onclick=openStation15;$('miniPlay15').onclick=()=>{startTimer();renderCompass15()};
const previousDraw15=drawTimer;drawTimer=function(){previousDraw15();syncMini15()};
const previousRender15=render;render=function(){previousRender15();renderCompass15();syncMini15()};
const previousNavigate15=navigate;navigate=function(view){previousNavigate15(view);revealGroup15(view);syncMini15()};
const previousProfile15=$('personalProfileForm').onsubmit;$('personalProfileForm').onsubmit=e=>{previousProfile15(e);renderCompass15();syncMini15();navApply15()};
const previousOverview15=dailyOverview;dailyOverview=function(){previousOverview15();renderCompass15()};
navApply15();renderCompass15();syncMini15();
// Data-only refresh covers direct event handlers and day rollover; original timer stays authoritative.
setInterval(()=>{renderCompass15();syncMini15()},15000);
