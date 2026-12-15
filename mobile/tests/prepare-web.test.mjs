import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, access } from 'node:fs/promises';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { prepareWeb } from '../scripts/prepare-web.mjs';

const html = '<!doctype html><html><head><link rel="manifest" href="/manifest.webmanifest"></head><body><script src="/v2.js"></script><script src="/v26.js"></script></body></html>';
const v2 = "if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});";
const v26 = "function deviceSupported26(){return !!(navigator.gpu?.requestAdapter&&typeof Worker==='function')}";

async function fixture(t) {
  const base = await mkdtemp(path.join(tmpdir(), 'bilvion-mobile-test-'));
  t.after(() => rm(base, {recursive:true,force:true}));
  const webRoot = path.join(base, 'web'), outDir = path.join(base, 'dist');
  await mkdir(webRoot);
  for (const [name, text] of Object.entries({'index.html':html, 'v2.js':v2, 'v26.js':v26, 'sw.js':'PWA', '_headers':'Cloudflare', 'manifest.webmanifest':'{}', 'local-study-repository.js':'/* repository fixture */', 'offline-notes.js':'/* notes fixture */', 'offline-exam-store.js':'/* exam fixture */', 'offline-review-store.js':'/* review fixture */', 'offline-daily-review.js':'/* daily fixture */', 'offline-daily-review-ui.js':'/* daily UI fixture */', 'offline-learning-analytics.js':'/* analytics fixture */', 'offline-learning-analytics-ui.js':'/* analytics UI fixture */', 'offline-adaptive-learning.js':'/* adaptive fixture */', 'offline-adaptive-learning-ui.js':'/* adaptive UI fixture */', 'offline-study-calendar.js':'/* calendar fixture */', 'offline-study-calendar-ui.js':'/* calendar UI fixture */', 'offline-personal-tutor.js':'/* tutor fixture */', 'offline-personal-tutor-ui.js':'/* tutor UI fixture */', 'local-inference-engine.js':'/* inference fixture */', 'local-model-manager-ui.js':'/* model manager fixture */', 'offline-question-bank.js':'/* bank fixture */', 'offline-question-bank-ui.js':'/* bank UI fixture */', 'offline-mock-store.js':'/* mock fixture */', 'offline-mock-ui.js':'/* mock UI fixture */', 'offline-notes-backup.js':'/* backup fixture */', 'offline-notes-ui.js':'/* UI fixture */'})) await writeFile(path.join(webRoot,name),text);
  return {webRoot,outDir};
}
test('staging adds offline prelude before all app scripts; web files stay unchanged', async t => {
  const f = await fixture(t);
  await prepareWeb(f);
  const staged = await readFile(path.join(f.outDir,'index.html'),'utf8');
  assert.match(staged,/Content-Security-Policy/);
  assert.match(staged,/Android önizleme/);
  assert.ok(staged.indexOf('/local-study-repository.js') < staged.indexOf('/v2.js'));
  await access(path.join(f.outDir,'local-study-repository.js'));
  assert.ok(staged.indexOf('/offline-notes-backup.js') < staged.indexOf('/offline-notes-ui.js'));
  await access(path.join(f.outDir,'offline-notes-backup.js'));
  assert.ok(staged.indexOf('android-offline-runtime.js') < staged.indexOf('/v2.js'));
  assert.equal(await readFile(path.join(f.webRoot,'index.html'),'utf8'),html);
  assert.equal(await readFile(path.join(f.webRoot,'v2.js'),'utf8'),v2);
  assert.match(await readFile(path.join(f.outDir,'v26.js'),'utf8'),/return false/);
  assert.match(await readFile(path.join(f.outDir,'v2.js'),'utf8'),/assets are bundled/);
  await assert.rejects(access(path.join(f.outDir,'sw.js')));
  await assert.rejects(access(path.join(f.outDir,'_headers')));
});
test('missing assets fail before replacing an existing staged build', async t => {
  const f = await fixture(t);
  await prepareWeb(f);
  await rm(path.join(f.webRoot,'manifest.webmanifest'));
  await assert.rejects(prepareWeb(f), /Missing packaged asset/);
  assert.match(await readFile(path.join(f.outDir,'index.html'),'utf8'),/Android önizleme/);
});
test('upstream service worker changes require explicit review', async t => {
  const f = await fixture(t);
  await writeFile(path.join(f.webRoot,'v2.js'),'changed');
  await assert.rejects(prepareWeb(f), /PWA registration/);
});
test('source directory cannot be used as build output', async t => {
  const f = await fixture(t);
  await assert.rejects(prepareWeb({...f,outDir:f.webRoot}),/must be separate/);
});
