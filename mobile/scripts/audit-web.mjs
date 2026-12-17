// Full-screen inventory of the packaged web front-end; NOT an Android emulator.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const root=process.env.BILVION_AUDIT_WEB_ROOT?resolve(process.env.BILVION_AUDIT_WEB_ROOT):fileURLToPath(new URL('../public/',import.meta.url));
const out=resolve(process.argv[2]||'audit-web');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  const path=resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
  if(!path.startsWith(resolve(root)+sep)||!(await stat(path).catch(()=>null))?.isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});createReadStream(path).pipe(res);
});
await mkdir(out,{recursive:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const errors=[],results=[],menuCaptures=[],menuChecks=[];
try{
 browser=await chromium.launch({executablePath:process.env.BILVION_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const context=await browser.newContext({viewport:{width:412,height:915},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.addInitScript(()=>{
  const ok=async()=>({});
  globalThis.Capacitor={getPlatform:()=> 'android',Plugins:{App:{addListener:()=>({remove:ok}),minimizeApp:ok},FocusTools:{syncWidget:ok,requestWidgetPin:async()=>({supported:false,requested:false}),touchFeedback:ok},LocalNotifications:{addListener:()=>({remove:ok}),checkPermissions:async()=>({display:'denied'}),checkExactNotificationSetting:async()=>({exact_alarm:'denied'}),cancel:ok,createChannel:ok,schedule:ok}}};
 });
 const page=await context.newPage();
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'load'});
 await page.locator('.android-actions').waitFor();
 const views=await page.locator('.view').evaluateAll(es=>es.map(e=>({id:e.id,title:e.querySelector('h1')?.textContent.trim()||e.id,tabs:[...e.querySelectorAll('[data-workspace-tab]')].map(b=>({index:b.dataset.workspaceTab,label:b.textContent.trim()}))})));
 const routeCatalog=await page.evaluate(()=>typeof BilvionAndroidRoutes==='object'?{public:BilvionAndroidRoutes.public,retired:BilvionAndroidRoutes.retired,open:BilvionAndroidRoutes.catalog()}:null);
 if(!routeCatalog||views.some(v=>!routeCatalog.open.includes(v.id))||views.length!==routeCatalog.open.length)throw Error('Unexpected Android route inventory');
 const setTheme=async light=>{await page.evaluate(light=>{if(document.body.classList.contains('light')!==light)document.getElementById('themeBtn').click()},light);};
 const show=async id=>{await page.evaluate(id=>{navigate(id);window.scrollTo(0,0)},id);await page.waitForFunction(id=>document.querySelector('.view.active')?.id===id,id);await page.waitForTimeout(90);};
 const measure=()=>page.evaluate(()=>{
  const v=document.querySelector('.view.active'),rect=v.getBoundingClientRect(),width=innerWidth;
  const visible=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
  const offenders=[...v.querySelectorAll('*')].filter(e=>visible(e)&&e.getBoundingClientRect().right>width+2&&!e.closest('svg,canvas,.tablewrap,.atlas-paper18,[style*="overflow"]')).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,80),right:Math.round(e.getBoundingClientRect().right)}));
  const small=[...v.querySelectorAll('button,input,select,textarea,summary')].filter(e=>visible(e)&&!['checkbox','radio','range'].includes(e.type)&&e.getBoundingClientRect().height<44);
  const actionable=[...v.querySelectorAll('button,input,select,textarea,summary')].filter(e=>visible(e)&&!e.disabled);
  const first=actionable.find(e=>e.getBoundingClientRect().top>=0&&e.getBoundingClientRect().bottom<=innerHeight-65);
  return {viewport:width,documentWidth:document.documentElement.scrollWidth,viewWidth:Math.ceil(rect.width),pageHeight:document.documentElement.scrollHeight,smallTargets:small.length,actionable:actionable.length,firstAction:first?.textContent.trim().slice(0,100)||first?.getAttribute('placeholder')||'',offenders:offenders.slice(0,8)};
 });
 const targets=views.flatMap(v=>v.tabs?.length?v.tabs.map(tab=>({...v,tabIndex:tab.index,tab:tab.label,file:v.id+(tab.index==='0'?'':'-tab-'+tab.index)})):[{...v,file:v.id}]);
 const showTarget=async v=>{
  await show(v.id);
  if(v.tabIndex!==undefined){await page.locator('#'+v.id+' [data-workspace-tab="'+v.tabIndex+'"]').click();await page.evaluate(()=>window.scrollTo(0,0));}
 };
 const flatMenu=await page.locator('#androidMenuFlat').count()===1;
 const menuStates=flatMenu?['default']:['default','learning','advanced','search'];
 const detailMeta={androidProfileDetails:['profile','profile-language'],androidPrivacyDetails:['profile','profile-privacy'],androidAiDevice:['coach','ai-model'],androidAiEngineDetails:['coach','ai-engine'],androidAiLibrary:['coach','ai-library'],androidVivaAdvanced:['vivaVoice','viva-options'],aiQuestion:['coach','ai-question'],aiPlan:['coach','ai-plan'],aiQuiz:['coach','ai-quiz'],aiTutor:['coach','ai-tutor']};
 const detailStates=flatMenu?Object.keys(detailMeta):[];
 const detailCaptures=[];
 const setMenu=async state=>{
   await page.evaluate(state=>{
     const drawer=document.getElementById('sidebar'),field=document.getElementById('navSearch6');
     if(drawer.classList.contains('open'))document.getElementById('navShade17').click();
     navigate('home');document.getElementById('menuBtn').click();
     field.value='';navApply15();
     if(state==='search'){field.value='pdf';field.dispatchEvent(new Event('input',{bubbles:true}));}
     else if(state!=='default'){
       const header=drawer.querySelector('[data-group15="'+state+'"]');header.click();
       drawer.scrollTop=Math.max(0,header.getBoundingClientRect().top-drawer.getBoundingClientRect().top+drawer.scrollTop-12);
     }else drawer.scrollTop=0;
   },state);
   await page.waitForTimeout(180);
 };
 const measureMenu=()=>page.evaluate(()=>{
   const d=document.getElementById('sidebar'),r=d.getBoundingClientRect();
   const visible=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0};
   const controls=[...d.querySelectorAll('button,input')].filter(visible);
   return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,drawerWidth:d.clientWidth,drawerScrollWidth:d.scrollWidth,
     drawerHeight:d.clientHeight,drawerScrollHeight:d.scrollHeight,
     visibleDestinations:d.querySelector('#androidMenuFlat')?d.querySelectorAll('#androidMenuFlat [data-android-launch]').length:d.querySelectorAll('.nav-group15 button[data-view]:not(.nav-filtered6)').length,
     shownDestinations:[...d.querySelectorAll(d.querySelector('#androidMenuFlat')?'#androidMenuFlat [data-android-launch]':'.nav-group15 button[data-view]')].filter(visible).length,
     smallTargets:controls.filter(e=>e.getBoundingClientRect().height<44).length,
     offscreenRight:controls.filter(e=>e.getBoundingClientRect().right>r.right+2).length};
 });
 const closeMenu=()=>page.evaluate(()=>{if(document.getElementById('sidebar').classList.contains('open'))document.getElementById('navShade17').click()});
 const newMenu=flatMenu||await page.locator('.android-menu-group-card').count()===5;
 const full=process.env.BILVION_AUDIT_FULL==='1';
 if(full)await mkdir(resolve(out,'full-dark'),{recursive:true});
 const menuOnly=process.env.BILVION_MENU_ONLY==='1';
 for(const theme of ['dark','light']){
  await setTheme(theme==='light');await mkdir(resolve(out,theme),{recursive:true});
  for(const v of menuOnly?[]:targets){await showTarget(v);const name=v.file.replace(/[^a-zA-Z0-9_-]/g,'_');const file=resolve(out,theme,name+'.png');await page.screenshot({path:file,animations:'disabled'});results.push({...v,theme,...await measure()});if(full&&theme==='dark')await page.screenshot({path:resolve(out,'full-dark',name+'.png'),fullPage:true,animations:'disabled'});}
  if(menuOnly&&!newMenu){await show('home');await page.evaluate(()=>document.getElementById('menuBtn').click());await page.waitForTimeout(250);await page.screenshot({path:resolve(out,theme,'menu-default.png')});menuCaptures.push({theme,state:'default',file:theme+'/menu-default.png',...await measureMenu()});await closeMenu();}
  if(newMenu){
   for(const state of menuStates){await setMenu(state);const file=theme+'/menu-'+state+'.png';await page.screenshot({path:resolve(out,file),animations:'disabled'});menuCaptures.push({theme,state,file,...await measureMenu()});}
   await closeMenu();
  }
  if(!menuOnly)for(const state of detailStates){
   const [view,name]=detailMeta[state];await show(view);
   await page.evaluate(state=>{
    const e=document.getElementById('androidAiEngine'),m=document.getElementById('androidAiMode');
    for(const d of document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced'))d.open=false;
    if(state==='androidVivaAdvanced')document.querySelector('#vivaVoice [data-workspace-tab="0"]').click();
    if(['aiQuestion','aiPlan','aiQuiz','aiTutor'].includes(state)){m.value=({aiQuestion:'question',aiPlan:'plan',aiQuiz:'quiz',aiTutor:'tutor'})[state];m.dispatchEvent(new Event('change'));window.scrollTo(0,0);}
    else {if(state==='androidAiDevice'){e.value='device';e.dispatchEvent(new Event('change'));}const node=document.getElementById(state);node.open=true;node.scrollIntoView({block:'start',behavior:'instant'});}
   },state);
   await page.waitForTimeout(150);
   const file=theme+'/'+name+'.png';await page.screenshot({path:resolve(out,file),animations:'disabled'});
   detailCaptures.push({theme,state,file,...await measure()});
   await page.evaluate(()=>{for(const d of document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced'))d.open=false;const e=document.getElementById('androidAiEngine'),m=document.getElementById('androidAiMode');if(m){m.value='source';m.dispatchEvent(new Event('change'));}if(e){e.value='local';e.dispatchEvent(new Event('change'));}});
  }
  console.log(theme+' '+(menuOnly?0:targets.length)+' viewport screenshots + '+(newMenu?menuStates.length:0)+' drawer screenshots');
 }
 await setTheme(false);
 if(full){
  await mkdir(resolve(out,'overlays'),{recursive:true});
  await show('home');
  await page.locator('#menuBtn').click();await page.waitForTimeout(300);
  await page.screenshot({path:resolve(out,'overlays/menu.png'),animations:'disabled'});
  await page.evaluate(()=>document.getElementById('navShade17').click());
  await page.locator('#timerSettings').click();await page.waitForTimeout(200);
  await page.screenshot({path:resolve(out,'overlays/timer-settings.png'),animations:'disabled'});
  await page.locator('#closeSettings').click();
  await page.evaluate(()=>{setMode('focus');startTimer();navigate('planner')});await page.waitForTimeout(300);
  await page.screenshot({path:resolve(out,'overlays/active-timer.png'),animations:'disabled'});
  await page.evaluate(()=>setMode('focus'));
 }
 for(const width of [360,320]){
  await page.setViewportSize({width,height:width===320?700:800});for(const v of menuOnly?[]:targets){await showTarget(v);results.push({...v,theme:'dark',...await measure()});}
  if(newMenu){for(const state of menuStates){await setMenu(state);menuChecks.push({state,...await measureMenu()});}await closeMenu();}
  console.log(width+'px '+(menuOnly?0:targets.length)+' layout measurements');
 }
 await writeFile(resolve(out,'inventory.json'),JSON.stringify({mode:'Chromium packaged frontend; native bridge stubs',routeCatalog,views,errors,results,menuCaptures,menuChecks,detailCaptures},null,2));
 console.log('views='+views.length+' screenshots='+((menuOnly?0:targets.length)*(full?3:2)+(full?3:0)+menuCaptures.length+detailCaptures.length)+' errors='+errors.length+' overflow='+results.filter(r=>r.documentWidth>r.viewport).length);
 if(views.length!==58||errors.length||[...results,...detailCaptures].some(r=>r.documentWidth>r.viewport+1||r.smallTargets)||[...menuCaptures,...menuChecks].some(r=>r.drawerScrollWidth>r.drawerWidth+1||r.smallTargets||r.offscreenRight||r.documentWidth>r.viewport+1))process.exitCode=1;
}finally{await browser?.close();await new Promise(r=>server.close(r));}
