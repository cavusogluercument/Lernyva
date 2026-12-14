'use strict';
const BILVIONCore7=(()=>{
 const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const numeric=(n)=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
 function compileReport(state,from,to){
  const inRange=d=>typeof d==='string'&&d>=from&&d<=to;
  const sessions=(state.sessions||[]).filter(s=>inRange(s.day));
  const plans=(state.blocks||[]).filter(b=>inRange(b.date));
  const attempts=(state.attempts||[]).filter(a=>Number.isFinite(new Date(a.created).getTime())&&inRange(dateKey(new Date(a.created))));
  const reviews=(state.reviews||[]).filter(r=>inRange(r.day));
  const lessons=(state.lessons||[]).filter(r=>Number.isFinite(new Date(r.created).getTime())&&inRange(dateKey(new Date(r.created))));
  let daily=new Map(),topics=new Map();const ensure=d=>{if(!daily.has(d))daily.set(d,{day:d,focus:0,sessions:0,planned:0,completed:0,questions:0,correct:0,reviews:0,lessons:0});return daily.get(d)};
  sessions.forEach(s=>{let row=ensure(s.day);row.focus+=numeric(s.minutes);row.sessions++});
  plans.forEach(b=>{let row=ensure(b.date);row.planned+=numeric(b.duration);if(b.done)row.completed+=numeric(b.duration)});
  attempts.forEach(a=>{let row=ensure(dateKey(new Date(a.created)));for(let q of a.results||[]){row.questions++;if(q.result==='correct')row.correct++;let t=topics.get(q.topic||'Genel')||{topic:q.topic||'Genel',total:0,correct:0,wrong:0,blank:0};t.total++;if(['correct','wrong','blank'].includes(q.result))t[q.result]++;topics.set(t.topic,t)}});
  reviews.forEach(r=>ensure(r.day).reviews++);
  lessons.forEach(r=>ensure(dateKey(new Date(r.created))).lessons++);
  let rows=[...daily.values()].sort((a,b)=>a.day.localeCompare(b.day)),sum=k=>rows.reduce((a,r)=>a+r[k],0),questionCount=sum('questions'),correct=sum('correct');
  return {from,to,focus:sum('focus'),sessions:sum('sessions'),activeDays:rows.filter(r=>r.focus>0).length,planned:sum('planned'),completed:sum('completed'),questions:questionCount,correct,accuracy:questionCount?Math.round(correct/questionCount*100):null,reviews:sum('reviews'),lessons:sum('lessons'),exams:attempts.length,days:rows,topics:[...topics.values()].map(t=>({...t,accuracy:Math.round(100*t.correct/t.total)})).sort((a,b)=>a.accuracy-b.accuracy)};
 }
 function alerts(state,today,nowMinutes){
  let out=[],push=(id,type,title,detail,view)=>out.push({id,type,title,detail,view});
  let due=(state.cards||[]).filter(c=>!c.due||c.due<=today).length;if(due)push('review:'+today,'review','Akıllı tekrar zamanı',due+' kart bugün tekrar bekliyor.','review');
  let dueBlocks=(state.blocks||[]).filter(b=>b.date===today&&!b.done);
  let next=dueBlocks.filter(b=>typeof b.time==='string').sort((a,b)=>a.time.localeCompare(b.time))[0];
  if(next)push('block:'+next.id,'plan','Çalışma bloğun hazır',next.time+' · '+next.title,'planner');
  for(let [exam,date] of Object.entries(state.examDates||{})){if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today)continue;let diff=Math.round((Date.parse(date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000);if(diff<=14)push('exam:'+exam+':'+date,'exam','Sınav yaklaşıyor',exam+' · '+diff+' gün kaldı.','exams')}
  let missed=(state.mistakes||[]).filter(m=>!m.resolved).length;if(missed)push('wrong:'+today,'review','Yanlış defteri',missed+' soru tekrar bekliyor.','mistakes');
  let minutes=(state.sessions||[]).filter(s=>s.day===today).reduce((a,b)=>a+numeric(b.minutes),0);if(numeric(state.goal)>0&&minutes>=numeric(state.goal))push('goal:'+today,'success','Günlük hedef tamamlandı',minutes+' dakika odaklandın.','stats');
  return out;
 }
 function csvCell(value){let s=String(value??'');if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 function csv(rows){return rows.map(r=>r.map(csvCell).join(';')).join('\r\n')}
 function cleanPrefs(value,allowed){const out=[];for(let v of Array.isArray(value)?value:[])if(allowed.includes(v)&&!out.includes(v))out.push(v);for(let v of allowed)if(!out.includes(v))out.push(v);return out}
 return {dateKey,compileReport,alerts,csvCell,csv,cleanPrefs};
})();
