import { createHash } from 'node:crypto';
import { cp, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {normalizeGateway} from '../native/android-ai-core.mjs';
import {brandIcon192,brandIcon512} from '../native/android-brand.mjs';

const mobileRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cloudMessage = 'Bu Android sürümünde bulut AI, hesap ve sunucu özellikleri henüz bağlanmadı. Yerel çalışma araçlarını kullanabilirsin.';

function replaceExactly(text, before, after, path) {
  if (text.split(before).length !== 2) {
    throw new Error(`Android adaptation requires review: ${path} (expected exactly one ${before.slice(0, 90)})`);
  }
  return text.replace(before, after);
}

function replaceBetween(text, start, end, replacement, path) {
  const from = text.indexOf(start);
  const to = text.indexOf(end, from + start.length);
  if (from < 0 || to < 0 || text.indexOf(start, from + start.length) >= 0) {
    throw new Error(`Android adaptation requires review: ${path} (missing or ambiguous block ${start})`);
  }
  return text.slice(0, from) + replacement + text.slice(to);
}

function extractAssets(sw, name) {
  const match = sw.match(new RegExp(`\\bconst ${name}\\s*=\\s*\\[([^\\]]*)\\]`));
  if (!match) throw new Error(`Missing service-worker asset list: ${name}`);
  const paths = [...match[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  if (!paths.length || paths.some(p => p !== '/' && !/^\/[a-zA-Z0-9._/-]+$/.test(p) || p.split('/').includes('..'))) {
    throw new Error(`Invalid service-worker asset list: ${name}`);
  }
  return paths.map(p => p === '/' ? '/index.html' : p);
}

async function assetBytes(root, path) {
  const file = resolve(root, '.' + path);
  if (relative(root, file).startsWith('..')) throw new Error(`Invalid asset path: ${path}`);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile() || !info.size) throw new Error(`Missing or empty Android asset: ${path}`);
  return readFile(file);
}

// The PWA remains unchanged. These narrowly scoped adaptations apply only to the generated bundle.
// Fail closed if an upstream edit changes an anchor, rather than silently shipping stale patches.
async function adaptScripts(root) {
  const patch = async (path, pairs, blocks = []) => {
    const file = resolve(root, path);
    let text = await readFile(file, 'utf8');
    for (const [before, after] of pairs) text = replaceExactly(text, before, after, path);
    for (const [start, end, replacement] of blocks) text = replaceBetween(text, start, end, replacement, path);
    await writeFile(file, text);
  };
  await patch('index.html', [
    ['<html lang="tr">', '<html lang="tr" class="bilvion-android">'],
    ['</head>', '<link rel="stylesheet" href="/android-ui.css"></head>'],
    ['<script src="/pdf-compat.js">', '<script src="/android-shell.js"></script><script src="/pdf-compat.js">'],
    ['<script src="/v31.js"></script>', '<script src="/v31.js"></script><script src="/android-ui.js"></script><script src="/android-focus-core.js"></script><script src="/android-focus.js"></script><script src="/android-dashboard-core.js"></script><script src="/android-dashboard.js"></script><script src="/android-tools-core.js"></script><script src="/android-tools.js"></script><script src="/android-experience.js"></script><script src="/android-cpu-ui.js"></script><script src="/android-study-core.js"></script><script src="/android-study.js"></script><script src="/android-routes-core.js"></script><script src="/android-routes.js"></script><script src="/android-exam-core.js"></script><script src="/android-exam.js"></script><script type="module" src="/android-ai.mjs"></script><script type="module" src="/android-workspace17.mjs"></script><script type="module" src="/android-learning17.mjs"></script><script type="module" src="/android-vision17.mjs"></script><script type="module" src="/android-guided17.mjs"></script><script type="module" src="/android-ocr-backup17.mjs"></script>']
  ]);
  await patch('app.js', [
    ['function persistTimer(){data.timer={mode,remaining,running,end,cycle,selected,phaseStarted};save()}', 'function persistTimer(){data.timer={mode,remaining,running,end,cycle,selected,phaseStarted};const saved=save();globalThis.BilvionFocusRuntime?.sync(saved);return saved}'],
    ['function tick(){if(!running)return;', 'function tick(){if(!running||!globalThis.BilvionFocusRuntime?.canTick())return;'],
    ['function startTimer(){if(running){', 'function startTimer(){if(running&&end<=Date.now()){tick();return}if(running){'],
    ['day:day(),date:new Date().toISOString(),minutes:data.settings.focus', 'day:day(new Date(end||Date.now())),date:new Date(end||Date.now()).toISOString(),minutes:data.settings.focus'],
    ['if(data.settings.auto)startTimer()', 'if(data.settings.auto&&!globalThis.BilvionFocusRuntime?.suppressAuto())startTimer()'],
    ["document.addEventListener('visibilitychange',()=>{tick();persistTimer()})", "document.addEventListener('visibilitychange',()=>globalThis.BilvionFocusRuntime?.onVisibilityChange())"]
  ]);
  await patch('v2.js', [
    ["fetch('/api/'+path,", "BilvionAndroid.cloudFetch('/api/'+path,"]
  ], [
    ["let installPrompt;", "window.addEventListener('pagehide'", "$('pwaStatus').textContent='Android uygulaması zaten kurulu.';$('pwaInstall').hidden=true;"]
  ]);
  await patch('v7.js', [
    ["Temel uygulama önbelleği hazır.", "Paketlenmiş temel uygulama dosyaları hazır."],
    ["Core app cache is ready.", "Bundled core app files are ready."]
  ], [
    ["async function offlineCheck7(){", "async function runHealth7(){", "async function offlineCheck7(){return BilvionAndroid.checkAssets()}\n"]
  ]);
  await patch('v15.js', [
    ["L15('BILVION 32.0 · GÜNLÜK RİTMİN','BILVION 32.0 · YOUR DAILY RHYTHM')", "new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-US':'tr-TR',{day:'numeric',month:'long',weekday:'long'}).format(new Date())"]
  ]);
  await patch('v21.js', [
    ["('serviceWorker' in navigator?'destek var':'tarayıcıya bağlı')", "'APK içindeki yerel dosyalar'"],
    ["Bu bir PWA, bağımsız APK/IPA değil.", "Bu sürüm Android uygulama paketinden çalışır."]
  ]);
  await patch('v23.js', [
    ["fetch('/api/ai/viva/check',", "BilvionAndroid.cloudFetch('/api/ai/viva/check',"],
    ["fetch('/api/'+path,", "BilvionAndroid.cloudFetch('/api/'+path,"]
  ]);
  await patch('v27.js', [], [
    ["$('healthUpdate27').onclick=", "$('healthReload27').onclick=", "$('healthUpdate27').onclick=()=>{$('healthUpdateStatus27').textContent='Android güncellemeleri yeni APK veya Google Play sürümüyle yüklenir.'};\n"]
  ]);
  await patch('v31.js', [], [
    ["async function labOffline31(op){", "async function labMic31(op){", "async function labOffline31(op){let missing=await offlineCheck7();if(!labValid31(op))return;const offline=navigator.onLine===false;return{state:offline&&!missing.length?'pass':offline?'warn':'manual',detail:offline&&!missing.length?'Ağ çevrimdışı ve APK içindeki temel dosyaların SHA-256 değerleri doğrulandı.':offline?'Bazı yerel dosyalar doğrulanamadı.':'Uçak moduna geç, uygulamayı yeniden aç ve testi çalıştır.',metrics:{offlineFlag:offline,cacheReady:!missing.length,fetchOk:!missing.length,missing:missing.length}}}\n"]
  ]);
}

function shellSource(manifest) {
  const gateway=normalizeGateway(process.env.BILVION_AI_GATEWAY||'');
  return `'use strict';
globalThis.BilvionAndroid = Object.freeze({
  aiGateway: ${JSON.stringify(gateway)},
  cloudFetch: async () => { throw new Error(${JSON.stringify(cloudMessage)}); },
  checkAssets: async () => {
    const entries = Object.entries(${JSON.stringify(manifest)});
    const missing = [];
    // Limit simultaneous WebView requests and digest memory.
    for (let i = 0; i < entries.length; i += 6) {
      await Promise.all(entries.slice(i, i + 6).map(async ([path, expected]) => {
        try {
          const response = await fetch(path, { cache: 'no-store' });
          if (!response.ok) throw new Error('asset response');
          const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
          const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
          if (actual !== expected) throw new Error('asset hash');
        } catch { missing.push(path); }
      }));
    }
    return missing.sort();
  }
});
`;
}

export async function prepareWeb(source, destination) {
  const sw = await readFile(resolve(source, 'sw.js'), 'utf8');
  const core = [...new Set(extractAssets(sw, 'FILES'))];
  const lazy = extractAssets(sw, 'LAZY_FILES');
  for (const path of [...core, ...lazy]) await assetBytes(source, path);

  const staging = await mkdtemp(resolve(dirname(destination), '.public-'));
  try {
    await cp(source, staging, { recursive: true, force: true });
    // Cloudflare response configuration must not be installed as an executable web asset.
    await rm(resolve(staging, '_headers'), { force: true });
    await adaptScripts(staging);
    // Android-specific brand, without changing the hosted PWA.
    await writeFile(resolve(staging,'icon-192.png'),brandIcon192);
    await writeFile(resolve(staging,'icon-512.png'),brandIcon512);
    const extras = ['/android-ui.css', '/android-ui.js', '/android-study-core.js', '/android-study.js', '/android-routes-core.js', '/android-routes.js', '/android-exam-core.js', '/android-exam.js', '/android-cpu-ui.js', '/android-cpu-core.mjs', '/android-cpu-worker.mjs', '/android-focus-core.js', '/android-focus.js','/android-dashboard-core.js','/android-dashboard.js','/android-tools-core.js','/android-tools.js','/android-experience.js','/android-ai.mjs','/android-ai-core.mjs','/android-workspace-core.mjs','/android-workspace17.mjs','/android-workspace-export.mjs','/android-learning-core.mjs','/android-learning17.mjs','/android-vision17.mjs','/android-guided17.mjs','/android-guided-core.mjs','/android-ocr-backup.mjs','/android-ocr-backup17.mjs'];
    for (const path of extras) await cp(resolve(mobileRoot, 'native', '.' + path), resolve(staging, '.' + path));
    // Bundled, version-pinned CPU inference runtime and streaming SHA-256 verifier.
    // No remote scripts or WASM are needed after the APK is installed.
    const vendor=resolve(staging,'cpu-vendor'),deps=resolve(mobileRoot,'node_modules');
    const {mkdir}=await import('node:fs/promises');
    await mkdir(resolve(vendor,'hash'),{recursive:true});
    const w=resolve(deps,'@wllama/wllama'),h=resolve(deps,'@noble/hashes');
    if(JSON.parse(await readFile(resolve(w,'package.json'),'utf8')).version!=='2.3.7'||JSON.parse(await readFile(resolve(h,'package.json'),'utf8')).version!=='1.8.0')throw Error('Unexpected CPU runtime version');
    await cp(resolve(w,'esm/index.js'),resolve(vendor,'wllama.js'));
    await cp(resolve(w,'esm/single-thread/wllama.wasm'),resolve(vendor,'wllama.wasm'));
    await cp(resolve(w,'LICENCE'),resolve(vendor,'wllama-LICENCE.txt'));
    await cp(resolve(h,'LICENSE'),resolve(vendor,'hash-LICENSE.txt'));
    for(const name of ['sha2','_md','_u64','utils','crypto']){
      let src=await readFile(resolve(h,'esm',name+'.js'),'utf8');
      if(name==='utils')src=replaceExactly(src,"from '@noble/hashes/crypto'","from './crypto.js'",'noble utils');
      await writeFile(resolve(vendor,'hash',name+'.js'),src);
    }
    const vendorAssets=['/cpu-vendor/wllama.js','/cpu-vendor/wllama.wasm','/cpu-vendor/wllama-LICENCE.txt','/cpu-vendor/hash-LICENSE.txt',...['sha2','_md','_u64','utils','crypto'].map(x=>'/cpu-vendor/hash/'+x+'.js')];
    const manifest = {};
    for (const path of [...core, ...extras, ...vendorAssets]) {
      manifest[path] = createHash('sha256').update(await assetBytes(staging, path)).digest('hex');
    }
    await writeFile(resolve(staging, 'android-shell.js'), shellSource(manifest));
    await rm(destination, { recursive: true, force: true });
    await rename(staging, destination);
    return { core: core.length + extras.length + vendorAssets.length, lazy: lazy.length };
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await prepareWeb(resolve(mobileRoot, '..', 'web'), resolve(mobileRoot, 'public'));
  console.log(`Prepared Android bundle: ${result.core} verified core and ${result.lazy} lazy assets.`);
}
