// Full-screen inventory of the packaged web front-end; NOT an Android emulator.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const root=fileURLToPath(new URL('../public/',import.meta.url));
const out=resolve(process.argv[2]||'audit-web');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  const path=resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
  if(!path.startsWith(resolve(root)+sep)||!(await stat(path).catch(()=>null))?.isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});createReadStream(path).pipe(res);
});
await mkdir(out,{recursive:true});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const errors=[],results=[];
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
 const full=process.env.BILVION_AUDIT_FULL==='1';
 if(full)await mkdir(resolve(out,'full-dark'),{recursive:true});
 for(const theme of ['dark','light']){
  await setTheme(theme==='light');await mkdir(resolve(out,theme),{recursive:true});
  for(const v of targets){await showTarget(v);const name=v.file.replace(/[^a-zA-Z0-9_-]/g,'_');const file=resolve(out,theme,name+'.png');await page.screenshot({path:file,animations:'disabled'});results.push({...v,theme,...await measure()});if(full&&theme==='dark')await page.screenshot({path:resolve(out,'full-dark',name+'.png'),fullPage:true,animations:'disabled'});}
  console.log(theme+' '+targets.length+' viewport screenshots');
 }
 await setTheme(false);
 if(full){
  await mkdir(resolve(out,'overlays'),{recursive:true});
  await show('home');
  await page.locator('#dockMore27').click();await page.waitForTimeout(300);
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
  await page.setViewportSize({width,height:800});for(const v of targets){await showTarget(v);results.push({...v,theme:'dark',...await measure()});}
  console.log(width+'px '+targets.length+' layout measurements');
 }
 await writeFile(resolve(out,'inventory.json'),JSON.stringify({mode:'Chromium packaged frontend; native bridge stubs',views,errors,results},null,2));
 console.log('views='+views.length+' screenshots='+(targets.length*(full?3:2)+(full?3:0))+' errors='+errors.length+' overflow='+results.filter(r=>r.documentWidth>r.viewport).length);
 if(views.length!==58||errors.length||results.some(r=>r.documentWidth>r.viewport+1))process.exitCode=1;
}finally{await browser?.close();await new Promise(r=>server.close(r));}
