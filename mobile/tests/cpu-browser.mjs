// Real Wllama CPU/OPFS test; model bytes supplied separately (not shipped in APK).
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {CPU_MODELS} from '../native/android-cpu-core.mjs';
const model=process.env.BILVION_CPU_TEST_MODEL;
if(!model)throw Error('BILVION_CPU_TEST_MODEL must point to exact official Qwen GGUF file');
const bytes=(await stat(model)).size;const CPU_MODEL=CPU_MODELS.find(m=>m.size===bytes);assert.ok(CPU_MODEL);
const root=fileURLToPath(new URL('../public/',import.meta.url));
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg'};
const server=createServer(async(req,res)=>{
 const p=resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(resolve(root)+sep)||!(await stat(p).catch(()=>null))?.isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});createReadStream(p).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser,context,profile;
try{
 const opts={executablePath:process.env.BILVION_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'],viewport:{width:412,height:915},isMobile:true,hasTouch:true};
 profile=await mkdtemp(resolve(process.env.BILVION_CPU_PROFILE_ROOT||'../.local-build','cpu-profile-'));
 context=await chromium.launchPersistentContext(profile,opts);
 await context.addInitScript(()=>Object.defineProperty(navigator,'gpu',{value:undefined,configurable:true}));
 const page=await context.newPage(),errors=[],requests=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});
 page.on('request',r=>requests.push(r.url()));
 await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'load'});
 await page.locator('#androidAiPanel').waitFor({state:'attached'});
 await page.evaluate(()=>navigate('coach'));
 await page.locator('[data-ai-mode="tutor"]').click();
 await page.locator('#androidAiModelOpen').click();
 assert.equal(await page.evaluate(()=>!navigator.gpu&&deviceSupported26()),true,'CPU support must not depend on GPU');
 await page.locator('#deviceModel26').selectOption(CPU_MODEL.id.includes('1.5B')?'balanced':'small');
 await page.locator('#androidCpuModelFile').setInputFiles(resolve(model));
 await page.locator('#deviceDownloadConsent26').check();
 await page.locator('#deviceLoad26').click();
 console.log('Model imported; real SHA-256 validation and CPU load started');
 await page.waitForFunction(()=>deviceIsReady26()||(!deviceOp26&&/hazırlanamadı|failed/i.test(document.getElementById('deviceStatus26').textContent)),{},{timeout:240000});
 console.log('MODEL STATUS',await page.locator('#deviceStatus26').innerText());
 assert.equal(await page.evaluate(()=>deviceIsReady26()),true);
 const payload={messages:[{role:'system',content:'Answer the math question in one short sentence.'},{role:'user',content:'What is 2 + 2? Answer with the number.'}],schema:{type:'object',properties:{answer:{type:'string'},followups:{type:'array',items:{type:'string'}}},required:['answer','followups']},maxTokens:48};
 const result=await page.evaluate(payload=>rpcDevice26('chat',payload,180000),payload);
 console.log('REAL GENERATED',JSON.stringify(result));
 assert.match(JSON.parse(result.text).answer,/4|four/i);
 assert.equal(result.model,CPU_MODEL.id);assert.ok(result.metrics.completionTokens>0);
 const shots=process.env.BILVION_CPU_SCREENSHOT_DIR;
 if(shots){await mkdir(shots,{recursive:true});await page.screenshot({path:resolve(shots,'cpu-model-ready.png'),fullPage:true});}
 await page.evaluate(()=>navigate('coach'));
 await page.locator('[data-ai-mode="tutor"]').click();
 await page.locator('#androidAiQuestion').fill('Fotosentez nedir? Bir kısa Türkçe cümle ile açıkla.');
 await page.locator('#androidAiGenerate').click();
 await page.waitForFunction(()=>document.getElementById('androidAiResult').textContent.includes('Yanıtı kopyala'),{},{timeout:180000});
 const response=await page.locator('#androidAiResult').innerText();
 console.log('TURKISH UI GENERATED',response);
 assert.match(response,/Yanıtı kopyala/);
 if(shots){await page.locator('#androidAiResult').scrollIntoViewIfNeeded();await page.screenshot({path:resolve(shots,'cpu-tutor-answer.png'),fullPage:true});}
 // All runtime files are local and model input originated from File, not network.
 assert.ok(requests.every(u=>u.startsWith('http://127.0.0.1:')||u.startsWith('blob:')||u.startsWith('data:')),requests.filter(u=>!u.startsWith('http://127.0.0.1:')).join(','));
 // Reload model directly from verified OPFS cache without a network dependency.
 await page.evaluate(()=>terminateDevice26('test release'));
 const offline=await page.evaluate(id=>rpcDevice26('load',{offlineOnly:true,model:id},240000),CPU_MODEL.id);
 assert.equal(offline.model,CPU_MODEL.id);
 const second=await page.evaluate(payload=>rpcDevice26('chat',payload,180000),payload);
 console.log('OFFLINE CACHE GENERATED',JSON.stringify(second));
 assert.match(JSON.parse(second.text).answer,/4|four/i);
 await page.evaluate(()=>terminateDevice26('test release'));
 assert.deepEqual(errors,[]);
 console.log('PASS real CPU Qwen GGUF, no GPU, imported SHA256, persistent OPFS reload, local generation.');
}finally{await context?.close();await browser?.close();if(profile)await rm(profile,{recursive:true,force:true});await new Promise(r=>server.close(r));}
