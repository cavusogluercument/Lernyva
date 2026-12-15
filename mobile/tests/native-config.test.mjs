import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read = path => readFile(new URL(path,import.meta.url),'utf8');
test('native preview pins Capacitor versions and never configures a remote server', async () => {
  const p = JSON.parse(await read('../package.json'));
  const lock = JSON.parse(await read('../package-lock.json'));
  const c = JSON.parse(await read('../capacitor.config.json'));
  for (const name of ['@capacitor/core','@capacitor/android','@capacitor/cli']) {
    assert.equal(p.dependencies[name] ?? p.devDependencies[name],'8.7.1');
    assert.equal(lock.packages['node_modules/'+name].version,'8.7.1');
  }
  assert.equal(c.webDir,'dist');
  assert.equal(c.server.url,undefined);
  assert.equal(c.server.androidScheme,'https');
  assert.deepEqual(c.server.allowNavigation,[]);
  assert.equal(c.android.allowMixedContent,false);
  assert.equal(c.plugins.CapacitorHttp.enabled,false);
});
test('Android manifest explicitly removes Internet permission and disables automatic backup', async () => {
  const manifest = await read('../android/app/src/main/AndroidManifest.xml');
  assert.match(manifest,/android:allowBackup="false"/);
  assert.match(manifest,/android:usesCleartextTraffic="false"/);
  assert.match(manifest,/android:name="android.permission.INTERNET" tools:node="remove"/);
  const gradle = await read('../android/app/build.gradle');
  assert.match(gradle,/applicationIdSuffix "\.preview"/);
  assert.match(gradle,/Missing offline web bundle/);
});
