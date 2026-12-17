import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../native/android-dashboard-core.js';
import '../native/android-tools-core.js';
const {widgetSnapshot,publisher,zoomStep}=BilvionToolsCore;
const today=new Date(2026,11,16,15,30);
test('widget exports only current day aggregate and opt-out clears all metrics',()=>{
  const sessions=[{id:'1',day:'2026-12-16',minutes:25,task:'Private task',notes:'Private notes'},
    {id:'1',day:'2026-12-16',minutes:25},{id:'2',day:'2026-12-15',minutes:50},
    {id:'3',day:'2026-12-17',minutes:50},{id:'4',day:'2026-12-16',minutes:-10}];
  assert.deepEqual(widgetSnapshot(true,sessions,120,today),{enabled:true,day:'2026-12-16',minutes:25,goal:120,sessions:1});
  assert.deepEqual(widgetSnapshot(false,sessions,120,today),{enabled:false});
  assert.equal(widgetSnapshot(true,sessions,120,new Date(2026,11,17)).minutes,50);
});
test('widget publisher serializes in-flight updates, coalesces latest, and strips disabled metrics',async()=>{
  const calls=[];let release;
  const channel=publisher(async snapshot=>{calls.push(snapshot);if(calls.length===1)await new Promise(r=>release=r);});
  const state={enabled:true,day:'2026-12-16',minutes:25,goal:120,sessions:1,task:'private'};
  const first=channel.publish(state);await Promise.resolve();
  channel.publish({...state,minutes:30});const last=channel.publish({...state,enabled:false});
  release();await Promise.all([first,last]);
  assert.deepEqual(calls,[{enabled:true,day:'2026-12-16',minutes:25,goal:120,sessions:1},{enabled:false}]);
  await channel.publish({enabled:false});assert.equal(calls.length,2);
});
test('widget publisher retries failed native call and handles a queued publication from status callback',async()=>{
  let count=0;const status=[];let channel;
  channel=publisher(async()=>{if(++count===1)throw Error('offline');},ok=>{status.push(ok);if(status.length===2)queueMicrotask(()=>channel.publish({enabled:true,day:'2026-12-16',minutes:5,goal:120,sessions:1}));});
  await channel.publish({enabled:false});await channel.publish({enabled:false});
  assert.equal(count,3);assert.deepEqual(status,[false,true,true]);
});
test('reader zoom uses real available zoom steps and clamps to limits',()=>{
  const options=['100','125','150','200'];
  assert.equal(zoomStep(options,'100',-1),100);
  assert.equal(zoomStep(options,'100',1),125);
  assert.equal(zoomStep(options,'125',1),150);
  assert.equal(zoomStep(options,'200',1),200);
  assert.equal(zoomStep(options,'200',-1),150);
  assert.equal(zoomStep(options,'200',0),100);
  assert.equal(zoomStep([],100,1),null);
});
