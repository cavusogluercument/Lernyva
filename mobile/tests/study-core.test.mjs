import test from 'node:test';
import assert from 'node:assert/strict';
import '../native/android-study-core.js';
const c=globalThis.BilvionStudyCore;
const today='2026-12-17';
const goal={title:'Pediatri',date:'2027-01-20',budget:75,topics:['Yenidoğan','Solunum','Yenidoğan','Hematoloji','Endokrin']};
test('roadmap validates, deduplicates and allocates within time budget',()=>{
 assert.equal(c.normalize({...goal,budget:0},today),null);
 assert.equal(c.normalize({...goal,date:'2026-02-30'},today),null);
 const p=c.plan(goal,today,25);assert.equal(p.days,34);assert.equal(p.goal.topics.length,4);assert.equal(p.daily.length,3);assert.equal(p.reviewed,0);assert.ok(p.daily.reduce((a,t)=>a+t.minutes,0)<=75)
});
test('retrieval assessment schedules real reviews and prioritizes difficult due topics',()=>{
 const g=c.rate(goal,'Solunum','weak',today);assert.equal(g.topics[1].due,'2026-12-18');
 assert.equal(c.plan(g,today,25).daily.some(x=>x.name==='Solunum'),false);
 assert.equal(c.plan(g,'2026-12-18',25).daily[0].name,'Solunum');
 const r=c.rate(g,'Solunum','strong','2026-12-18');assert.equal(r.topics[1].due,'2026-12-25');assert.equal(r.topics[1].reviews,2);
});
test('revision retains matching topic progress and passed dates suppress recommendations',()=>{
 const g=c.rate(goal,'Yenidoğan','okay',today);
 const updated=c.revise({...goal,topics:['Yenidoğan','Yeni konu'],date:'2027-01-22'},g,today);
 assert.equal(updated.topics[0].score,'okay');assert.equal(updated.topics[1].score,'new');
 assert.equal(c.plan(updated,'2027-01-23',25).daily.length,0);
});
test('latest distinct question evidence counts blanks and avoids repeated-question inflation',()=>{
 const q=(id,result)=>({id,topic:'Solunum',result});
 const rows=[{created:1,results:[q('a','correct'),q('b','wrong'),q('c','blank'),q('d','correct'),q('e','correct')]},{created:2,results:[q('a','wrong'),q('b','correct'),q('b','correct')]}];
 const [e,empty]=c.evidence(rows,['Solunum','Yenidoğan']);
 assert.equal(e.total,5);assert.equal(e.correct,3);assert.equal(e.blank,1);assert.equal(e.accuracy,60);assert.equal(e.status,'needs-review');
 assert.equal(empty.accuracy,null);assert.equal(empty.status,'insufficient');
});
test('diagnostic prioritizes latest mistakes then unseen questions and preserves question data',()=>{
 const bank=['a','b','c','d'].map(id=>({id,topic:'Solunum',question:'Soru '+id,answer:'A',options:['A','B','C','D']}));
 const attempts=[{created:1,results:[{id:'a',topic:'Solunum',result:'correct'},{id:'c',topic:'Solunum',result:'wrong'}]}];
 assert.deepEqual(c.diagnostic(bank,attempts,'solunum',3).map(x=>x.id),['c','b','d']);
 assert.equal(c.diagnostic(bank,attempts,'Yenidoğan').length,0);
});

