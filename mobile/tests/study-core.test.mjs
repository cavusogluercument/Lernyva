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
