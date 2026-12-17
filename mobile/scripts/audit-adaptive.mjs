// Full-screen inventory of the packaged web front-end; NOT an Android emulator.
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
const root=process.env.BILVION_AUDIT_WEB_ROOT?resolve(process.env.BILVION_AUDIT_WEB_ROOT):fileURLToPath(new URL('../public/',import.meta.url));
const out=resolve(process.argv[2]||'audit-adaptive');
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
 const setTheme=async light=>{await page.evaluate(light=>{if(document.body.classList.contains('light')!==light)document.getElementById('themeBtn').click()},light);};
 const show=async id=>{await page.evaluate(id=>{navigate(id);window.scrollTo(0,0)},id);await page.waitForFunction(id=>document.querySelector('.view.active')?.id===id,id);await page.waitForTimeout(90);};

 const inventory=[];
 for(const [width,height] of [[600,900],[768,1024],[1024,700]]){
   await page.setViewportSize({width,height});
   for(const theme of ['dark','light']){
     await setTheme(theme==='light');
     for(const id of ['home','planner','coach','library','synapse']){
       await show(id);
       const row=await page.evaluate(()=>{
         const dock=document.getElementById('mobileDock27'),buttons=[...dock.querySelectorAll('[data-dock27]')],b=buttons.map(x=>x.getBoundingClientRect());
         return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,visible:getComputedStyle(dock).display!=='none'&&getComputedStyle(dock).visibility!=='hidden',
           orientation:b.every(r=>r.x===b[0].x)?'rail':'dock',minWidth:Math.min(...b.map(r=>r.width)),minHeight:Math.min(...b.map(r=>r.height))};
       });
       const file=width+'-'+theme+'-'+id+'.png';
       await page.screenshot({path:resolve(out,file),animations:'disabled'});
       inventory.push({file,id,theme,...row});
     }
   }
 }
 await writeFile(resolve(out,'inventory.json'),JSON.stringify({mode:'Packaged Chromium frontend, not Android emulator',errors,inventory},null,2));
 const invalid=inventory.filter(r=>r.documentWidth>r.viewport||!r.visible||r.minWidth<44||r.minHeight<44||r.orientation!==(r.viewport>=768?'rail':'dock'));
 console.log('Adaptive screenshots='+inventory.length+' errors='+errors.length+' failures='+invalid.length);
 if(errors.length||invalid.length){console.log(invalid);process.exitCode=1;}
}finally{await browser?.close();await new Promise(r=>server.close(r));}
