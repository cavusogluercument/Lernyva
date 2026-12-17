// Capture REAL Android emulator display via ADB. No emulator launch/install/data clearing.
// Use a dedicated, clean emulator with a debuggable preview APK installed.
import {spawnSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const adb=process.env.BILVION_ADB||'adb';
const out=resolve(process.argv[2]||'audit-emulator');
const packageName='com.bilvion.focus.preview';
function run(args,binary=false){
 const r=spawnSync(adb,args,{encoding:binary?undefined:'utf8',maxBuffer:32*1024*1024,windowsHide:true,timeout:30000});
 if(r.error||r.status!==0)throw Error('ADB '+args[0]+': '+(r.error?.message||String(r.stderr).trim()));
 return binary?r.stdout:r.stdout.trim();
}
const list=run(['devices','-l']).split(/\r?\n/).map(l=>l.trim().split(/\s+/)).filter(a=>/^emulator-\d+$/.test(a[0])&&a[1]==='device').map(a=>a[0]);
const selected=process.env.BILVION_EMULATOR|| (list.length===1?list[0]:null);
if(!selected||!list.includes(selected))throw Error('Start exactly one Android Studio emulator (or set BILVION_EMULATOR to its emulator-#### serial). No physical device is selected.');
const device=(...args)=>run(['-s',selected,...args]);
let port,ws,initial,id=0;const pending=new Map(),captures=[],errors=[],retries=[];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
// Retry only the read-only framebuffer capture, without restarting ADB,
// launching the app, changing the selected device or replaying UI actions.
async function retryPng(take,wait,report){
 const signature=Buffer.from([137,80,78,71,13,10,26,10]);
 for(let attempt=1;attempt<=3;attempt++){
  try{
   const png=take();
   if(!Buffer.isBuffer(png)||!png.subarray(0,8).equals(signature))throw Error('Invalid PNG');
   return png;
  }catch(e){
   if(attempt===3)throw e;
   report(attempt,String(e.message||e));
   await wait(attempt===1?650:1600);
  }
 }
}
const capturePng=(theme,view)=>retryPng(
 ()=>run(['-s',selected,'exec-out','screencap','-p'],true),delay,
 (attempt,error)=>{retries.push({theme,view,attempt,error});console.warn(theme+' '+view+' screenshot retry '+attempt+': '+error)});

async function evaluate(expression){
 const commandId=++id;
 const result=await new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{pending.delete(commandId);reject(Error('WebView DevTools timeout'));},15000);
  pending.set(commandId,{resolve,reject,timeout});ws.send(JSON.stringify({id:commandId,method:'Runtime.evaluate',params:{expression,returnByValue:true,awaitPromise:true}}));
 });
 if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text||'WebView evaluation failed');
 return result.result?.value;
}
try{
 await mkdir(out,{recursive:true});
 if(!device('shell','pm','path',packageName).includes('package:'))throw Error('Install BILVION Focus Preview APK in the emulator before starting the audit.');
 device('shell','am','start','-n',packageName+'/com.bilvion.focus.MainActivity');
 let target;
 // Modern Android may restrict /proc/net/unix. Forward based on the process
 // ID, then probe the actual HTTP endpoint rather than reading socket tables.
 for(let n=0;n<30&&!target;n++){
  try{
   const pid=device('shell','pidof',packageName).split(/\s+/)[0];
   if(!/^\d+$/.test(pid))throw Error('App process not ready');
   if(!port)port=device('forward','tcp:0','localabstract:webview_devtools_remote_'+pid);
   const response=await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1500)});
   if(!response.ok)throw Error('Debug endpoint not ready');
   const candidates=await response.json();
   target=candidates.find(x=>x.type==='page'&&x.webSocketDebuggerUrl);
  }catch{}
  if(!target&&port){try{device('forward','--remove','tcp:'+port);}catch{}port=undefined;}
  if(!target)await delay(1000);
 }
 if(!target)throw Error('No debug WebView endpoint. Confirm the debuggable Preview APK is open in your emulator.');
 const websocket=new URL(target.webSocketDebuggerUrl);websocket.hostname='127.0.0.1';websocket.port=port;
 ws=new WebSocket(websocket);
 await new Promise((ok,no)=>{const t=setTimeout(()=>no(Error('DevTools connect timeout')),10000);ws.addEventListener('open',()=>{clearTimeout(t);ok();},{once:true});ws.addEventListener('error',()=>{clearTimeout(t);no(Error('WebView DevTools connection failed'));},{once:true});});
 ws.addEventListener('message',event=>{
  const msg=JSON.parse(event.data.toString());const p=pending.get(msg.id);
  if(p){clearTimeout(p.timeout);pending.delete(msg.id);if(msg.error)p.reject(Error(msg.error.message));else p.resolve(msg.result);}
 });
 for(let n=0;n<20;n++){if(await evaluate("Boolean(document.querySelector('.android-actions') && typeof navigate==='function')"))break;await delay(500);}
 initial=await evaluate("({view:document.querySelector('.view.active')?.id,light:document.body.classList.contains('light'),drawer:document.getElementById('sidebar').classList.contains('open'),flatMenu:!!document.getElementById('androidMenuFlat'),settingsDetails:[...document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced,#androidStudyGoalEditor')].map(n=>({id:n.id,open:n.open})),newMenu:document.querySelectorAll('.android-menu-group-card').length===5,views:[...document.querySelectorAll('.view')].map(e=>({id:e.id,title:e.querySelector('h1')?.textContent.trim()||e.id,tabs:[...e.querySelectorAll('[data-workspace-tab]')].map(b=>({index:b.dataset.workspaceTab,label:b.textContent.trim()})),selected:e.querySelector('[data-workspace-switch]')?.dataset.activeTab}))})");
 if(!initial.views?.length||!initial.view)throw Error('BILVION workspace not ready');
 const routeCatalog=await evaluate("typeof BilvionAndroidRoutes==='object'?({public:BilvionAndroidRoutes.public,retired:BilvionAndroidRoutes.retired,open:BilvionAndroidRoutes.catalog()}):null");
 if(!routeCatalog||initial.views.some(v=>!routeCatalog.open.includes(v.id))||initial.views.length!==routeCatalog.open.length)throw Error('Android route inventory mismatch: retired or unknown page is exposed.');

 const menuStates=initial.flatMenu?['default']:initial.newMenu?['default','learning','advanced','search']:[];
 const detailMeta={hallPreflight:['immersiveExam','exam-checkin'],androidStudyGoalEditor:['planner','study-goal'],studyFocus:['home','study-focus'],androidProfileDetails:['profile','profile-language'],androidPrivacyDetails:['profile','profile-privacy'],androidAiDevice:['coach','ai-model'],androidAiEngineDetails:['coach','ai-engine'],androidAiLibrary:['coach','ai-library'],androidVivaAdvanced:['vivaVoice','viva-options'],aiQuestion:['coach','ai-question'],aiPlan:['coach','ai-plan'],aiQuiz:['coach','ai-quiz'],aiTutor:['coach','ai-tutor']};
 const canCheckin=await evaluate("!!document.getElementById('androidExamStart')&&!paper10&&!v4.active");
 const hallOriginal=canCheckin?await evaluate("({mode:document.getElementById('hallMode10').value,count:document.getElementById('hallCount10').value,minutes:document.getElementById('hallMinutes10').value})"):null;
 const detailStates=initial.flatMenu?[...initial.settingsDetails.map(x=>x.id),'aiQuestion','aiPlan','aiQuiz','aiTutor','studyFocus',...(canCheckin?['hallPreflight']:[])]:[];
 const properties={api:device('shell','getprop','ro.build.version.sdk'),model:device('shell','getprop','ro.product.model'),size:device('shell','wm','size'),density:device('shell','wm','density'),packageName,routeCatalog};
 const expected=initial.views.reduce((count,v)=>count+Math.max(1,v.tabs?.length||0),0)*2+menuStates.length*2+detailStates.length*2;
 properties.cpu=await evaluate("({webgpu:!!navigator.gpu,wasm:typeof WebAssembly==='object',opfs:!!navigator.storage?.getDirectory,cpuSupported:typeof deviceSupported26==='function'&&deviceSupported26()})");
 const checkpoint=()=>writeFile(resolve(out,'inventory.json'),JSON.stringify({mode:'REAL Android emulator: ADB screencap, WebView CDP navigation',properties,expected,captures,errors,retries},null,2));
 for(const theme of ['dark','light']){
  await mkdir(resolve(out,theme),{recursive:true});
  await evaluate(`if(document.body.classList.contains('light')!==${theme==='light'})document.getElementById('themeBtn').click(); true`);
  for(const v of initial.views){
   const targets=v.tabs?.length?v.tabs:[null];
   for(const tab of targets){
    const name=v.id+(tab&&tab.index!=='0'?'-tab-'+tab.index:'');
    try{
     await evaluate(`navigate(${JSON.stringify(v.id)});if(${v.id==='profile'})for(const d of document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced,#androidStudyGoalEditor'))d.open=false;true`);
     if(tab)await evaluate(`document.querySelector(${JSON.stringify('#'+v.id+' [data-workspace-tab="'+tab.index+'"]')}).click();true`);
     await evaluate('window.scrollTo(0,0);true');await delay(450);
     const active=await evaluate("document.querySelector('.view.active')?.id");
     if(active!==v.id)throw Error('Unexpected active screen '+active);
     if(tab){
      const selectedTab=await evaluate("document.querySelector('.view.active [data-workspace-switch]')?.dataset.activeTab");
      if(selectedTab!==tab.index)throw Error('Unexpected workspace tab '+selectedTab);
     }
     const png=await capturePng(theme,name);
     const file=name.replace(/[^a-zA-Z0-9_-]/g,'_')+'.png';await writeFile(resolve(out,theme,file),png);
     const metrics=await evaluate("({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,height:innerHeight,pageHeight:document.documentElement.scrollHeight})");
     captures.push({id:v.id,title:v.title,tab:tab?.label,tabIndex:tab?.index,theme,file:theme+'/'+file,...metrics});
     console.log(theme+' '+name+' OK');await checkpoint();
    }catch(e){errors.push({view:v.id,tab:tab?.index,theme,error:e.message});console.error(theme+' '+name+' ERROR '+e.message);}
   }
  }
  for(const state of menuStates){
   const name='menu-'+state;
   try{
    await evaluate(`(state=>{const drawer=document.getElementById('sidebar'),field=document.getElementById('navSearch6');if(drawer.classList.contains('open'))document.getElementById('navShade17').click();navigate('home');document.getElementById('menuBtn').click();field.value='';navApply15();if(state==='search'){field.value='pdf';field.dispatchEvent(new Event('input',{bubbles:true}));}else if(state!=='default'){const header=drawer.querySelector('[data-group15="'+state+'"]');header.click();drawer.scrollTop=Math.max(0,header.getBoundingClientRect().top-drawer.getBoundingClientRect().top+drawer.scrollTop-12);}else drawer.scrollTop=0;return true})(${JSON.stringify(state)})`);
    await delay(500);
    const metrics=await evaluate("(()=>{const d=document.getElementById('sidebar');if(!d.classList.contains('open'))throw Error('Drawer not open');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,height:innerHeight,pageHeight:document.documentElement.scrollHeight,drawerWidth:d.clientWidth,drawerScrollWidth:d.scrollWidth,drawerHeight:d.clientHeight,drawerScrollHeight:d.scrollHeight}})()");
    const png=await capturePng(theme,name);
    const file=name+'.png';await writeFile(resolve(out,theme,file),png);
    captures.push({id:'menu',title:'Android navigation drawer',tab:state,theme,file:theme+'/'+file,...metrics});
    console.log(theme+' '+name+' OK');await checkpoint();
   }catch(e){errors.push({view:'menu',tab:state,theme,error:e.message});console.error(theme+' '+name+' ERROR '+e.message);}
  }
  await evaluate("if(document.getElementById('sidebar').classList.contains('open'))document.getElementById('navShade17').click();true");
  for(const state of detailStates){
   const [view,name]=detailMeta[state],file=name+'.png';
   try{
    await evaluate(`navigate(${JSON.stringify(view)});(state=>{const e=document.getElementById('androidAiEngine'),m=document.getElementById('androidAiMode');for(const d of document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced,#androidStudyGoalEditor'))d.open=false;if(state==='studyFocus'){document.getElementById('orbitDeep17').click();return;}if(state==='hallPreflight'){document.querySelector('[data-exam-source=paper]').click();document.querySelector('[data-exam-preset=quick]').click();document.getElementById('hallForm10').requestSubmit();if(!document.getElementById('preflight11').classList.contains('open'))throw Error('Exam check-in not open');return;}if(state==='androidVivaAdvanced')document.querySelector('#vivaVoice [data-workspace-tab="0"]').click();if(['aiQuestion','aiPlan','aiQuiz','aiTutor'].includes(state)){m.value=({aiQuestion:'question',aiPlan:'plan',aiQuiz:'quiz',aiTutor:'tutor'})[state];m.dispatchEvent(new Event('change'));window.scrollTo(0,0);}else{if(state==='androidAiDevice'){e.value='device';e.dispatchEvent(new Event('change'));}const node=document.getElementById(state);node.open=true;node.scrollIntoView({block:'start',behavior:'instant'});}})(${JSON.stringify(state)});true`);
    await delay(450);
    const metrics=await evaluate("({viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,height:innerHeight,pageHeight:document.documentElement.scrollHeight})");
    const png=await capturePng(theme,name);
    await writeFile(resolve(out,theme,file),png);
    captures.push({id:view,title:'Settings detail',tab:state,theme,file:theme+'/'+file,...metrics});
    console.log(theme+' '+file+' OK');await checkpoint();
   }catch(e){errors.push({view,tab:state,theme,error:e.message});}finally{if(state==='studyFocus')await evaluate("if(document.getElementById('focusOverlay').classList.contains('open'))closeFocus();true");if(state==='hallPreflight')await evaluate(`(o=>{resetPreflight11();for(const [id,v] of [['hallMode10',o.mode],['hallCount10',o.count],['hallMinutes10',o.minutes]]){const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));}})(${JSON.stringify(hallOriginal)});true`);}
  }
  await checkpoint();
  try{
   await evaluate("(()=>{for(const d of document.querySelectorAll('#androidProfileDetails,#androidPrivacyDetails,#androidAiDevice,#androidAiEngineDetails,#androidAiLibrary,#androidVivaAdvanced,#androidStudyGoalEditor'))d.open=false;const m=document.getElementById('androidAiMode');if(m){m.value='source';m.dispatchEvent(new Event('change'));}const e=document.getElementById('androidAiEngine');if(e){e.value='local';e.dispatchEvent(new Event('change'));}return true})()");
  }catch(e){errors.push({view:'cleanup',theme,error:e.message});await checkpoint();console.error(theme+' cleanup ERROR '+e.message);}

 }
 await checkpoint();
 console.log('Captured '+captures.length+'/'+expected+' native emulator screenshots in '+out);
 if(errors.length)process.exitCode=1;
}finally{
 if(ws?.readyState===WebSocket.OPEN&&initial){try{await evaluate(`for(const d of ${JSON.stringify(initial.settingsDetails||[])}){const n=document.getElementById(d.id);if(n)n.open=d.open;}true`);for(const v of initial.views){if(v.selected!==undefined)await evaluate(`document.querySelector(${JSON.stringify('#'+v.id+' [data-workspace-tab="'+v.selected+'"]')})?.click();true`);}await evaluate(`navigate(${JSON.stringify(initial.view)});if(${initial.drawer}&&!document.getElementById('sidebar').classList.contains('open'))document.getElementById('menuBtn').click();if(document.body.classList.contains('light')!==${initial.light})document.getElementById('themeBtn').click();true`);}catch{}}
 ws?.close();if(port)try{device('forward','--remove','tcp:'+port);}catch{}
}
