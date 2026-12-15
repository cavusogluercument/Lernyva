import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const script = await readFile(new URL('../../web/local-inference-engine.js',import.meta.url),'utf8');
function engine(transport) {
  const ctx = vm.createContext({});
  vm.runInContext(script,ctx);
  return ctx.BILVIONLocalInference.createEngine(transport);
}

test('unavailable or nonlocal runtime never generates', async () => {
  for (const capability of [{ready:false,local:true},{ready:true,local:false}]) {
    let calls = 0;
    const e = engine({ capabilities:async()=>capability, generate:async()=>{calls++;} });
    await assert.rejects(e.generate('test'),/not ready/);
    assert.equal(calls,0);
  }
});

test('forwards explicit model id and validates input before native call', async () => {
  let received;
  const e = engine({capabilities:async()=>({ready:true,local:true}),generate:async request=>{
    received=request;
    return {text:'Türkçe yanıt'};
  }});
  for(const modelId of ['../secret','a/b','']) await assert.rejects(e.generate('test',{modelId}),/Invalid model id/);
  await assert.rejects(e.generate('test',{maxTokens:1025}),/Invalid generation request/);
  assert.equal(received,undefined);
  const response = await e.generate('Türkçe soru',{modelId:'qwen3-1_7b',maxTokens:64});
  assert.equal(received.modelId,'qwen3-1_7b');
  assert.equal(received.maxTokens,64);
  assert.equal(response.text,'Türkçe yanıt');
  assert.equal(response.requiresReview,true);
});

test('generation is exclusive and unlocks after errors', async () => {
  let release;
  const pending = new Promise(resolve=>{release=resolve;});
  const e = engine({capabilities:async()=>({ready:true,local:true}),generate:async()=>{await pending;throw Error('native error');}});
  const first=e.generate('first');
  await assert.rejects(e.generate('second'),/already running/);
  release();
  await assert.rejects(first,/native error/);
  await assert.rejects(e.generate('third'),/native error/);
});

test('native configuration is opt-in, CPU-only and source-pinned', async () => {
  const gradle=await readFile(new URL('../android/app/build.gradle',import.meta.url),'utf8');
  const cmake=await readFile(new URL('../android/app/src/main/cpp/CMakeLists.txt',import.meta.url),'utf8');
  assert.match(gradle,/providers.gradleProperty\('bilvionLlamaDir'\)/);
  assert.match(gradle,/if \(localLlamaEnabled\)/);
  assert.match(gradle,/abiFilters 'arm64-v8a'/);
  assert.match(cmake,/9a576d6078994d9aa1af51e33daaa3bba677a5b2/);
  assert.match(cmake,/GGML_RPC/);
  assert.match(cmake,/GGML_CPU ON/);
  assert.doesNotMatch(cmake,/FetchContent_Declare|ExternalProject_Add/);
});
