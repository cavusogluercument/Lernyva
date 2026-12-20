import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('../public/',import.meta.url));
const mime = {'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://127.0.0.1').pathname;
  const file = resolve(root,'.'+(path==='/'?'/index.html':path));
  if (!file.startsWith(resolve(root)+sep) || !(await stat(file).catch(()=>null))?.isFile()) {
    res.writeHead(404);res.end();return;
  }
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});
  createReadStream(file).pipe(res);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
let browser;
const errors = [];
try {
  browser = await chromium.launch({
    executablePath:process.env.BILVION_CHROMIUM_PATH || undefined,
    args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']
  });
  const context = await browser.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  // Stub only the native transport; real native callbacks still require physical-device QA.
  await context.addInitScript(()=>{
    globalThis.androidCallbacks = {};
    globalThis.focusNative = {permission:'denied',exact:'denied',pending:null,requests:0};
    const mock = globalThis.focusNative;
    globalThis.toolsNative = {snapshot:null,requests:0,feedback:0,bars:[]};
    globalThis.Capacitor = {getPlatform:()=> 'android',Plugins:{App:{
      addListener:(name,cb)=>{const previous=globalThis.androidCallbacks[name];globalThis.androidCallbacks[name]=(...args)=>{previous?.(...args);return cb(...args)};return {remove:async()=>{}};},
      minimizeApp:async()=>{globalThis.androidMinimized=true;}
    },AssistantVoice:{dictate:async()=>({text:"Bir Python fonksiyonu anlat"}),speak:async x=>{globalThis.lastSpoken=x.text},stop:async()=>{globalThis.voiceStopped=true}},FocusTools:{
      syncWidget:async snapshot=>{toolsNative.snapshot=snapshot},
      requestWidgetPin:async()=>{toolsNative.requests++;return {supported:true,requested:true}},
      touchFeedback:async()=>{toolsNative.feedback++},
      setSystemBarTheme:async value=>{toolsNative.bars.push(value.theme)}
    },LocalNotifications:{
      checkPermissions:async()=>({display:mock.permission}),
      requestPermissions:async()=>{mock.requests++;mock.permission='granted';return {display:'granted'}},
      checkExactNotificationSetting:async()=>({exact_alarm:mock.exact}),
      changeExactNotificationSetting:async()=>{mock.exact='granted';return {exact_alarm:'granted'}},
      createChannel:async()=>{},
      cancel:async()=>{mock.pending=null;},
      schedule:async args=>{mock.pending=args.notifications[0];return {notifications:[{id:mock.pending.id}]}},
      addListener:(name,cb)=>{const previous=globalThis.androidCallbacks[name];globalThis.androidCallbacks[name]=(...args)=>{previous?.(...args);return cb(...args)};return {remove:async()=>{}};}
    }}};
  });
  const page = await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  let apiRequests=0;
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))apiRequests++});
  await page.goto(base,{waitUntil:'load'});
  await page.locator('.android-actions').waitFor();
  assert.equal(await page.locator('.view').count(),24);
  assert.equal(await page.locator('#androidRetiredCompatibility [data-android-retired]').count(),34);
  const active=()=>page.locator('.view.active').getAttribute('id');
  assert.equal(await active(),'home');
  const timer=await page.locator('#start').boundingBox();
  assert.ok(timer && timer.y+timer.height<915-65,'Start must be in first phone viewport');
  const firstQuick=await page.locator('.android-action').first().boundingBox();
  assert.ok(firstQuick && firstQuick.height>=44,'Quick actions remain reachable and touch-sized');
  const next=await page.locator('#androidTodayPlan').boundingBox();assert.ok(next&&next.y<915-65,'Next step should start within first phone viewport');
  const nextAction=await page.locator('#androidNextAction').boundingBox(),dockRect=await page.locator('#mobileDock27').boundingBox();
  assert.ok(nextAction&&dockRect&&nextAction.y+nextAction.height<=dockRect.y,'Next action must be fully visible before the dock '+JSON.stringify({nextAction,dockRect}));
  assert.deepEqual(await page.locator('#mobileDock27 [data-ui-icon]').evaluateAll(nodes=>nodes.map(n=>n.dataset.uiIcon)),['home','calendar','spark','library','review']);
  assert.equal(await page.locator('#androidBack').isVisible(),false);
  await page.evaluate(()=>navigate('tasks'));
  assert.equal(await page.locator('#androidBack').isVisible(),true);
  await page.locator('#androidBack').click();
  assert.equal(await active(),'home');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),412);
  assert.equal(await page.evaluate(()=>navigator.serviceWorker.controller),null);
  assert.deepEqual(await page.evaluate(()=>BilvionAndroid.checkAssets()),[]);

  // Empty review has two direct, functional first actions.
  await page.evaluate(()=>navigate('synapse'));
  assert.equal(await page.locator('#androidReviewEmpty').isVisible(),true);
  assert.equal(await page.locator('#synapseQueueCard27').isVisible(),false);
  await page.locator('#androidReviewEmpty').getByRole('button',{name:'+ Kart oluştur'}).click();
  assert.equal(await active(),'cards');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'cardQuestion');
  await page.evaluate(()=>navigate('home'));
  // New installations can act immediately or dismiss onboarding permanently.
  assert.equal(await page.locator('#androidFirstSteps').isVisible(),true);
  await page.locator('#androidFirstSteps').getByRole('button',{name:'+ Görev oluştur'}).click();
  assert.equal(await active(),'tasks');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'fullTitle');
  await page.evaluate(()=>navigate('home'));
  await page.locator('#androidDismissIntro').click();
  assert.equal(await page.locator('#androidFirstSteps').isVisible(),false);
  await page.reload({waitUntil:'load'});
  assert.equal(await page.locator('#androidFirstSteps').isVisible(),false);
  // Pomodoro starts, counts down and pauses. Task creation survives a reload.
  await page.locator('#start').click();
  await page.waitForFunction(()=>document.querySelector('#clock').textContent!=='25:00');
  await page.locator('#start').click();
  assert.match(await page.locator('#start').textContent(),/Başlat/);
  await page.locator('#quickTitle').fill('Android çalışma görevi');
  await page.locator('#quickTask button[type=submit]').click();
  assert.match(await page.locator('#homeTasks').innerText(),/Android çalışma görevi/);
  await page.reload({waitUntil:'load'});
  await page.locator('.android-actions').waitFor();
  assert.match(await page.locator('#homeTasks').innerText(),/Android çalışma görevi/);

  // One-tap daily recommendation starts the real timer for a selected pending task.
  await page.evaluate(()=>setMode('focus'));
  await page.waitForFunction(()=>document.getElementById('androidNextAction').dataset.kind==='task');
  await page.locator('#androidNextAction').click();
  assert.equal(await page.evaluate(()=>running&&data.tasks.find(t=>t.id===selected)?.title==='Android çalışma görevi'),true);
  await page.waitForFunction(()=>document.getElementById('androidNextAction').dataset.kind==='resume');
  const activeSince=await page.evaluate(()=>phaseStarted);
  await page.locator('#androidNextAction').click();
  assert.equal(await page.evaluate(since=>running&&phaseStarted===since,activeSince),true,'return action must never change active timer');
  await page.evaluate(()=>setMode('focus'));

  // A real newly created flashcard activates the normal review workspace.
  await page.evaluate(()=>navigate('cards'));
  await page.locator('#cardTopic').fill('BILVION QA');
  await page.locator('#cardQuestion').fill('Örnek tekrar sorusu');
  await page.locator('#cardAnswer').fill('Örnek cevap');
  await page.locator('#cardForm button[type=submit]').click();
  await page.evaluate(()=>navigate('synapse'));
  assert.equal(await page.locator('#androidReviewEmpty').isVisible(),false);
  assert.equal(await page.locator('#synapseQueueCard27').isVisible(),true);
  assert.match(await page.locator('#synapseQueue27').innerText(),/Örnek tekrar sorusu/);
    // Android 1.4: idle timer does not occupy every workspace; paused/running timers do.
  await page.evaluate(()=>{setMode('focus');navigate('library')});
  assert.equal(await page.locator('#miniFocus15').isVisible(),false);
  assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('has-mini15')),false);
  await page.evaluate(()=>startTimer());
  await page.waitForFunction(()=>document.getElementById('miniFocus15').classList.contains('show15'));
  assert.equal(await page.locator('#miniFocus15').isVisible(),true);
  await page.locator('#miniPlay15').click();
  assert.equal(await page.locator('#miniFocus15').isVisible(),true,'paused session must retain its controls');
  await page.evaluate(()=>setMode('focus'));
  assert.equal(await page.locator('#miniFocus15').isVisible(),false);
  // Direct action jumps to genuine underlying form.
  await page.locator('[data-android-page-action="library"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'libTitle');
  // Removed screens cannot be activated even by direct calls; old controls
  // remain inert for data migration and shared code.
  const retired=await page.evaluate(()=>BilvionAndroidRoutes.retired);
  assert.equal(retired.length,34);
  for(const id of retired){
    await page.evaluate(id=>navigate(id),id);
    assert.notEqual(await active(),id);
    assert.equal(await page.locator('#'+id).isVisible(),false);
  }
  await page.evaluate(()=>navigate('backup'));
  assert.equal(await page.locator('#backupDownload').isVisible(),true);
  assert.equal(await page.locator('#backupUpload').isVisible(),false);
  await page.evaluate(()=>navigate('alerts'));
  await page.locator('#androidOpenNotificationSettings').click();
  assert.equal(await page.locator('#settings').evaluate(e=>e.classList.contains('show')),true);
  await page.locator('#closeSettings').click();
  await page.evaluate(()=>navigate('home'));
  assert.equal(await page.locator('#androidWorkspaceMore').isVisible(),false);
  assert.equal(await page.locator('#androidClassicPlan').isVisible(),false);
  assert.equal(await page.locator('#androidClassicStats').isVisible(),false);
  assert.equal(await page.locator('#androidFirstSteps').isVisible(),false,'Existing task records suppress onboarding');
  await page.evaluate(()=>navigate('profile'));
  assert.equal(await page.locator('#androidPrivacy').isVisible(),false);
  await page.locator('#androidPrivacyDetails summary').click();
  assert.equal(await page.locator('#androidPrivacy').isVisible(),true);
  assert.equal(await page.locator('#profile [data-go="social"]').isVisible(),false);
  await page.locator('#androidPrivacy').getByRole('button',{name:'Yedekle / geri yükle'}).click();
  assert.equal(await active(),'backup');
  await page.evaluate(()=>navigate('home'));
  assert.equal(await page.locator('#androidExtraTools').evaluate(e=>e.open),false);
  await page.locator('#androidExtraTools summary').click();
  assert.equal(await page.locator('#androidExtraTools').evaluate(e=>e.open),true);
  await page.locator('#androidExtraTools summary').click();
  assert.deepEqual(await page.locator('#mobileDock27 [data-dock27]').evaluateAll(nodes=>nodes.map(n=>n.dataset.dock27)),['home','planner','coach','library','synapse']);
  await page.locator('#androidAiHome').click();
  assert.equal(await active(),'coach');
  assert.equal(await page.locator('#androidAiEngine option[value=cloud]').isDisabled(),true);
  assert.equal(await page.locator('#androidAiEngine').inputValue(),'local');
  await context.setOffline(true);
  const studyText='Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışık enerjisini soğurur.';
  await page.evaluate(async text=>{await libRequest('put',{id:'ai-offline-test',title:'Yerel kaynak testi',text,created:Date.now(),topic:'Test'});},studyText);
  await page.locator('#androidAiLibrary summary').click();
  await page.locator('#androidAiResource').selectOption('ai-offline-test');
  await page.locator('#androidAiLibrary').getByRole('button',{name:'Seçili bölümü kullan'}).click();
  assert.equal(await page.locator('#androidAiText').inputValue(),studyText);
  await page.evaluate(()=>libRequest('delete','ai-offline-test'));
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByText('Yerel çalışma sonucu').waitFor();
  await page.locator('#androidAiResult').getByRole('button',{name:'Kartı kaydet'}).first().click();
  await page.locator('#androidAiSaveNote').click();
  assert.equal(await page.evaluate(()=>v6.notes.filter(n=>n.subject==='BILVION AI'&&n.body.includes('Fotosentez ışık enerjisini')).length),1);
  await page.locator('#androidAiSaveNote').click();
  assert.equal(await active(),'notebook');
  assert.match(await page.locator('#notebookBody').inputValue(),/Fotosentez ışık/);
  await page.evaluate(()=>navigate('coach'));
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiSaveNote').click();
  assert.equal(await page.evaluate(()=>v6.notes.filter(n=>n.subject==='BILVION AI'&&n.body.includes('Fotosentez ışık enerjisini')).length),1,'duplicate summary must not create a second note');

  assert.equal(await page.evaluate(()=>data.cards.some(c=>c.topic==='AI'&&c.question.includes('____'))),true);
  await page.locator('[data-ai-mode="question"]').click();
  await page.locator('#androidAiQuestion').fill('Fotosentez enerji dönüşümü nedir?');
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByText('Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür.').waitFor();
  await page.locator('#androidAiQuestion').fill('Volkan lav patlama');
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByText(/yeterli kaynak cümlesi bulunamadı/).waitFor();
  await page.locator('[data-ai-mode="quiz"]').click();
  await page.locator('#androidAiText').fill(studyText+' Bitkiler kloroplastlarda enerji dönüşümü gerçekleştirir. Glikoz kimyasal enerjiyi depolar.');
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiReveal').click();
  await page.locator('#androidAiRepeat').click();
  await page.locator('#androidAiReveal').click();
  await page.locator('#androidAiKnew').click();
  assert.ok(await page.locator('#androidAiQuiz').isVisible());
  await page.locator('[data-ai-mode="plan"]').click();
  await page.locator('#androidAiText').fill('Eksik konu, tekrar');
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiSavePlan').waitFor();
  await page.locator('#androidAiPlanDate').fill('2099-01-01');
  await page.locator('#androidAiSavePlan').click();
  assert.equal(await active(),'planner');
  assert.equal(await page.evaluate(()=>learning3.blocks.filter(b=>b.date==='2099-01-01').length),3);
  await page.evaluate(()=>{learning3.blocks=learning3.blocks.filter(b=>b.date!=='2099-01-01');save3();data.cards=data.cards.filter(c=>c.topic!=='AI');save();render();navigate('coach');});
  await context.setOffline(false);
  await page.locator('[data-ai-mode="source"]').click();
  await page.locator('#androidAiText').fill(studyText);
  await page.locator('#androidAiEngineDetails summary').click();
  await page.locator('#androidAiEngine').selectOption('device');
  await page.locator('#androidAiGenerate').click();
  assert.equal(await page.locator('#androidAiDevice').evaluate(e=>e.open),true);
  await page.evaluate(()=>{window.__deviceBackup=[deviceIsReady26, rpcDevice26];});
  // Optional generative model protocol only; this mock is not real model inference.
  await page.evaluate(()=>{deviceWorker26={};deviceLoaded26='test';deviceVerified26=true;rpcDevice26=async()=>({text:JSON.stringify({summary:[{text:'Işık enerjisi dönüşür.',evidence:'Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür.'}],cards:[{question:'Klorofil ne yapar?',answer:'Işık enerjisini soğurur.',evidence:'Klorofil ışık enerjisini soğurur.'}]})});});
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByRole('button',{name:'Kartı kaydet'}).click();
  assert.equal(await page.evaluate(()=>data.cards.some(c=>c.question==='Klorofil ne yapar?')),true);
  await page.locator('[data-ai-mode="tutor"]').click();
  await page.locator('#androidAssistantMic').click();
  await page.waitForFunction(()=>document.getElementById('androidAiQuestion').value.includes('Python fonksiyonu'));
  await page.locator('#androidAssistantStyle').selectOption('write');
  await page.locator('#androidAiQuestion').fill('Fotosentezi açıkla');
  await page.evaluate(()=>{rpcDevice26=async(_,payload)=>{window.__lastTutorPayload=payload;return {text:JSON.stringify({answer:'Bitkiler ışık enerjisini kimyasal enerjiye dönüştürür.',followups:['Klorofil nedir?']})}}});
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByText('Bitkiler ışık enerjisini kimyasal enerjiye dönüştürür.').waitFor();
  await page.locator('#androidAiResult').getByRole('button',{name:'Sesli oku'}).click();
  await page.waitForFunction(()=>globalThis.lastSpoken?.includes('Bitkiler'));
  await page.locator('#androidAssistantStop').click();
  assert.equal(await page.evaluate(()=>globalThis.voiceStopped),true);
  await page.locator('#androidAiResult').getByRole('button',{name:'Klorofil nedir?'}).click();
  await page.locator('#androidAiGenerate').click();
  await page.waitForFunction(()=>JSON.parse(window.__lastTutorPayload.messages[1].content).previous.length===1);
  await page.locator('#androidAiResult').getByRole('button',{name:'Sohbeti temizle'}).click();
  assert.equal(await page.locator('#androidAiResult').textContent(),'');
  await page.locator('[data-ai-mode="question"]').click();
  await page.locator('#androidAiText').fill(studyText);
  await page.locator('#androidAiQuestion').fill('Fotosentez enerji dönüşümü nedir?');
  if(!await page.locator('#androidAiEngineDetails').evaluate(e=>e.open))await page.locator('#androidAiEngineDetails summary').click();
  await page.locator('#androidAiEngine').selectOption('device');
  await page.evaluate(()=>{rpcDevice26=async()=>({text:JSON.stringify({summary:[{text:'Kaynağa göre ışık enerjisi dönüşür.',evidence:'Fotosentez ışık enerjisini kimyasal enerjiye dönüştürür.'}],cards:[]})});});
  await page.locator('#androidAiGenerate').click();
  await page.locator('#androidAiResult').getByText('Kaynağa göre ışık enerjisi dönüşür.').waitFor();
  await page.evaluate(()=>{rpcDevice26=window.__deviceBackup[1];deviceWorker26=null;deviceLoaded26='';deviceVerified26=false;delete window.__deviceBackup;data.cards=data.cards.filter(c=>c.question!=='Klorofil ne yapar?');save();render();});
  await page.evaluate(()=>navigate('home'));
  assert.equal(await active(),'home');
  await page.locator('#menuBtn').click();
  assert.equal(await page.locator('#androidMenuFlat').isVisible(),true);
  assert.deepEqual(await page.locator('#androidMenuFlat [data-android-launch]').evaluateAll(nodes=>nodes.map(n=>n.dataset.androidLaunch)),['simulator','vivaVoice','profile']);
  assert.equal(await page.locator('#sidebar .nav-group15 button[data-view]:visible').count(),0,'All legacy catalog entries hidden');
  assert.equal(await page.locator('#navSearch6').isVisible(),false,'One global search only');
  const pageIds=['home','planner','library','synapse','tasks','simulator','vivaVoice','profile','atlas','booklet','notebook','cards','mistakes','stats','backup','coach','immersiveExam'];
  assert.deepEqual(await page.evaluate(()=>localRecords13().filter(r=>r.type==='view').map(r=>r.id).sort()),pageIds.sort());
  for(const id of ['simulator','vivaVoice']){
    await page.locator('#androidMenuFlat [data-android-launch="'+id+'"]').click();
    assert.equal(await active(),id);
    if(id==='vivaVoice')assert.equal(await page.locator('#voiceConsentRow23').isVisible(),false);
    await page.locator('#'+id+' [data-workspace-tab="1"]').click();
    assert.equal(await page.locator('#'+id+' [data-workspace-tab="1"]').getAttribute('aria-pressed'),'true');
    await page.locator('#'+id+' [data-workspace-tab="0"]').click();
    await page.evaluate(()=>navigate('home'));
    await page.locator('#menuBtn').click();
  }
  await page.locator('.android-menu-close').click();
  await page.evaluate(()=>navigate('planner'));
  await page.locator('#androidPlanTools').getByRole('button',{name:'Görevler'}).click();
  assert.equal(await active(),'tasks');
  await page.waitForFunction(()=>document.querySelector('[data-dock27="planner"]').getAttribute('aria-current')==='page');
  await page.evaluate(()=>navigate('planner'));
  await page.locator('#androidPlanTools').getByRole('button',{name:'Sınav rotası'}).click();
  assert.equal(await active(),'planner');
  assert.equal(await page.locator('#androidStudyGoalEditor').evaluate(n=>n.open),true);
  await page.locator('#androidStudyGoalEditor summary').click();
  await page.locator('[data-dock27="library"]').click();
  assert.equal(await page.locator('#androidResourceTools').isVisible(),true);
  for(const id of ['atlas','booklet','notebook']){
    await page.locator('#androidResourceTools [data-context-go="'+id+'"]').click();
    assert.equal(await active(),id);
    await page.waitForFunction(()=>document.querySelector('[data-dock27="library"]').getAttribute('aria-current')==='page');
    await page.evaluate(()=>androidCallbacks.backButton());
    assert.equal(await active(),'library');
  }
  await page.locator('[data-dock27="synapse"]').click();
  assert.equal(await page.locator('#androidReviewTools').isVisible(),true);
  await page.locator('#androidReviewTools [data-context-go="mistakes"]').click();
  assert.equal(await active(),'mistakes');
  await page.evaluate(()=>androidCallbacks.backButton());
  assert.equal(await active(),'synapse');
  await page.locator('#menuBtn').click();
  await page.locator('#androidMenuFlat [data-android-launch="profile"]').click();
  assert.equal(await active(),'profile');
  await page.locator('#androidProfileDetails summary').click();
  await page.locator('#personalName').fill('BILVION QA');
  await page.locator('#profileLanguage').selectOption('en');
  await page.locator('#personalProfileForm button').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.equal(await page.locator('#profileDisplayName').innerText(),'BILVION QA');
  await page.locator('#profileLanguage').selectOption('tr');
  await page.locator('#personalName').fill('');
  await page.locator('#personalProfileForm button').click();
  assert.equal(await page.locator('html').getAttribute('lang'),'tr');
  await page.locator('#androidProfileDetails summary').click();
  await page.locator('#androidSettingsList [data-android-launch="alerts"]').click();
  assert.equal(await page.locator('#settings').evaluate(e=>e.classList.contains('show')),true);
  await page.locator('#closeSettings').click();
  await page.locator('#androidSettingsList [data-android-launch="dashboardSettings"]').click();
  assert.equal(await active(),'dashboardSettings');
  assert.equal(await page.locator('.android-theme-button').isVisible(),true);
  await page.evaluate(()=>androidCallbacks.backButton());
  assert.equal(await active(),'profile');
  await page.evaluate(()=>navigate('home'));

  // Native emulator audit: theme bridge and all segmented workspace panels.
  await page.waitForFunction(()=>toolsNative.bars.at(-1)==='dark');
  await page.evaluate(()=>document.getElementById('themeBtn').click());
  await page.waitForFunction(()=>toolsNative.bars.at(-1)==='light');
  await page.evaluate(()=>document.getElementById('themeBtn').click());
  await page.waitForFunction(()=>toolsNative.bars.at(-1)==='dark');
  await page.evaluate(()=>navigate('home'));
  assert.equal(await page.evaluate(()=>BilvionAndroidRoutes.catalog().length),24);
  assert.equal(await page.locator('#androidRetiredCompatibility').isVisible(),false);
  assert.ok(await page.locator('#androidRetiredCompatibility').evaluate(n=>n.inert));
  // Explicit opt-in and exact-access controls. The native bridge is mocked,
  // while the actual packaged timer, storage and lifecycle code runs in Chromium.
  assert.equal(await page.evaluate(()=>focusNative.requests),0);
  await page.locator('#timerSettings').click();
  await page.locator('#androidFocusToggle').click();
  await page.waitForFunction(()=>document.querySelector('#androidFocusStatus').textContent.includes('gecikebilir'));
  assert.equal(await page.evaluate(()=>focusNative.requests),1);
  await page.locator('#androidFocusExact').click();
  await page.waitForFunction(()=>document.querySelector('#androidFocusStatus').textContent.includes('izni açık'));
  if(process.env.BILVION_SCREENSHOT_DIR){
    const {mkdir}=await import('node:fs/promises');
    await mkdir(process.env.BILVION_SCREENSHOT_DIR,{recursive:true});
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'focus-notifications.png')});
  }
  await page.locator('#closeSettings').click();
  await page.locator('#reset').click();
  await page.locator('#start').click();
  await page.waitForFunction(()=>focusNative.pending?.isExactNotification===true);
  await page.locator('#start').click();
  await page.waitForFunction(()=>focusNative.pending===null);
  await page.locator('#start').click();
  await page.waitForFunction(()=>focusNative.pending!==null);
  const sessionCount=await page.evaluate(()=>data.sessions.length);
  await page.evaluate(()=>{
    data.settings.auto=true;
    androidCallbacks.appStateChange({isActive:false});
    end=Date.now()-1000;persistTimer();
  });
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(()=>data.sessions.length),sessionCount);
  await page.evaluate(()=>androidCallbacks.appStateChange({isActive:true}));
  await page.waitForFunction(count=>data.sessions.length===count+1,sessionCount);
  assert.equal(await page.evaluate(()=>running),false,'Overdue phase must not start an unattended next phase');
  await page.waitForFunction(()=>focusNative.pending===null);
  // Simulated process death: restore an overdue phase from a previous calendar day.
  const deadline=await page.evaluate(()=>{
    const d=Date.now()-86400000;
    androidCallbacks.appStateChange({isActive:false});
    mode='focus';running=true;end=d;remaining=10;phaseStarted=d-1500000;
    persistTimer();return d;
  });
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(count=>data.sessions.length===count+2,sessionCount);
  assert.equal(await page.evaluate(()=>data.sessions.at(-1).date),new Date(deadline).toISOString());
  assert.equal(await page.evaluate(()=>running),false);
  await page.reload({waitUntil:'load'});
  assert.equal(await page.evaluate(()=>data.sessions.length),sessionCount+2);
  await page.evaluate(()=>{data.settings.auto=false;setMode('focus');});
  await page.locator('#timerSettings').click();
  await page.locator('#androidFocusToggle').click();
  await page.waitForFunction(()=>document.querySelector('#androidFocusStatus').textContent.includes('Kapalı'));
  await page.locator('#closeSettings').click();

  for (const view of ['planner','library','synapse','home']) {
    await page.locator(`[data-dock27="${view}"]`).click();
    assert.equal(await active(),view);
    assert.equal(await page.locator(`[data-dock27="${view}"]`).getAttribute('aria-current'),'page');
  }
  for (const view of ['tasks','atlas','simulator','notebook']) {
    await page.locator(`.android-action[data-go="${view}"]`).click();
    assert.equal(await active(),view);
    await page.evaluate(()=>globalThis.androidCallbacks.backButton());
    assert.equal(await active(),'home');
  }

  // Personalisation, real analysis, and plan bridge.
  await page.locator('#androidCustomizeShortcuts').click();
  assert.equal(await active(),'dashboardSettings');
  if(process.env.BILVION_SCREENSHOT_DIR)await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-shortcuts.png')});
  await page.locator('#androidShortcut0').selectOption('planner');
  await page.locator('#androidShortcut1').selectOption('planner');
  assert.equal(await page.locator('#androidShortcut0').inputValue(),'atlas');
  await page.locator('#androidShortcutDone').click();
  assert.equal(await active(),'home');
  assert.deepEqual(await page.locator('.android-action').evaluateAll(items=>items.map(b=>b.dataset.go)),['atlas','planner','simulator','notebook']);
  await page.reload({waitUntil:'load'});
  assert.deepEqual(await page.locator('.android-action').evaluateAll(items=>items.map(b=>b.dataset.go)),['atlas','planner','simulator','notebook']);
  await page.locator('#androidCustomizeShortcuts').click();
  await page.locator('#androidResetShortcuts').click();
  await page.locator('#androidShortcutDone').click();
  assert.equal(await page.locator('.android-action').first().getAttribute('data-go'),'tasks');
  await page.evaluate(()=>{
    const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
    data.sessions=[{id:'one',day:day(),date:new Date().toISOString(),minutes:25,task:'Pediatri'},
      {id:'two',day:day(yesterday),date:yesterday.toISOString(),minutes:50,task:'Pediatri'}];
    const now=new Date(),hhmm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
    learning3.blocks=[{id:'test-plan',date:day(),time:hhmm,duration:30,title:'Kardiyoloji',subject:'Tıp',done:false}];
    save();save3();render();
  });
  assert.equal(await page.locator('#androidInsightTotal').innerText(),'1 sa 15 dk');
  assert.equal(await page.locator('#androidInsightSessions').innerText(),'2');
  assert.equal(await page.locator('#androidInsightGoal').innerText(),'25 dk / 2 sa');
  assert.match(await page.locator('#androidInsightTopTask').innerText(),/Pediatri/);
  assert.match(await page.locator('#androidNextBlock').innerText(),/Kardiyoloji/);
  await page.locator('#androidRange30').click();
  assert.equal(await page.locator('#androidRange30').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#androidInsightChart .android-chart-bar').count(),30);
  if(process.env.BILVION_SCREENSHOT_DIR){
    await page.locator('#androidInsights').scrollIntoViewIfNeeded();
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-insights-dark.png')});
  }
  await page.reload({waitUntil:'load'});
  assert.equal(await page.locator('#androidRange30').getAttribute('aria-pressed'),'true');
  await page.locator('#androidOpenTodayPlan').click();
  assert.equal(await active(),'planner');
  assert.match(await page.locator('#planBlocks').innerText(),/Kardiyoloji/);
  await page.locator('#planBlocks input[type=checkbox]').first().check();
  await page.evaluate(()=>navigate('home'));
  assert.match(await page.locator('#androidPlanProgress').innerText(),/1\/1/);
  assert.match(await page.locator('#androidNextBlock').innerText(),/Android çalışma görevi/);
  await page.locator('#androidRange7').click();
  assert.equal(await page.locator('#androidInsightChart .android-chart-bar').count(),7);

  // Opt-in widget bridge shares only aggregates, and disables/clears them on demand.
  assert.deepEqual(await page.evaluate(()=>toolsNative.snapshot),{enabled:false});
  await page.locator('#androidCustomizeShortcuts').click();
  await page.locator('#androidWidgetToggle').click();
  await page.waitForFunction(()=>toolsNative.snapshot?.enabled===true);
  assert.deepEqual(await page.evaluate(()=>toolsNative.snapshot),{enabled:true,day:await page.evaluate(()=>day()),minutes:25,goal:120,sessions:1});
  await page.locator('#androidWidgetPin').click();
  await page.waitForFunction(()=>toolsNative.requests===1);
  assert.match(await page.locator('#androidWidgetStatus').innerText(),/onayını/);
  await page.locator('#androidHapticToggle').click();
  await page.waitForFunction(()=>toolsNative.feedback===1);
  await page.locator('#androidShortcutDone').click();
  await page.waitForTimeout(90);
  await page.locator('#start').click();
  await page.waitForFunction(()=>toolsNative.feedback>1);
  await page.locator('#start').click();
  await page.locator('#reset').click();
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(()=>toolsNative.snapshot?.enabled===true);
  await page.locator('#androidCustomizeShortcuts').click();
  assert.equal(await page.locator('#androidHapticToggle').getAttribute('aria-pressed'),'true');
  await page.locator('#androidHapticToggle').click();
  await page.locator('#androidWidgetToggle').click();
  await page.waitForFunction(()=>toolsNative.snapshot?.enabled===false);
  assert.deepEqual(await page.evaluate(()=>toolsNative.snapshot),{enabled:false});
  if(process.env.BILVION_SCREENSHOT_DIR){
    await page.locator('#androidNativeTools').scrollIntoViewIfNeeded();
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-tools.png')});
  }
  await page.locator('#androidShortcutDone').click();

  // Generate a tiny actual PDF and load the original, packaged PDF.js/Atlas reader.
  const stream='BT /F1 20 Tf 45 170 Td (BILVION Focus reader test) Tj ET';
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 250] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
  let pdf='%PDF-1.4\n';const offsets=[];
  for(const [i,o] of objects.entries()){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n';}
  const xref=pdf.length;
  pdf+='xref\n0 '+(objects.length+1)+'\n0000000000 65535 f \n'+offsets.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(objects.length+1)+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
  await page.locator('[data-dock27="library"]').click();
  await page.locator('#library [data-workspace-tab="1"]').click();
  await page.locator('#libTitle').fill('Reader test PDF');
  await page.locator('#libTopic').fill('Test');
  await page.locator('#libFile').setInputFiles({name:'reading-test.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf)});
  await page.locator('#libText').fill('BILVION Focus reader test');
  await page.locator('#libSave').click();
  await page.waitForFunction(()=>document.querySelector('#library [data-workspace-switch]').dataset.activeTab==='2');
  assert.equal(await page.locator('#libReader18').isVisible(),true);
  await page.locator('#library [data-workspace-tab="0"]').click();
  const libRow=page.locator('#libList .lib-row').filter({hasText:'Reader test PDF'});
  await libRow.getByRole('button',{name:'Oku',exact:true}).click();
  await page.locator('#atlasCanvas18:not(.hidden)').waitFor({timeout:20000});
  assert.equal(await active(),'atlas');
  assert.equal(await page.locator('#atlasZoom18').inputValue(),'100');
  assert.ok(await page.locator('#atlasCanvas18').evaluate(c=>c.width>0&&c.height>0));
  await page.locator('#atlasZoomPlus').click();
  assert.equal(await page.locator('#atlasZoom18').inputValue(),'125');
  await page.locator('#atlasZoomMinus').click();
  assert.equal(await page.locator('#atlasZoom18').inputValue(),'100');
  await page.locator('#atlasReaderMode').click();
  assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('android-reader-mode')),true);
  assert.equal(await page.locator('.mobile-dock27').isVisible(),false);
  await page.locator('#atlasZoomPlus').click();
  await page.locator('#atlasZoomFit').click();
  assert.equal(await page.locator('#atlasZoom18').inputValue(),'100');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),412);
  if(process.env.BILVION_SCREENSHOT_DIR)await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-pdf-reader.png')});
  await page.evaluate(()=>androidCallbacks.backButton());
  assert.equal(await page.locator('body').evaluate(e=>e.classList.contains('android-reader-mode')),false);
  assert.equal(await active(),'atlas');
  assert.equal(await page.locator('#atlas [data-workspace-switch]').getAttribute('data-active-tab'),'1');
  await page.locator('#atlasBookmark18').click();
  await page.locator('#atlas [data-workspace-tab="2"]').click();
  await page.locator('#atlasNote18').fill('Yerel PDF çalışma notu');
  await page.locator('#atlasSaveNote18').click();
  await page.locator('#atlasBookmarks18 button').first().click();
  await page.waitForFunction(()=>document.querySelector('#atlas [data-workspace-switch]').dataset.activeTab==='1');
  await page.locator('#atlas [data-workspace-tab="2"]').click();
  await page.waitForFunction(()=>document.querySelector('#atlasNote18').value==='Yerel PDF çalışma notu');
  await page.locator('#atlasBooklet18').click();
  assert.equal(await active(),'booklet');
  assert.equal(await page.locator('#booklet [data-workspace-switch]').getAttribute('data-active-tab'),'0');
  assert.match(await page.locator('#bookletTitle7').inputValue(),/Reader test PDF/);
  await page.locator('#bookletText7').fill('Fotosentez bitkilerde ışık enerjisini kimyasal enerjiye dönüştürür. Klorofil ışık enerjisini soğurur. Kloroplast bitki hücrelerinde fotosentezin gerçekleştiği organeldir. Mitokondri hücresel solunum ile ATP üretir. Ribozom protein sentezini gerçekleştirir. Hücre zarı madde geçişini düzenler. Enzimler kimyasal reaksiyonların hızını artırır. DNA kalıtsal bilgiyi taşır.');
  await page.locator('#booklet [data-workspace-tab="1"]').click();
  await page.locator('#bookletCreate7').click();
  await page.waitForFunction(()=>document.querySelector('#booklet [data-workspace-switch]').dataset.activeTab==='2'&&!!document.querySelector('#bookletResult7 .booklet-cover7'));
  await page.locator('#bookletSave8').click();
  await page.locator('#booklet [data-workspace-tab="3"]').click();
  await page.locator('#savedBooklets8 .task').first().waitFor();
  await page.locator('#savedBooklets8 .task').first().getByRole('button',{name:'Aç',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#booklet [data-workspace-switch]').dataset.activeTab==='2');
  assert.equal(await page.locator('#bookletResult7 .booklet-cover7').isVisible(),true);

  await page.evaluate(()=>navigate('immersiveLibrary'));
  assert.equal(await active(),'library');
  await page.evaluate(()=>navigate('voyager'));
  assert.equal(await active(),'planner');
  await page.evaluate(()=>navigate('home'));

  // Only one global search; canonical pages and existing records still work.
  await page.locator('#menuBtn').click();
  assert.equal(await page.locator('#androidMenuFlat [data-android-launch]').count(),3);
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('open')),false);
  await page.locator('#globalSearch13').click();
  assert.equal(await page.locator('#searchModal13').evaluate(e=>e.classList.contains('open')),true);
  await page.locator('#searchInput13').fill('pomodoro');
  await page.waitForFunction(()=>document.getElementById('searchResults13').textContent.includes('Bugün'));
  await page.locator('#searchInput13').fill('sinav');
  await page.waitForFunction(()=>document.getElementById('searchResults13').textContent.includes('Denemeler'));
  await page.locator('#searchInput13').fill('üyelik planları');
  await page.waitForFunction(()=>document.getElementById('searchResults13').textContent.includes('Eşleşen kayıt yok'));
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.locator('#searchModal13').evaluate(e=>e.classList.contains('open')),false);
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.evaluate(()=>globalThis.androidMinimized),true);

  for (const [width,height] of [[360,800],[320,700],[600,900],[768,1024],[1024,700]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(120);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,`Horizontal overflow at ${width}px`);
    const nav=page.locator('#mobileDock27');
    assert.equal(await nav.isVisible(),true,`Primary navigation visible at ${width}px`);
    const boxes=await nav.locator('[data-dock27]').evaluateAll(nodes=>nodes.map(n=>({x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,h:n.getBoundingClientRect().height,w:n.getBoundingClientRect().width})));
    assert.ok(boxes.every(b=>b.h>=44&&b.w>=44),`Touch targets at ${width}px`);
    assert.equal(width>=768?boxes.every(b=>b.x===boxes[0].x):boxes.every(b=>b.y===boxes[0].y),true,`Adaptive dock at ${width}px`);
    await nav.locator('[data-dock27="planner"]').click();
    assert.equal(await active(),'planner');
    await nav.locator('[data-dock27="home"]').click();
    assert.equal(await active(),'home');
    await page.locator('#menuBtn').click();
    await page.waitForFunction(()=>!document.getElementById('sidebar').inert);
    assert.equal(await page.locator('#sidebar').getAttribute('aria-modal'),'true');
    await page.locator('.android-menu-close').click();
    await page.waitForFunction(()=>document.getElementById('sidebar').inert);
  }
  await page.setViewportSize({width:412,height:915});
  await page.locator('#menuBtn').click();
  await page.locator('#androidMenuFlat [data-android-launch="profile"]').click();
  await page.locator('#androidSettingsList [data-android-launch="dashboardSettings"]').click();
  await page.locator('.android-theme-button').click();
  await page.evaluate(()=>navigate('home'));
  assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('light')));
  // Study roadmap is a real goal, not a decorative dashboard.
  await page.locator('#androidStudyRoadmap button').first().click();
  await page.locator('#androidStudyGoalEditor input').nth(0).fill('Biyoloji sınavı');
  const examDate=await page.evaluate(()=>BilvionStudyCore.addDays(day(),30));
  await page.locator('#androidStudyGoalEditor input[type=date]').fill(examDate);
  await page.locator('#androidStudyBudget').fill('90');
  await page.locator('#androidStudyGoalEditor textarea').fill('Fotosentez\nHücre\nGenetik');
  await page.locator('#androidStudyGoalEditor .study-editor-fields .primary').click();
  await page.locator('#androidStudyGoalEditor summary').click();
  if(process.env.BILVION_SCREENSHOT_DIR){const {mkdir}=await import('node:fs/promises');await mkdir(process.env.BILVION_SCREENSHOT_DIR,{recursive:true});await page.locator('.study-today-list').scrollIntoViewIfNeeded();await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-roadmap.png')});}
  await page.locator('#androidStudyTopicList .study-topic-item').first().getByRole('button',{name:'Zor',exact:true}).click();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('bilvion-study-roadmap-v1')).topics[0].score),'weak');
  // Use five real bank questions to produce scored, deduplicated topic evidence.
  await page.evaluate(()=>{for(let i=0;i<5;i++)addQuestion4({topic:'Fotosentez',question:'Tanı sorusu '+i,answer:'doğru '+i,options:['doğru '+i,'yanlış A','yanlış B','yanlış C'],evidence:'Test fixture',source:'QA'});save4();});
  page.once('dialog',d=>d.accept());
  await page.locator('#androidStudyTopicList .study-topic-item').first().getByRole('button',{name:'Konu testi',exact:true}).click();
  assert.equal(await active(),'simulator');
  assert.equal(await page.evaluate(()=>v4.active.questions.length),5);
  await page.evaluate(()=>{for(const [i,q] of v4.active.questions.entries())if(i<4)writeExamAnswer30(v4.active,q.id,q.answer);finishExam4(false)});
  await page.evaluate(()=>navigate('planner'));
  await page.waitForFunction(()=>document.getElementById('androidStudyTopicList').textContent.includes('4/5'));
  assert.match(await page.locator('#androidStudyTopicList').innerText(),/80%/);
  if(process.env.BILVION_SCREENSHOT_DIR){await page.locator('#androidStudyTopicList .study-topic-item').first().scrollIntoViewIfNeeded();await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-evidence.png')});}

  // A real full exam flow using the existing bank and paper engines.
  await page.evaluate(()=>navigate('home'));
  const homeExamRect=await page.locator('#androidExamHomeLink').boundingBox();
  assert.ok(homeExamRect&&homeExamRect.y+homeExamRect.height<=915-65,'Exam hall link on first screen');
  await page.evaluate(()=>navigate('simulator'));
  const initialLight15=await page.evaluate(()=>document.body.classList.contains('light'));
  for(const light15 of [false,true]){
   await page.evaluate(light=>{if(document.body.classList.contains('light')!==light)document.getElementById('themeBtn').click()},light15);
   await page.waitForTimeout(400);
   const contrast=await page.locator('#simulator .android-context-actions .btn.primary').evaluate(el=>{
    const s=getComputedStyle(el);
    function lum(c){const a=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return a[0]*.2126+a[1]*.7152+a[2]*.0722}
    const f=lum(s.color),b=lum(s.backgroundColor);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05);
   });
   assert.ok(contrast>=4.5,'Exam CTA contrast '+contrast+' in '+(light15?'light':'dark'));
   console.log('Exam CTA '+(light15?'light':'dark')+' contrast '+contrast.toFixed(2)+':1');
  }
  await page.evaluate(light=>{if(document.body.classList.contains('light')!==light)document.getElementById('themeBtn').click();navigate('home')},initialLight15);
  await page.locator('#androidExamHomeLink').click();
  assert.equal(await active(),'immersiveExam');
  assert.equal(await page.locator('#hallContinue10').isVisible(),false);
  await page.locator('[data-exam-source="bank"]').click();
  assert.equal(await page.locator('#androidExamStart').isEnabled(),false);
  await page.locator('#hallCount10').fill('5');
  await page.locator('#hallMinutes10').fill('15');
  assert.equal(await page.locator('#androidExamStart').isEnabled(),true);
  if(process.env.BILVION_SCREENSHOT_DIR){await page.evaluate(()=>scrollTo(0,0));await page.waitForFunction(()=>!document.getElementById('toast').classList.contains('show'));await page.waitForTimeout(350);await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-lobby.png')});}
  await page.locator('#androidExamStart').click();
  assert.equal(await page.locator('#preflight11').isVisible(),true);
  assert.equal(await page.locator('#preflightNow11').isEnabled(),false);
  if(process.env.BILVION_SCREENSHOT_DIR)await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-checkin.png')});
  await page.locator('#preflightReady11').check();
  await page.locator('#preflightNow11').click();
  assert.equal(await page.locator('#examExperience10').isVisible(),true);
  assert.equal(await page.locator('#examExperience10').getAttribute('data-desk21'),'paper');
  assert.equal(await page.evaluate(()=>v4.active.questions.length),5);
  await page.locator('#hallOptions10 button').first().click();
  await page.locator('#hallNext10').click();
  await page.locator('#hallFlag10').click();
  assert.match(await page.locator('#androidExamPace').innerText(),/4 boş/);
  if(process.env.BILVION_SCREENSHOT_DIR){await page.locator('#examExperience10').evaluate(e=>e.scrollTop=0);await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-room.png')});}
  await page.locator('[data-hall-layout21="optical"]').click();
  if(process.env.BILVION_SCREENSHOT_DIR)await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-optical.png')});
  await page.locator('#hallOptical10 .optical-row10').nth(1).locator('.optical-bubble10').first().click();
  assert.equal(await page.evaluate(()=>Object.keys(v4.active.answers).length),2);
  // Exit and resume preserve the identical deadline and answers.
  await page.setViewportSize({width:320,height:800});
  assert.equal(await page.evaluate(()=>document.getElementById('examExperience10').scrollWidth<=innerWidth),true,'Exam room fits 320px');
  await page.setViewportSize({width:412,height:915});
  const examDeadline15=await page.evaluate(()=>v4.active.end);
  page.once('dialog',d=>d.accept());await page.locator('#hallClose10').click();
  assert.equal(await page.locator('#hallContinue10').isVisible(),true);
  await page.reload({waitUntil:'load'});
  await page.evaluate(()=>navigate('immersiveExam'));
  assert.equal(await page.locator('#hallContinue10').isVisible(),true);
  await page.locator('#hallContinue10').click();
  assert.equal(await page.evaluate(()=>v4.active.end),examDeadline15);
  assert.equal(await page.evaluate(()=>Object.keys(v4.active.answers).length),2);
  await page.locator('#hallQuickFinish21').click();
  assert.equal(await page.locator('#hallConfirm10').isVisible(),true);
  await page.locator('#hallYes10').click();
  assert.equal(await page.evaluate(()=>v4.active),null);
  assert.equal(await active(),'immersiveExam');
  assert.match(await page.locator('#androidExamReport').innerText(),/2\/5/);
  if(process.env.BILVION_SCREENSHOT_DIR){await page.locator('#androidExamReport').scrollIntoViewIfNeeded();await page.waitForFunction(()=>!document.getElementById('toast').classList.contains('show'));await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'exam-result.png')});}
  // Paper practice is unscored until the user's real answer key is supplied.
  await page.locator('[data-exam-source="paper"]').click();
  await page.locator('#hallCount10').fill('3');await page.locator('#hallMinutes10').fill('3');
  await page.locator('#androidExamStart').click();await page.locator('#preflightReady11').check();await page.locator('#preflightNow11').click();
  await page.locator('#hallOptions10 button').first().click();await page.locator('#hallNext10').click();await page.locator('#hallOptions10 button').nth(2).click();
  await page.locator('#hallFinish10').click();await page.locator('#hallYes10').click();
  assert.equal(await page.evaluate(()=>paper10),null);
  assert.match(await page.locator('#androidExamReport').innerText(),/Cevap anahtarı bulunmadığı/);
  await page.locator('#paperKey10').fill('A B E');await page.locator('#paperEvaluate10').click();
  await page.waitForFunction(()=>document.getElementById('androidExamReport').textContent.includes('1 doğru'));
  assert.match(await page.locator('#androidExamReport').innerText(),/1 doğru · 1 yanlış · 1 boş/);
  assert.match(await page.locator('#androidExamReport').innerText(),/0.75/);
  // Ending a paper exam on expiry also persists exactly one result.
  await page.locator('#hallCount10').fill('1');await page.locator('#hallMinutes10').fill('1');
  await page.locator('#androidExamStart').click();await page.locator('#preflightReady11').check();await page.locator('#preflightNow11').click();
  await page.evaluate(()=>{paper10.end=Date.now()-10;updateHallClock10()});
  await page.waitForFunction(()=>paper10===null);
  assert.equal(await page.locator('#examExperience10').isVisible(),false);
  assert.equal(await page.evaluate(()=>v11.journal.filter(j=>j.mode==='paper').length),2);

  await page.evaluate(()=>navigate('home'));
  assert.match(await page.locator('#androidStudyRoadmap').innerText(),/Biyoloji sınavı/);
  await page.locator('#androidStudyAtmosphere select').selectOption('night');
  assert.equal(await page.locator('#home .timer-card').getAttribute('data-study-scene'),'night');
  await page.locator('#androidStudyAtmosphere button').click();
  assert.equal(await page.locator('#androidStudyAtmosphere button').getAttribute('aria-pressed'),'true');
  await page.locator('#androidStudyAtmosphere button').click();
  assert.equal(await page.locator('#androidStudyAtmosphere button').getAttribute('aria-pressed'),'false');
  await page.locator('#orbitDeep17').click();
  assert.equal(await page.locator('#focusOverlay').getAttribute('data-study-scene'),'night');
  assert.equal(await page.locator('#androidStudyOverlayAtmosphere').isVisible(),true);
  if(process.env.BILVION_SCREENSHOT_DIR){const {mkdir}=await import('node:fs/promises');await mkdir(process.env.BILVION_SCREENSHOT_DIR,{recursive:true});await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'library-night-focus.png')});}
  await page.locator('#focusClose').click();
  assert.equal(apiRequests,0,'Cloud calls must not transmit in the local-only Android build');
  assert.deepEqual(errors,[],'Browser JavaScript errors');
  if(process.env.BILVION_SCREENSHOT_DIR){
    const {mkdir}=await import('node:fs/promises');
    await mkdir(process.env.BILVION_SCREENSHOT_DIR,{recursive:true});
    await page.evaluate(()=>scrollTo(0,0));
    await page.waitForTimeout(450);
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-light.png')});
    await page.locator('#androidInsights').scrollIntoViewIfNeeded();
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-insights-light.png')});
    await page.evaluate(()=>scrollTo(0,0));
    await page.evaluate(()=>document.getElementById('themeBtn').click());
    await page.waitForTimeout(450);
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-dark.png')});
  }
  console.log('PASS Android Chromium smoke: 24 public views, 34 retired routes blocked, first-screen focus, timer, persisted tasks, dock, quick actions, search, back transport stub, hashes, light theme, 6 viewport widths, responsive rail and accessible drawer, contextual back, native alert permission/pause/resume/cold restart simulation, customised shortcuts, true 7/30-day analytics, today plan, widget opt-in/revocation, touch bridge, real local PDF rendering and reader controls, study tabs, local notes/bookmarks, booklet source-generation-archive,  compact menu, contextual search and retired menu filtering, exam roadmap, real diagnostic and distinct-question evidence, library atmosphere, audio toggle, live exam hall, preflight, bank and paper submission, resume deadline, answer-key report and automatic expiry, no cloud calls.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
