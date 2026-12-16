'use strict';
(() => {
  const shortcuts = Object.freeze([
    ['tasks','✓','Görevler','Tasks','exam'],
    ['atlas','PDF','PDF okuyucu','PDF reader','pdf'],
    ['simulator','◎','Deneme çöz','Practice exam','exam'],
    ['notebook','≡','Notlarım','My notes','notes'],
    ['vivaVoice','◉','Sözlü prova','Oral practice','voice'],
    ['planner','▦','Çalışma planı','Study plan','notes'],
    ['library','▤','Kaynaklar','Resources','pdf'],
    ['synapse','↻','Aralıklı tekrar','Spaced review','voice'],
    ['cards','▱','Kartlar','Flashcards','notes'],
    ['stats','▥','Odak analizi','Focus analysis','voice'],
    ['booklet','▤','Kitapçık','Booklet','pdf']
  ].map(Object.freeze));
  const allowed = new Set(shortcuts.map(s=>s[0]));
  const defaults = shortcuts.slice(0,4).map(s=>s[0]);
  const migration=new Map([['documentStudio','atlas'],['notes','notebook'],['insights','stats']]);
  const dateKey = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  function dateFromKey(key) {
    if(typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key))return null;
    const [year,month,day]=key.split('-').map(Number);
    if(year<1900||year>9999)return null;
    const date=new Date(year,month-1,day,12);
    return dateKey(date)===key?date:null;
  }
  function offset(date,days) {
    const next=new Date(date);next.setHours(12,0,0,0);next.setDate(next.getDate()+days);return next;
  }
  function prefs(input) {
    const items=Array.isArray(input?.shortcuts)?input.shortcuts.map(id=>migration.get(id)||id):[];
    const unique=[...new Set([...items,...defaults].filter(id=>allowed.has(id)))].slice(0,4);
    return {shortcuts:unique,period:input?.period===30?30:7};
  }
  function selectShortcut(input,index,id) {
    const next=prefs(input);
    if(!Number.isInteger(index)||index<0||index>=4||!allowed.has(id))return next;
    const old=next.shortcuts[index],other=next.shortcuts.indexOf(id);
    if(other>=0)next.shortcuts[other]=old;
    next.shortcuts[index]=id;
    return next;
  }
  function validSessions(input) {
    const result=[],seen=new Set();
    for(const entry of Array.isArray(input)?input:[]) {
      if(!entry||typeof entry!=='object'||!dateFromKey(entry.day)||!Number.isFinite(entry.minutes)||entry.minutes<=0||entry.minutes>1440)continue;
      if(typeof entry.id==='string'&&entry.id) {
        if(seen.has(entry.id))continue;
        seen.add(entry.id);
      }
      result.push(entry);
    }
    return result;
  }
  function summarize(input,goal,period=7,now=new Date()) {
    const n=period===30?30:7, today=dateKey(now), byDay=new Map(), byTask=new Map();
    const first=dateKey(offset(now,1-n));
    let previous=0, total=0,count=0,priorCount=0;
    const priorStart=dateKey(offset(now,1-2*n));
    for(const session of validSessions(input)) {
      if(session.day>today)continue;
      const record=byDay.get(session.day)||{minutes:0,count:0};
      record.minutes+=session.minutes;record.count++;byDay.set(session.day,record);
      if(session.day>=first) {
        total+=session.minutes;count++;
        const task=typeof session.task==='string'?session.task.trim().slice(0,150):'';
        if(task)byTask.set(task,(byTask.get(task)||0)+session.minutes);
      } else if(session.day>=priorStart){previous+=session.minutes;priorCount++;}
    }
    const days=Array.from({length:n},(_,i)=>{
      const date=dateKey(offset(now,i-n+1));
      return {date,...(byDay.get(date)||{minutes:0,count:0})};
    });
    const todayMinutes=days.at(-1).minutes;
    const safeGoal=Number.isFinite(goal)&&goal>0&&goal<=1440?goal:120;
    let cursor=offset(now,byDay.has(today)?0:-1),streak=0;
    while(byDay.has(dateKey(cursor))&&streak<byDay.size){streak++;cursor=offset(cursor,-1);}
    const topTask=[...byTask].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0]||null;
    return {days,total,count,previous,priorCount,activeDays:days.filter(d=>d.count>0).length,
      todayMinutes,goal:safeGoal,goalPercent:Math.min(100,Math.round(todayMinutes/safeGoal*100)),
      streak,topTask:topTask?{name:topTask[0],minutes:topTask[1]}:null};
  }
  function todayPlan(input,now=new Date()) {
    const key=dateKey(now), minute=now.getHours()*60+now.getMinutes();
    const items=(Array.isArray(input)?input:[]).filter(b=>b&&b.date===key&&typeof b.title==='string'&&b.title.trim()&&
      typeof b.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)&&Number.isFinite(b.duration)&&b.duration>0&&b.duration<=1440)
      .map(b=>({...b,start:Number(b.time.slice(0,2))*60+Number(b.time.slice(3,5))})).sort((a,b)=>a.start-b.start);
    const pending=items.filter(b=>!b.done);
    const next=pending.find(b=>b.start+b.duration>minute)||pending[0]||null;
    return {count:items.length,done:items.length-pending.length,next,
      planned:items.reduce((sum,b)=>sum+b.duration,0),completed:items.filter(b=>b.done).reduce((sum,b)=>sum+b.duration,0)};
  }
  // A deterministic, explainable daily recommendation. Never mutates records.
  function nextAction({tasks=[],blocks=[],cards=[],active=false,selected='',focusMinutes=25}={},now=new Date()) {
    const pending=(Array.isArray(tasks)?tasks:[]).filter(t=>t&&typeof t.id==='string'&&typeof t.title==='string'&&t.title.trim()&&!t.done);
    const plan=todayPlan(blocks,now), today=dateKey(now), due=(Array.isArray(cards)?cards:[]).filter(c=>c&&typeof c.id==='string'&&typeof c.question==='string'&&(!c.due||dateFromKey(c.due)&&c.due<=today)).length;
    const high=t=>/^(yüksek|high)$/i.test(String(t.priority||'').trim());
    const task=pending.find(high)||pending[0]||null;
    let recommendation;
    if(active)recommendation={kind:'resume',title:pending.find(t=>t.id===selected)?.title||'',id:selected};
    else if(plan.next)recommendation={kind:'block',id:plan.next.id,title:plan.next.title,time:plan.next.time,duration:plan.next.duration};
    else if(task)recommendation={kind:'task',id:task.id,title:task.title,duration:Math.max(1,Math.min(180,Number(focusMinutes)||25)),priority:high(task)};
    else if(due)recommendation={kind:'review',due};
    else recommendation={kind:'empty'};
    return {...recommendation,pending:pending.length,planned:plan.count-plan.done,due};
  }
  globalThis.BilvionDashboardCore=Object.freeze({shortcuts,prefs,selectShortcut,dateKey,dateFromKey,summarize,todayPlan,nextAction});
})();
