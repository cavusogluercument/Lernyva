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
    globalThis.Capacitor = {getPlatform:()=> 'android',Plugins:{App:{
      addListener:(name,cb)=>{globalThis.androidCallbacks[name]=cb;return {remove:async()=>{}};},
      minimizeApp:async()=>{globalThis.androidMinimized=true;}
    }}};
  });
  const page = await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  let apiRequests=0;
  page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/'))apiRequests++});
  await page.goto(base,{waitUntil:'load'});
  await page.locator('.android-actions').waitFor();
  assert.equal(await page.locator('.view').count(),58);
  const active=()=>page.locator('.view.active').getAttribute('id');
  assert.equal(await active(),'home');
  const timer=await page.locator('#start').boundingBox();
  assert.ok(timer && timer.y+timer.height<915-65,'Start must be in first phone viewport');
  const firstQuick=await page.locator('.android-action').first().boundingBox();
  assert.ok(firstQuick && firstQuick.y<915-70,'Quick actions must begin on first viewport');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),412);
  assert.equal(await page.evaluate(()=>navigator.serviceWorker.controller),null);
  assert.deepEqual(await page.evaluate(()=>BilvionAndroid.checkAssets()),[]);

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

  for (const view of ['planner','library','synapse','home']) {
    await page.locator(`[data-dock27="${view}"]`).click();
    assert.equal(await active(),view);
    assert.equal(await page.locator(`[data-dock27="${view}"]`).getAttribute('aria-current'),'page');
  }
  for (const view of ['documentStudio','vivaVoice','simulator','notes']) {
    await page.locator(`.android-action[data-go="${view}"]`).click();
    assert.equal(await active(),view);
    await page.evaluate(()=>globalThis.androidCallbacks.backButton());
    assert.equal(await active(),'home');
  }

  // Search understands common terms and Turkish spelling without accents.
  await page.locator('#dockMore27').click();
  await page.locator('#navSearch6').fill('pomodoro');
  assert.match(await page.locator('.android-search-result').innerText(),/çalışma alanı bulundu/);
  assert.equal(await page.locator('#sidebar [data-view="home"]').isVisible(),true);
  await page.locator('#navSearch6').fill('sinav');
  assert.equal(await page.locator('#sidebar [data-view="simulator"]').isVisible(),true);
  await page.locator('#navSearch6').fill('zxq-no-such-view');
  assert.match(await page.locator('.android-search-result').innerText(),/Sonuç bulunamadı/);
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('open')),false);
  await page.waitForFunction(()=>document.getElementById('navSearch6').value==='');
  await page.locator('#globalSearch13').click();
  assert.equal(await page.locator('#searchModal13').evaluate(e=>e.classList.contains('open')),true);
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.locator('#searchModal13').evaluate(e=>e.classList.contains('open')),false);
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.equal(await page.evaluate(()=>globalThis.androidMinimized),true);

  for (const [width,height] of [[360,800],[320,700],[768,1024]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,`Horizontal overflow at ${width}px`);
  }
  await page.setViewportSize({width:412,height:915});
  await page.locator('#dockMore27').click();
  await page.locator('.android-theme-button').click();
  await page.evaluate(()=>globalThis.androidCallbacks.backButton());
  assert.ok(await page.locator('body').evaluate(e=>e.classList.contains('light')));
  assert.equal(apiRequests,0,'Cloud calls must not transmit in the local-only Android build');
  assert.deepEqual(errors,[],'Browser JavaScript errors');
  if(process.env.BILVION_SCREENSHOT_DIR){
    const {mkdir}=await import('node:fs/promises');
    await mkdir(process.env.BILVION_SCREENSHOT_DIR,{recursive:true});
    await page.evaluate(()=>scrollTo(0,0));
    await page.waitForTimeout(450);
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-light.png')});
    await page.evaluate(()=>document.getElementById('themeBtn').click());
    await page.waitForTimeout(450);
    await page.screenshot({path:resolve(process.env.BILVION_SCREENSHOT_DIR,'android-dark.png')});
  }
  console.log('PASS Android Chromium smoke: 58 views, first-screen focus, timer, persisted tasks, dock, quick actions, search, back transport stub, hashes, light theme, 4 viewport widths and no cloud calls.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
}
