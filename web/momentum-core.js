'use strict';
const BILVIONMomentum=(()=>{
 const safe=(v,n=150)=>String(v??'').trim().slice(0,n);
 function timeToMin(value){if(!/^\d{2}:\d{2}$/.test(value))return null;const [h,m]=value.split(':').map(Number);return h<24&&m<60?h*60+m:null}
 function formatTime(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 function route({start,window,blocks=[],items=[]}){
  const first=timeToMin(start),span=Number(window);if(first===null||!Number.isInteger(span)||span<15||span>240||first+span>1440)throw Error('15–240 dakika seç; zaman aralığı aynı gün içinde kalmalı.');
  const end=first+span,occupied=blocks.map(b=>({start:timeToMin(b.time),duration:Number(b.duration)})).filter(b=>b.start!==null&&Number.isFinite(b.duration)&&b.duration>0).map(b=>[b.start,b.start+b.duration]).sort((a,b)=>a[0]-b[0]);
  let gaps=[],cursor=first;for(const [a,b] of occupied){if(b<=cursor||a>=end)continue;if(a>cursor)gaps.push([cursor,Math.min(a,end)]);cursor=Math.max(cursor,b);if(cursor>=end)break}if(cursor<end)gaps.push([cursor,end]);
  const seen=new Set(blocks.map(b=>safe(b.title).toLocaleLowerCase('tr-TR'))),pool=[];for(const item of items){let title=safe(item.title,120),k=title.toLocaleLowerCase('tr-TR');if(!title||seen.has(k))continue;seen.add(k);pool.push({title,subject:safe(item.subject,50),duration:Math.min(50,Math.max(5,Math.round(Number(item.duration)||25)))})}
  const result=[];let ix=0;for(const [a,b] of gaps){let now=a;while(ix<pool.length&&b-now>=5){const p=pool[ix++],duration=Math.min(p.duration,b-now);result.push({...p,time:formatTime(now),duration});now+=duration+5}}return result;
 }
 function dailyStats(days,sessions){
  const by=new Map(days.map(d=>[d,{day:d,minutes:0,count:0,taskMap:new Map()}]));
  for(const s of sessions){const row=by.get(s.day),m=Number(s.minutes);if(!row||!Number.isFinite(m)||m<=0)continue;row.minutes+=m;row.count++;let task=safe(s.task)||'Serbest çalışma';row.taskMap.set(task,(row.taskMap.get(task)||0)+m)}
  return [...by.values()].map(r=>({day:r.day,minutes:r.minutes,count:r.count,topTask:[...r.taskMap].sort((a,b)=>b[1]-a[1])[0]?.[0]||''}));
 }
 function sanitizeJournal(list){if(!Array.isArray(list))return [];const seen=new Set();return list.slice(0,2000).filter(x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=256&&Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5&&!seen.has(x.id)&&seen.add(x.id)).map(x=>({id:x.id,rating:x.rating,note:safe(x.note,1200),updated:Number.isFinite(x.updated)?x.updated:0}))}
 return Object.freeze({route,dailyStats,sanitizeJournal});
})();
