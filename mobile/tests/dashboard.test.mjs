import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../native/android-dashboard-core.js';
const core=globalThis.BilvionDashboardCore;
const now=new Date(2026,11,16,15,30);
const session=(id,day,minutes,task='Konu')=>({id,day,minutes,task});

test('personalized shortcuts repair malformed preferences and maintain four unique allowed tools',()=>{
  assert.deepEqual(core.prefs(null),{shortcuts:['tasks','atlas','simulator','notebook'],period:7});
  const p=core.prefs({shortcuts:['cards','cards','bad','planner'],period:30});
  assert.deepEqual(p,{shortcuts:['cards','planner','tasks','atlas'],period:30});
  const moved=core.selectShortcut(p,0,'planner');assert.deepEqual(moved.shortcuts,['planner','cards','tasks','atlas']);
  assert.deepEqual(core.selectShortcut(moved,2,'bad'),moved);
  assert.equal(core.selectShortcut(moved,0,'notebook').shortcuts[0],'notebook');
  assert.deepEqual(core.prefs({shortcuts:['documentStudio','notes','vivaVoice','insights'],period:30}),{shortcuts:['atlas','notebook','vivaVoice','stats'],period:30});
  assert.deepEqual(core.prefs({shortcuts:['notes','notebook','atlas','documentStudio']}),{shortcuts:['notebook','atlas','tasks','simulator'],period:7});
});
test('actual sessions aggregate into 7-day and previous periods with duplicate/invalid/future records rejected',()=>{
  const records=[
    session('a','2026-12-16',25,'Pediatri'),session('b','2026-12-16',50,'Pediatri'),
    session('b','2026-12-16',50,'Pediatri'),session('c','2026-12-15',30,'NLP'),
    session('d','2026-12-10',20,'NLP'),session('e','2026-12-09',40),
    session('f','2026-12-03',20),session('g','2026-12-02',99),
    session('future','2026-12-17',150),session('invalid','2026-02-30',100),
    session('negative','2026-12-16',-5),session('nan','2026-12-16',NaN),null
  ];
  const s=core.summarize(records,120,7,now);
  assert.equal(s.days.length,7);assert.equal(s.days[0].date,'2026-12-10');
  assert.equal(s.total,125);assert.equal(s.count,4);assert.equal(s.todayMinutes,75);
  assert.equal(s.activeDays,3);assert.equal(s.streak,2);assert.equal(s.goalPercent,63);
  assert.equal(s.previous,60);assert.equal(s.priorCount,2);
  assert.deepEqual(s.topTask,{name:'Pediatri',minutes:75});
  const month=core.summarize(records,120,30,now);
  assert.equal(month.days.length,30);assert.equal(month.total,284);
});
test('empty analysis and current streak across month and year boundaries',()=>{
  let s=core.summarize([],0,30,now);
  assert.equal(s.total,0);assert.equal(s.count,0);assert.equal(s.goal,120);assert.equal(s.activeDays,0);assert.equal(s.topTask,null);
  const date=new Date(2027,0,2,2);
  s=core.summarize([session('a','2027-01-01',30),session('b','2026-12-31',30),session('c','2026-12-30',30)],20,7,date);
  assert.equal(s.streak,3);assert.equal(s.todayMinutes,0);assert.equal(s.days.at(-1).date,'2027-01-02');assert.equal(s.days[0].date,'2026-12-27');
  assert.equal(core.summarize([session('a','2026-12-16',180)],120,7,now).goalPercent,100);
});
test('today plan selects ongoing or upcoming incomplete block, preserves missed blocks, handles empty and invalid',()=>{
  const block=(title,time,duration,done=false,date='2026-12-16')=>({title,time,duration,done,date});
  const list=[block('Erken','09:00',30),block('Biten','10:00',60,true),block('Şimdi','15:00',60),block('Sonra','17:00',30),block('Hatalı','26:00',30),block('Yarın','08:00',50,false,'2026-12-17')];
  const plan=core.todayPlan(list,now);
  assert.equal(plan.count,4);assert.equal(plan.done,1);assert.equal(plan.planned,180);assert.equal(plan.completed,60);assert.equal(plan.next.title,'Şimdi');
  assert.equal(core.todayPlan(list,new Date(2026,11,16,21,0)).next.title,'Erken');
  assert.equal(core.todayPlan(list.map(b=>({...b,done:true})),now).next,null);
  assert.equal(core.todayPlan(null,now).count,0);
});

test('daily recommendation prioritizes active session, scheduled block, high priority task, then due cards',()=>{
  const tasks=[{id:'n',title:'Normal',priority:'Normal'},{id:'h',title:'High',priority:'Yüksek'},{id:'d',title:'Done',priority:'Yüksek',done:true}];
  const blocks=[{id:'b',title:'Plan',date:'2026-12-16',time:'15:00',duration:45}];
  const cards=[{id:'c',question:'Q',due:'2026-12-16'},{id:'future',question:'Q2',due:'2026-12-17'}];
  const original=JSON.stringify({tasks,blocks,cards});
  assert.equal(core.nextAction({tasks,blocks,cards,active:true,selected:'n'},now).kind,'resume');
  const b=core.nextAction({tasks,blocks,cards},now);assert.equal(b.kind,'block');assert.equal(b.id,'b');assert.equal(b.pending,2);assert.equal(b.due,1);
  assert.equal(core.nextAction({tasks,cards},now).id,'h');
  assert.equal(core.nextAction({cards},now).kind,'review');
  assert.equal(core.nextAction({},now).kind,'empty');
  assert.equal(JSON.stringify({tasks,blocks,cards}),original);
});