test('weekly report counts only the last seven days and latest distinct question results',()=>{
 const sessions=[
  {day:'2026-12-11',minutes:90},{day:'2026-12-14',minutes:25},{day:'2026-12-17',minutes:40},
  {day:'2026-12-18',minutes:60},{day:'2026-12-10',minutes:120},{day:'2026-12-17',minutes:-5}
 ];
 const attempts=[
  {created:Date.parse('2026-12-14T09:00:00Z')/1000,results:[
   {id:'q1',topic:'Solunum',result:'correct'},{id:'q2',topic:'Solunum',result:'wrong'},
   {id:'q3',topic:'Yenidoğan',result:'blank'},{id:'q4',topic:'Yenidoğan',result:'correct'},
   {id:'q5',topic:'Hematoloji',result:'correct'}
  ]},
  {created:Date.parse('2026-12-17T09:00:00Z')/1000,results:[{id:'q2',topic:'Solunum',result:'correct'},{id:'q5',topic:'Hematoloji',result:'wrong'}]}
 ];
 const r=c.weeklyReport(sessions,attempts,'2026-12-17');
 assert.equal(r.start,'2026-12-11');assert.equal(r.focusMinutes,155);assert.equal(r.focusSessions,3);
 assert.equal(r.activeDays,3);assert.equal(r.questions,5);assert.equal(r.correct,3);
 assert.equal(r.wrong,1);assert.equal(r.blank,1);assert.equal(r.accuracy,60);
 assert.equal(r.measuredTopics,3);assert.equal(r.sampleStatus,'measured');
});
test('weekly report labels small samples and ignores future or malformed records',()=>{
 const r=c.weeklyReport([{day:'2026-12-18',minutes:30},{day:'bad',minutes:20}],[
  {created:Date.parse('2026-12-18T09:00:00Z')/1000,results:[{id:'future',topic:'A',result:'correct'}]}
 ],'2026-12-17');
 assert.equal(r.focusMinutes,0);assert.equal(r.questions,0);assert.equal(r.accuracy,null);assert.equal(r.sampleStatus,'insufficient');
 assert.equal(c.weeklyReport([],[],'not-a-date'),null);
});

test('weekly report ranks topic evidence using the configured practice target',()=>{
 const attempts=[{created:Date.parse('2026-12-17T09:00:00Z')/1000,results:[
  ...Array.from({length:5},(_,i)=>({id:'s'+i,topic:'Solunum',result:i===0?'correct':'wrong'})),
  ...Array.from({length:5},(_,i)=>({id:'h'+i,topic:'Hematoloji',result:'correct'})),
  {id:'n1',topic:'Yenidoğan',result:'wrong'}
 ]}];
 const r=c.weeklyReport([],attempts,'2026-12-17',80);
 assert.equal(r.topicBreakdown[0].topic,'Solunum');
 assert.equal(r.topicBreakdown[0].status,'needs-review');
 assert.equal(r.topicBreakdown.find(x=>x.topic==='Hematoloji').status,'practiced');
 assert.equal(r.topicBreakdown.find(x=>x.topic==='Yenidoğan').status,'insufficient');
 const stricter=c.weeklyReport([],attempts,'2026-12-17',95);
 assert.equal(stricter.topicBreakdown.find(x=>x.topic==='Hematoloji').status,'practiced');
});

test('weekly topic report groups case-insensitively and preserves the first readable label',()=>{
 const attempts=[{created:Date.parse('2026-12-17T09:00:00Z')/1000,results:[
  ...Array.from({length:5},(_,i)=>({id:'label'+i,topic:i===0?'Solunum':'solunum',result:'correct'}))
 ]}];
 const r=c.weeklyReport([],attempts,'2026-12-17');
 assert.equal(r.topicBreakdown.length,1);
 assert.equal(r.topicBreakdown[0].topic,'Solunum');
 assert.equal(r.topicBreakdown[0].questions,5);
});

