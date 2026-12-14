import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const V=vm.runInNewContext(fs.readFileSync('web/voyager-core.js','utf8')+'\nBILVIONVoyager');
assert.equal(V.validDate('2026-02-30'),false);assert.equal(V.validDate('2028-02-29'),true);
const bulk=V.bulk('Konu 1 | 45 | high\nKonu 2\nKonu 1 | 30 | low\nHatalı | 0 | low\nKonu 3 | 90 | düşük',[],2);
assert.equal(bulk.rows.length,2);assert.equal(bulk.errors.length,3);assert.equal(bulk.rows[1].estimate,60);
const rows=V.bulk(Array.from({length:130},(_,i)=>'Slayt '+(i+1)+' | 45 | normal').join('\n'),[],200);assert.equal(rows.rows.length,130);
const state=V.sanitize({projects:[{id:'p',title:'Sınav',deadline:'2026-12-18'}],topics:[{id:'a',projectId:'p',title:'A',estimate:120,priority:'high'},{id:'b',projectId:'p',title:'B',estimate:60,status:'review'},{id:'c',projectId:'p',title:'C',estimate:50,status:'done'}],planLinks:[{id:'old',projectId:'p',topicId:'a'},{id:'past',projectId:'p',topicId:'a'}],sessionLinks:[{id:'s',projectId:'p',topicId:'a',minutes:25,day:'2026-12-13'}]});
const blocks=[{id:'old',date:'2026-12-15',time:'18:15',duration:25,done:false},{id:'past',date:'2026-12-14',time:'08:00',duration:25},{id:'other',date:'2026-12-14',time:'18:20',duration:20}];
const opt={start:'2026-12-14',today:'2026-12-14',currentMinute:18*60+8,time:'18:00',window:60,length:25,gap:5,weekdays:[1,2,3,4,5]};
const result=V.plan(state,'p',blocks,opt);
assert.equal(result.reserved,25);assert.equal(result.need,130);assert.equal(result.scheduled+result.unscheduled,130);assert.ok(result.rows.length);assert.equal(result.rows[0].topicId,'a');
function overlap(a,b){return a.date===b.date&&V.time(a.time)<V.time(b.time)+b.duration&&V.time(b.time)<V.time(a.time)+a.duration}
for(let i=0;i<result.rows.length;i++){let a=result.rows[i];assert.ok(V.time(a.time)>=1080);assert.ok(V.time(a.time)+a.duration<=1140);assert.ok(a.date!=='2026-12-14'||V.time(a.time)>=1090);assert.ok(blocks.every(b=>!overlap(a,b)));assert.ok(result.rows.slice(0,i).every(b=>!overlap(a,b)))}
assert.throws(()=>V.plan(state,'p',blocks,{...opt,start:'2026-12-19'}));assert.throws(()=>V.plan(state,'p',blocks,{...opt,time:'23:55'}));assert.throws(()=>V.plan(state,'p',blocks,{...opt,weekdays:[]}));
for(let n=0;n<80;n++){let busy=Array.from({length:n%13},(_,i)=>({id:'b'+i,date:V.nextDay(opt.today,i%5),time:V.clock(1080+(n*13+i*17)%55),duration:5+i%45}));let r=V.plan(state,'p',busy,{...opt,currentMinute:0,window:90,length:5+n%40,gap:n%7});assert.equal(r.need,r.scheduled+r.unscheduled);for(let i=0;i<r.rows.length;i++){let a=r.rows[i];assert.ok(busy.every(b=>!overlap(a,b)));assert.ok(r.rows.slice(0,i).every(b=>!overlap(a,b)));assert.ok(V.time(a.time)+a.duration<=1170)}}
const midnight=V.plan(state,'p',[{id:'mid',date:'2026-12-14',time:'23:55',duration:35}],{...opt,start:'2026-12-15',time:'00:00',currentMinute:0,window:90});assert.ok(midnight.rows.filter(r=>r.date==='2026-12-15').every(r=>V.time(r.time)>=30));
assert.ok(result.rows.every(r=>r.duration>=5));
const heavy=V.sanitize({projects:[{id:'p',title:'Big',deadline:'2027-02-01'}],topics:Array.from({length:200},(_,i)=>({id:'t'+i,projectId:'p',title:'Topic '+i,estimate:1440}))});
const capped=V.plan(heavy,'p',[],{...opt,currentMinute:0,time:'08:00',window:720,length:5,gap:0,weekdays:[0,1,2,3,4,5,6]});assert.equal(capped.rows.length,600);assert.ok(capped.unscheduled>0);
assert.equal(V.sanitize({sessionLinks:[{id:'x',topicId:'a',projectId:'p',minutes:400,day:'2026-12-12'}]}).sessionLinks.length,0);
console.log('PASS Voyager 130-topic import, dates, explicit statuses, past/future reservation, conflict-free schedule (80 cases), shortfall and limits');
