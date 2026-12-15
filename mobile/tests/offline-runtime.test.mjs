import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const code = await readFile(new URL('../scripts/offline-runtime.js', import.meta.url), 'utf8');
function fixture() {
  const calls = [];
  const world = vm.createContext({
    URL, Request, Response,
    location: new URL('https://localhost/index.html'),
    fetch: async (...args) => { calls.push(args); return new Response('local asset'); }
  });
  vm.runInContext(code, world);
  return { world, calls };
}
test('cloud APIs fail explicitly rather than simulated success', async () => {
  const {world, calls} = fixture();
  for (const endpoint of ['/api/auth/session', '/api', '/%61pi/study', '/_capacitor_http_interceptor_']) {
    const res = await world.fetch(endpoint);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).code, 'OFFLINE_ONLY');
  }
  assert.equal(calls.length, 0);
  assert.equal(world.BILVION_PLATFORM.cloudEnabled, false);
});
test('remote hosts and non-read requests never reach underlying fetch', async () => {
  const {world, calls} = fixture();
  for (const input of ['https://example.org/model.bin', new Request('https://localhost/note', {method:'POST'}), new URL('http://localhost/index.html')]) {
    assert.equal((await world.fetch(input)).status, 503);
  }
  assert.equal(calls.length, 0);
});
test('packaged scripts, data resources and local blobs remain readable', async () => {
  const {world, calls} = fixture();
  for (const input of ['/app.js', new Request('https://localhost/pdf.min.mjs'), 'blob:https://localhost/abc', 'data:text/plain,test']) {
    assert.equal(await (await world.fetch(input)).text(), 'local asset');
  }
  assert.equal(calls.length, 4);
});
