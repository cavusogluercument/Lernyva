import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { prepareWeb } from '../scripts/prepare-web.mjs';
import { configureAndroid } from '../scripts/configure-android.mjs';
import {brandIcon512} from '../native/android-brand.mjs';

const root = fileURLToPath(new URL('../../web/', import.meta.url));
const digest = b => createHash('sha256').update(b).digest('hex');
const read = (base, path) => readFile(resolve(base, path), 'utf8');

test('Android bundle preserves PWA sources, adapts local assets and verifies SHA-256', async t => {
  const temp = await mkdtemp(resolve(tmpdir(), 'bilvion-android-test-'));
  t.after(() => rm(temp, {recursive:true, force:true}));
  const dest = resolve(temp, 'public');
  const paths = ['index.html','app.js','v2.js','v7.js','v15.js','v21.js','v23.js','v27.js','v31.js','sw.js'];
  const before = await Promise.all(paths.map(async p => digest(await readFile(resolve(root,p)))));
  const result = await prepareWeb(root, dest);
  assert.ok(result.core >= 60);
  assert.equal(result.lazy, 2);
  assert.deepEqual(await Promise.all(paths.map(async p=>digest(await readFile(resolve(root,p))))),before);
  const index = await read(dest,'index.html');
  assert.match(index,/class="bilvion-android"/);
  assert.ok(index.indexOf('/android-shell.js') < index.indexOf('/app.js'));
  assert.ok(index.indexOf('/android-ui.js') > index.indexOf('/v31.js'));
  assert.ok(index.indexOf('/android-experience.js') > index.indexOf('/android-tools.js'));
  assert.equal(result.core,91);
  assert.equal(digest(await readFile(resolve(dest,'icon-192.png'))),digest(await readFile(resolve(root,'icon-192.png'))));
  assert.equal(digest(await readFile(resolve(dest,'icon-512.png'))),digest(brandIcon512));
  assert.doesNotMatch(await read(dest,'v2.js'), /serviceWorker\.register/);
  assert.match(await read(dest,'v2.js'), /BilvionAndroid\.cloudFetch/);
  assert.match(await read(dest,'v23.js'), /BilvionAndroid\.cloudFetch/);
  assert.match(await read(dest,'v7.js'), /BilvionAndroid\.checkAssets/);
  await assert.rejects(readFile(resolve(dest,'_headers')), {code:'ENOENT'});
  let corrupt = false;
  const context = {
    crypto:webcrypto, Uint8Array,
    fetch: async path => {
      if (corrupt && path === '/app.js') return new Response('tampered');
      return new Response(await readFile(resolve(dest,'.'+path)));
    }
  };
  runInNewContext(await read(dest,'android-shell.js'),context);
  assert.deepEqual(Array.from(await context.BilvionAndroid.checkAssets()),[]);
  corrupt = true;
  assert.deepEqual(Array.from(await context.BilvionAndroid.checkAssets()),['/app.js']);
  await assert.rejects(context.BilvionAndroid.cloudFetch('/api/status'), /henüz bağlanmadı/);

  // Missing assets must fail before replacing a known-good package.
  const broken = resolve(temp,'broken');
  await cp(root,broken,{recursive:true});
  await rm(resolve(broken,'pdf.worker.min.mjs'));
  await assert.rejects(prepareWeb(broken,dest),/Missing or empty Android asset/);
  assert.equal(await read(dest,'index.html'),index);
});

test('generated Android configuration is deterministic and idempotent', async t => {
  const temp = await mkdtemp(resolve(tmpdir(), 'bilvion-native-test-'));
  t.after(() => rm(temp,{recursive:true,force:true}));
  const app = resolve(temp,'app'), main = resolve(app,'src/main'), res = resolve(main,'res');
  for (const name of ['drawable','mipmap-anydpi-v26','values']) await mkdir(resolve(res,name),{recursive:true});
  await writeFile(resolve(main,'AndroidManifest.xml'),'<manifest><application android:allowBackup="true"></application></manifest>');
  await writeFile(resolve(res,'values/styles.xml'),'<resources><style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen"><item name="android:background">@drawable/splash</item></style></resources>');
  await writeFile(resolve(app,'build.gradle'),'android { defaultConfig {\n        minSdkVersion rootProject.ext.minSdkVersion\n        versionCode 1\n        versionName "1.0"\n}\n    buildTypes {\n        release {}\n    }\n}');
  await configureAndroid(temp,resolve(root,'icon-512.png'));
  const manifest = await read(main,'AndroidManifest.xml'), gradle = await read(app,'build.gradle');
  assert.match(manifest,/android:allowBackup="false"/);
  assert.match(manifest,/android:usesCleartextTraffic="false"/);
  assert.match(manifest,/android.permission.RECORD_AUDIO/);
  assert.match(manifest,/android:name="\.FocusWidgetProvider" android:exported="false"/);
  assert.match(await read(main,'java/com/bilvion/focus/MainActivity.java'),/registerPlugin\(FocusToolsPlugin.class\)/);
  assert.match(await read(main,'java/com/bilvion/focus/MainActivity.java'),/setAppearanceLightStatusBars\(light\)/);
  assert.match(await read(main,'java/com/bilvion/focus/FocusToolsPlugin.java'),/setSystemBarTheme\(PluginCall call\)/);
  assert.match(await read(res,'xml/bilvion_focus_widget_info.xml'),/android:updatePeriodMillis="1800000"/);
  assert.match(await read(res,'layout/bilvion_focus_widget.xml'),/widget_progress/);
  assert.match(gradle,/targetSdkVersion rootProject.ext.targetSdkVersion/);
  assert.match(gradle,/versionCode 29/);
  assert.match(gradle,/versionName "17.0.0"/);
  assert.match(gradle,/applicationIdSuffix "\.preview"/);
  assert.match(await read(app,"src/debug/res/values/preview_strings.xml"),/Lernyva Preview/);
  assert.match(await read(res,'values/styles.xml'),/windowSplashScreenAnimatedIcon/);
  assert.equal(digest(await readFile(resolve(res,'drawable-nodpi/bilvion_logo.png'))),digest(await readFile(resolve(root,'icon-512.png'))));
  await configureAndroid(temp,resolve(root,'icon-512.png'));
  assert.equal(await read(main,'AndroidManifest.xml'),manifest);
  assert.equal(await read(app,'build.gradle'),gradle);
  await configureAndroid(temp);
  assert.equal(digest(await readFile(resolve(res,'drawable-nodpi/bilvion_logo.png'))),digest(brandIcon512));
});
