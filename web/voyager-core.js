'use strict';
const BILVIONVoyager=(()=>{
 const limits=Object.freeze({projects:30,topics:500,perProject:200,planLinks:5000,sessionLinks:5000,preview:600});
 const statuses=['new','working','review','done','archived'], priorities=['high','normal','low'];
 const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',id=x=>str(x,256);
 const int=(x,min,max)=>Number.isInteger(Number(x))&&Number(x)>=min&&Number(x)<=max?Number(x):null;
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
 const days=(a,b)=>validDate(a)&&validDate(b)?Math.round((Date.parse(b)-Date.parse(a))/86400000):NaN;
 const nextDay=(s,n)=>new Date(Date.parse(s)+n*86400000).toISOString().slice(0,10);
 const weekday=s=>new Date(s+'T12:00:00Z').getUTCDay();
 const time=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null;
 const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 const key=s=>String(s||'').trim().normalize('NFKC').toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
 function records(value,max,parse){let out=[],seen=new Set();for(let r of Array.isArray(value)?value:[]){if(out.length>=max)break;if(!r||typeof r!=='object')continue;const v=parse(r);if(v&&v.id&&!seen.has(v.id)){seen.add(v.id);out.push(v)}}return out}
 function link(r){const a={id:id(r.id),projectId:id(r.projectId),topicId:id(r.topicId)};return a.id&&a.projectId&&a.topicId?a:null}
 function sanitize(raw){const v=raw&&typeof raw==='object'?raw:{};
  const projects=records(v.projects,limits.projects,r=>{let title=str(r.title,100);return title&&validDate(r.deadline)?{id:id(r.id),title,deadline:r.deadline,archived:r.archived===true}:null});
  const topics=records(v.topics,limits.topics,r=>{let title=str(r.title,150),projectId=id(r.projectId),estimate=int(r.estimate,5,1440);return title&&projectId&&estimate!==null?{id:id(r.id),projectId,title,estimate,priority:priorities.includes(r.priority)?r.priority:'normal',status:statuses.includes(r.status)?r.status:'new',resources:[...new Set((Array.isArray(r.resources)?r.resources:[]).map(id).filter(Boolean))].slice(0,20),note:str(r.note,1000)}:null});
  const planLinks=records(v.planLinks,limits.planLinks,link),sessionLinks=records(v.sessionLinks,limits.sessionLinks,r=>{let l=link(r),minutes=int(r.minutes,1,180);return l&&minutes!==null&&validDate(r.day)?{...l,minutes,day:r.day,blockId:id(r.blockId)}:null});
  let a=v.activeLink,activeLink=a&&int(a.phase,1,Number.MAX_SAFE_INTEGER)&&id(a.projectId)&&id(a.topicId)&&id(a.taskId)?{phase:Number(a.phase),projectId:id(a.projectId),topicId:id(a.topicId),taskId:id(a.taskId),blockId:id(a.blockId)}:null;
  return {projects,topics,planLinks,sessionLinks,activeLink};
 }
 function bulk(input,existing=[],capacity=limits.perProject){let seen=new Set(existing.map(t=>key(t.title))),rows=[],errors=[];let lines=String(input||'').slice(0,60000).split(/\r?\n/);for(let i=0;i<lines.length;i++){if(!lines[i].trim())continue;let parts=lines[i].split('|').map(x=>x.trim()),[title,mins='60',p='normal']=parts,estimate=int(mins,5,1440),priority=({'yüksek':'high','yuksek':'high','normal':'normal','düşük':'low','dusuk':'low'})[key(p)]||key(p);if(parts.length>3||!title||title.length>150||estimate===null||!priorities.includes(priority)){errors.push({line:i+1,reason:'Başlık, 5–1440 dk ve high/normal/low bekleniyor.'});continue}if(seen.has(key(title))){errors.push({line:i+1,reason:'Yinelenen konu: '+title});continue}if(rows.length>=capacity){errors.push({line:i+1,reason:'Konu kapasitesi dolu.'});continue}seen.add(key(title));rows.push({title,estimate,priority,status:'new',note:'',resources:[]})}return{rows,errors}}
 const sum=(arr,fn)=>arr.reduce((s,x)=>s+fn(x),0);
 function progress(state,projectId,blocks=[],today='',deadline='',currentMinute=0){const topics=state.topics.filter(t=>t.projectId===projectId&&t.status!=='archived'),actual=new Map(),reserved=new Map(),byBlock=new Map(blocks.map(b=>[b.id,b]));for(const s of state.sessionLinks)if(s.projectId===projectId)actual.set(s.topicId,(actual.get(s.topicId)||0)+s.minutes);
  for(const l of state.planLinks){let b=byBlock.get(l.id);if(l.projectId===projectId&&b&&!b.done&&validDate(b.date)&&b.date>=today&&(b.date!==today||time(b.time)!==null&&time(b.time)>=currentMinute)&&(!deadline||b.date<=deadline)&&int(b.duration,1,180)!==null)reserved.set(l.topicId,(reserved.get(l.topicId)||0)+Number(b.duration))}
  const rows=topics.map(t=>{let minutes=actual.get(t.id)||0,remaining=t.status==='done'?0:Math.max(0,t.estimate-minutes),planned=reserved.get(t.id)||0;return{...t,minutes,remaining,planned,need:Math.max(0,remaining-planned)}});
  return {rows,count:rows.length,done:rows.filter(t=>t.status==='done').length,minutes:sum(rows,t=>t.minutes),remaining:sum(rows,t=>t.remaining),reserved:sum(rows,t=>Math.min(t.remaining,t.planned)),need:sum(rows,t=>t.need)};
 }
 // Work only within the selected local dates, avoid all existing blocks, and never overbook.
 function plan(state,projectId,blocks,opts){let p=state.projects.find(x=>x.id===projectId&&!x.archived);if(!p)throw Error('Etkin hedef seç.');
  const {start,today,currentMinute,weekdays}=opts,from=time(opts.time),window=int(opts.window,5,720),length=int(opts.length,5,90),gap=int(opts.gap,0,30);
  if(!validDate(start)||!validDate(today)||start<today||start>p.deadline||days(start,p.deadline)>89||from===null||window===null||from+window>1440||length===null||gap===null||!Array.isArray(weekdays)||!weekdays.some(x=>Number.isInteger(x)&&x>=0&&x<=6))throw Error('Başlangıç, en fazla 90 günlük tarih aralığı, günler ve aynı güne sığan çalışma aralığını kontrol et.');
  let stats=progress(state,projectId,blocks,today,p.deadline,currentMinute),queue=stats.rows.filter(t=>t.need>=5).sort((a,b)=>priorities.indexOf(a.priority)-priorities.indexOf(b.priority)||Number(b.status==='review')-Number(a.status==='review')||Number(b.status==='working')-Number(a.status==='working')),rows=[],index=0;
  const busy=new Map();for(const b of blocks){let t=time(b.time),duration=int(b.duration,1,180);if(validDate(b.date)&&t!==null&&duration!==null){if(!busy.has(b.date))busy.set(b.date,[]);busy.get(b.date).push([t,Math.min(1440,t+duration)]);if(t+duration>1440){let following=nextDay(b.date,1);if(!busy.has(following))busy.set(following,[]);busy.get(following).push([0,t+duration-1440])}}}
  const cap=Math.max(0,Math.min(limits.preview,limits.planLinks-state.planLinks.length,20000-blocks.length));
  for(let d=start;d<=p.deadline&&index<queue.length&&rows.length<cap;d=nextDay(d,1)){if(!weekdays.includes(weekday(d)))continue;let cursor=Math.max(from,d===today?Math.max(0,Math.ceil((Number(currentMinute)||0)/5)*5):0),end=from+window;
   const occupied=busy.get(d)||[];
   while(cursor<end&&index<queue.length&&rows.length<cap){const overlapping=occupied.filter(([a,b])=>a<=cursor&&cursor<b);if(overlapping.length){cursor=Math.max(...overlapping.map(x=>x[1]));continue}let stop=Math.min(end,...occupied.filter(([a])=>a>cursor).map(x=>x[0])),t=queue[index],duration=Math.min(length,t.need,stop-cursor);if(duration<5){cursor=stop;continue}
    rows.push({projectId,topicId:t.id,title:t.title.slice(0,120),subject:p.title.slice(0,50),date:d,time:clock(cursor),duration});t.need-=duration;if(t.need<5)index++;cursor+=duration+gap;
   }
  }
  const scheduled=sum(rows,r=>r.duration);return{rows,need:stats.need,scheduled,unscheduled:stats.need-scheduled,reserved:stats.reserved,days:new Set(rows.map(r=>r.date)).size,cap};
 }
 return Object.freeze({limits,statuses,priorities,sanitize,bulk,progress,plan,validDate,days,nextDay,time,clock,key});
})();
