import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../native/android-focus-core.js';

function fixture() {
  let enabled=false, display='granted', exact='denied', now=10000;
  let timer={saved:true,running:true,mode:'focus',end:20000}, pending=null, status, fails=false;
  const calls=[];
  const plugin={
    checkPermissions:async()=>({display}),
    checkExactNotificationSetting:async()=>({exact_alarm:exact}),
    createChannel:async channel=>calls.push(['channel',channel]),
    cancel:async args=>{calls.push(['cancel',args]);pending=null;},
    schedule:async args=>{
      calls.push(['schedule',args]);
      if(fails)throw Error('schedule failed');
      pending=args.notifications[0];return {notifications:[{id:pending.id}]};
    }
  };
  const coordinator=BilvionFocusCore.create({plugin,snapshot:()=>timer,enabled:()=>enabled,onStatus:s=>status=s,now:()=>now});
  return {coordinator,plugin,calls, get pending(){return pending},get status(){return status},
    optIn:v=>enabled=v, permission:v=>display=v,precision:v=>exact=v,
    timer:v=>timer={...timer,...v}, time:v=>now=v, fail:v=>fails=v};
}
test('opt-in only, exact permission fallback, private notification content and deduplication',async()=>{
  const f=fixture();
  await f.coordinator.sync(); assert.equal(f.pending,null);assert.equal(f.status.state,'disabled');
  f.optIn(true);await f.coordinator.sync();assert.equal(f.pending.id,BilvionFocusCore.id);
  assert.equal(f.pending.isExactNotification,false);assert.equal(+f.pending.schedule.at,20000);
  assert.equal(f.pending.schedule.allowWhileIdle,true);
  assert.deepEqual(Object.keys(f.pending.extra),['kind','deadline','mode']);
  assert.equal(f.status.scheduled,true);
  const n=f.calls.length;await f.coordinator.sync();assert.equal(f.calls.length,n);
  f.precision('granted');await f.coordinator.sync();assert.equal(f.pending.isExactNotification,true);
  assert.equal(f.calls.filter(x=>x[0]==='channel').length,1);
});
test('pause, reset, skip, disabled, denied and revoked permissions cancel the owned alarm',async()=>{
  const f=fixture();f.optIn(true);await f.coordinator.sync();
  f.timer({running:false,end:0});await f.coordinator.sync();assert.equal(f.pending,null);
  f.timer({running:true,end:25000,mode:'short'});await f.coordinator.sync();assert.match(f.pending.body,/Molan/);
  f.permission('denied');await f.coordinator.sync(true);assert.equal(f.pending,null);assert.equal(f.status.state,'permission');
  f.permission('granted');await f.coordinator.sync();assert.ok(f.pending);
  f.optIn(false);await f.coordinator.sync();assert.equal(f.pending,null);
  for(const [, a] of f.calls.filter(x=>x[0]==='cancel'))assert.deepEqual(a,{notifications:[{id:BilvionFocusCore.id}]});
});
test('expired or unsaved phases never schedule; failure can be retried',async()=>{
  const f=fixture();f.optIn(true);f.timer({saved:false});await f.coordinator.sync();assert.equal(f.status.state,'storage');assert.equal(f.pending,null);
  f.timer({saved:true});f.time(20000);await f.coordinator.sync(true);assert.equal(f.pending,null);
  f.time(10000);f.fail(true);await f.coordinator.sync();assert.equal(f.status.state,'error');assert.equal(f.pending,null);
  f.fail(false);await f.coordinator.sync();assert.equal(f.status.state,'ready');assert.ok(f.pending);
});
test('rapid pause during slow native scheduling cannot leave a pending alarm',async()=>{
  const f=fixture();f.optIn(true);
  let unblock,started;
  const entry=new Promise(r=>started=r),gate=new Promise(r=>unblock=r);
  const schedule=f.plugin.schedule;f.plugin.schedule=async a=>{started();await gate;return schedule(a)};
  const first=f.coordinator.sync();await entry;f.timer({running:false,end:0});const second=f.coordinator.sync();unblock();
  await Promise.all([first,second]);assert.equal(f.pending,null);assert.equal(f.status.scheduled,false);
});
test('cold reconcile refreshes pending alarm with only latest absolute deadline',async()=>{
  const f=fixture();f.optIn(true);await f.coordinator.sync();
  f.timer({end:30000});await f.coordinator.sync(true);
  assert.equal(+f.pending.schedule.at,30000);
});
