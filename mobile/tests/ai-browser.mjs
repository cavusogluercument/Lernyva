// Configured cloud path end-to-end UI with local HTTP harness/mocked provider.
// No real credential, paid inference or live deployment.
import {prepareWeb} from '../scripts/prepare-web.mjs';
import {mkdtemp,rm,stat} from 'node:fs/promises';import {tmpdir} from 'node:os';import {resolve,extname} from 'node:path';
import {createServer} from 'node:http';import {createReadStream} from 'node:fs';import {chromium} from 'playwright-core';import assert from 'node:assert/strict';
const dir=await mkdtemp(resolve(tmpdir(),'bilvion-ai-ui-')),root=resolve(dir,'public');
process.env.BILVION_AI_GATEWAY='https://gateway.test';
await prepareWeb(resolve('../web'),root);
const server=createServer(async(req,res)=>{const p=resolve(root,'.'+(req.url==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+'/')||!(await stat(p).catch(()=>null))?.isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',({'.html':'text/html','.css':'text/css','.mjs':'application/javascript','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg'})[extname(p)]||'application/octet-stream');createReadStream(p).pipe(res)});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.BILVION_CHROMIUM_PATH||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 const page=await browser.newPage({viewport:{width:412,height:915}});let sent=0,reports=0,chats=0;const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://gateway.test/**',async route=>{
  const req=route.request();const headers={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST, OPTIONS'};
  if(req.method()==='OPTIONS')return route.fulfill({status:204,headers});
  const body=req.postDataJSON();assert.equal(body.consent,true);assert.ok(!req.headers()['authorization']);
  if(req.url().endsWith('/chat')){chats++;if(chats===1){assert.equal(body.style,'write');assert.match(body.question,/Python/);assert.equal(body.image,null)}else{assert.equal(body.style,'explain');assert.match(body.image,/^data:image\/jpeg;base64,/);assert.ok(body.image.length<425000)}return route.fulfill({status:200,headers,json:{result:{answer:'Python ile örnek fonksiyon.',followups:['Örnek göster']},engine:'cloud'}})}
  if(req.url().endsWith('/report')){reports++;assert.equal(body.reason,'inaccurate');assert.ok(body.excerpt.length<=1500);return route.fulfill({status:200,headers,json:{received:true}})}
  sent++;assert.equal(body.mode,'plan');assert.equal(body.minutes,60);
  return route.fulfill({status:200,headers,json:{result:{summary:[{text:'25 dakika oku, 5 dakika mola ver, 30 dakika tekrar et.',evidence:''}],cards:[]},engine:'cloud'}});
 });
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.locator('#androidAiHome').click();await page.locator('[data-ai-mode="plan"]').click();await page.locator('#androidAiText').fill('Pediatri sınavına hazırlanmak');
 assert.equal(await page.locator('#androidAiEngine').inputValue(),'local');await page.locator('#androidAiEngineDetails summary').click();await page.locator('#androidAiEngine').selectOption('cloud');await page.locator('#androidAiGenerate').click();assert.equal(sent,0);
 await page.locator('#androidAiConsent').check();await page.locator('#androidAiGenerate').click();await page.locator('#androidAiResult').getByText('25 dakika oku, 5 dakika mola ver, 30 dakika tekrar et.').waitFor();
 assert.equal(sent,1);await page.getByRole('button',{name:'AI sonucunu bildir'}).click();await page.locator('#androidAiResult select').selectOption('inaccurate');await page.getByRole('button',{name:'Bildirimi gönder'}).click();await page.getByText('Bildirim alındı.').waitFor();assert.equal(reports,1);
 await page.locator('[data-ai-mode=tutor]').click();await page.locator('#androidAssistantStyle').selectOption('write');await page.locator('#androidAiQuestion').fill('Python fonksiyonu yaz');
 assert.equal(await page.locator('#androidAiEngine').inputValue(),'cloud');await page.locator('#androidAiGenerate').click();assert.equal(chats,0);
 await page.locator('#androidAiConsent').check();await page.locator('#androidAiGenerate').click();await page.locator('#androidAiResult').getByText('Python ile örnek fonksiyon.').waitFor();assert.equal(chats,1);assert.equal(await page.locator('#androidAiConsent').isChecked(),false);
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,32,32);return c.toDataURL('image/png').split(',')[1]});
 await page.locator('#androidAssistantPhoto').setInputFiles({name:'question.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('.android-assistant-photo').waitFor({state:'visible'});
 await page.locator('#androidAiGenerate').click();assert.equal(chats,1);await page.locator('#androidAiConsent').check();await page.locator('#androidAiGenerate').click();await page.waitForFunction(()=>document.querySelector('.android-assistant-photo').hidden);assert.equal(chats,2);assert.deepEqual(errors,[]);
 console.log('PASS configured cloud UI: explicit consent, no per-user key, returned plan, general chat, photo re-encoding and consent, explicit report (mock HTTP)');
}finally{await browser?.close();await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true})}