test('smart review plan prioritizes weak and below-target topics within the daily time budget',()=>{
 const raw={title:'Pediatri',date:'2027-01-20',budget:50,target:80,topics:[
  {name:'Yenidoğan',score:'okay',due:'2026-12-20'},
  {name:'Solunum',score:'weak',due:'2026-12-19'},
  {name:'Hematoloji',score:'strong',due:'2026-12-25'},
  {name:'Endokrin',score:'new',due:'2026-12-20'}
 ]};
 const attempts=[{created:Date.parse('2026-12-20T09:00:00Z')/1000,results:[
  ...Array.from({length:5},(_,i)=>({id:'h'+i,topic:'Yenidoğan',result:i===0?'correct':'wrong'}))
 ]}];
 const p=c.smartReviewPlan(raw,'2026-12-20',25,attempts);
 assert.equal(p.capacity,2);assert.equal(p.daily.length,2);
 assert.equal(p.daily[0].name,'Solunum');assert.equal(p.daily[0].reason,'self-rated-weak');
 assert.equal(p.daily[1].name,'Yenidoğan');assert.equal(p.daily[1].reason,'below-target');
 assert.equal(p.daily[1].accuracy,20);assert.equal(p.nextWeek[0].name,'Hematoloji');
});
test('smart review plan handles empty evidence, invalid goals and expired exams safely',()=>{
 const raw={title:'Pediatri',date:'2026-01-01',budget:30,target:80,topics:[{name:'Yenidoğan',score:'new',due:'2026-01-01'}]};
 const p=c.smartReviewPlan(raw,'2026-01-02',25,[]);
 assert.equal(p.days,-1);assert.equal(p.daily.length,0);assert.equal(p.nextWeek.length,0);
 assert.equal(c.smartReviewPlan(null,'2026-01-02'),null);
});

test('missed question queue uses latest result, prioritizes wrong answers and excludes malformed bank items',()=>{
 const bank=[
  {id:'q1',topic:'Solunum',question:'Q1?',options:['A','B'],answer:'A'},
  {id:'q2',topic:'Solunum',question:'Q2?',options:['A','B'],answer:'B'},
  {id:'q3',topic:'Yenidoğan',question:'Q3?',options:['A','B'],answer:'A'},
  {id:'bad',topic:'X',question:'Bad?',options:['A','A'],answer:'A'},
  {id:'q4',topic:'X',question:'Q4?',options:['A','B'],answer:'A'}
 ];
 const attempts=[
  {created:100,results:[{id:'q1',result:'wrong'},{id:'q2',result:'blank'},{id:'q3',result:'wrong'}]},
  {created:200,results:[{id:'q1',result:'correct'},{id:'q3',result:'wrong'}]}
 ];
 const queue=c.missedQuestionQueue(bank,attempts,10);
 assert.deepEqual(queue.map(q=>q.id),['q3','q2']);
 assert.equal(queue[0].reviewReason,'wrong');
 assert.equal(queue[1].reviewReason,'blank');
 assert.equal(c.missedQuestionQueue(bank,attempts,1).length,1);
});
test('missed question queue is empty for no history, latest corrected answers and invalid attempts',()=>{
 const bank=[{id:'q1',question:'Q?',options:['A','B'],answer:'A'}];
 assert.deepEqual(c.missedQuestionQueue(bank,[]),[]);
 assert.deepEqual(c.missedQuestionQueue(bank,[{created:100,results:[{id:'q1',result:'wrong'}]},{created:200,results:[{id:'q1',result:'correct'}]}]),[]);
 assert.deepEqual(c.missedQuestionQueue(bank,[{created:0,results:[{id:'q1',result:'wrong'}]}]),[]);
});

test('spaced recall advances only after due date and resets on wrong answers',()=>{
 const bank=[{id:'a',question:'Q?',options:['A','B'],answer:'A'}];
 const a=(day,result)=>({created:Date.parse(day+'T12:00:00Z'),results:[{id:'a',result}]});
 const history=[a('2026-12-10','correct'),a('2026-12-10','correct'),a('2026-12-11','correct')];
 assert.equal(c.spacedRecall(bank,history,'2026-12-11')[0].due,'2026-12-14');
 assert.equal(c.spacedRecall(bank,[...history,a('2026-12-12','wrong')],'2026-12-12')[0].due,'2026-12-13');
 assert.deepEqual(c.spacedRecall(bank,history,'2026-12-09'),[]);
});
