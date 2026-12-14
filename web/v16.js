'use strict';
let v16;try{v16=JSON.parse(localStorage.getItem('bilvion-momentum-v16')||'{}')||{}}catch{v16={}}
if(typeof v16!=='object'||Array.isArray(v16))v16={};
v16.journal=BILVIONMomentum.sanitizeJournal(v16.journal);v16.seat=['window','center','corner'].includes(v16.seat)?v16.seat:'center';
function save16(){try{localStorage.setItem('bilvion-momentum-v16',JSON.stringify(v16))}catch{toast('Yerel kayıt saklanamadı. Yedek al.')}}
const seatLabels16={window:'Pencere kenarı',center:'Orta salon',corner:'Sessiz köşe'};
function renderSeat16(){const label=seatLabels16[v16.seat];$('immersiveStage10').dataset.seat16=v16.seat;$('seatBadge16').textContent=label+' · Masam';$('seatStatus16').textContent=label+' seçili. Bu kişisel bir masa görünümüdür.';qa('[data-seat16]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.seat16===v16.seat)))}
qa('[data-seat16]').forEach(b=>b.onclick=()=>{v16.seat=b.dataset.seat16;save16();renderSeat16()});renderSeat16();
let selectedDay16=day(),heatRows16=[],journalIds16=null,routePreview16=null;
function renderHeat16(){
 const n=Number($('momentumRange16').value)||30,keys=Array.from({length:n},(_,i)=>day(addDays(new Date(),i-n+1)));
 heatRows16=BILVIONMomentum.dailyStats(keys,data.sessions);if(!keys.includes(selectedDay16))selectedDay16=keys.at(-1);
 const total=heatRows16.reduce((a,r)=>a+r.minutes,0),active=heatRows16.filter(r=>r.minutes>0).length,max=Math.max(0,...heatRows16.map(r=>r.minutes));
 $('momentumTotal16').textContent=total+' dk';$('momentumDays16').textContent=active+' / '+n;$('momentumBest16').textContent=max+' dk';$('momentumAvg16').textContent=(active?Math.round(total/active):0)+' dk';
 $('momentumHeat16').replaceChildren(...heatRows16.map(r=>{const ratio=r.minutes/Math.max(1,data.settings.goal),level=!r.minutes?0:ratio<.25?1:ratio<.5?2:ratio<1?3:4,b=el('button','heat-day16 level'+level+(r.day===selectedDay16?' selected':''));b.setAttribute('aria-pressed',String(r.day===selectedDay16));b.setAttribute('aria-label',fmtDay(parseDay(r.day))+': '+r.minutes+' dakika, '+r.count+' seans');b.append(el('small','',fmtDay(parseDay(r.day))),el('b','',r.minutes+' dk'));b.onclick=()=>{selectedDay16=r.day;renderHeat16()};return b}));
 const d=heatRows16.find(x=>x.day===selectedDay16);$('momentumDayDetail16').textContent=d?fmtDay(parseDay(d.day),{weekday:'long',day:'numeric',month:'long'})+' · '+d.minutes+' dk · '+d.count+' seans'+(d.topTask?' · En çok çalışılan: '+d.topTask:' · Tamamlanmış seans yok.'):'Gün seç.';
}
$('momentumRange16').onchange=renderHeat16;
function routeCandidates16(){
 const pending=data.tasks.filter(t=>!t.done).sort((a,b)=>Number(/yüksek|acil/i.test(b.priority))-Number(/yüksek|acil/i.test(a.priority)));
 const list=pending.map(t=>({title:t.title,subject:t.category||'Görev',duration:25})),cards=dueCards(),errors=mistakeRecords4().filter(q=>!q.resolved);
 if(cards.length)list.splice(Math.min(1,list.length),0,{title:'Zamanı gelen kartları tekrar et',subject:'Aktif tekrar',duration:Math.min(30,Math.max(10,cards.length*2))});
 if(errors.length)list.splice(Math.min(2,list.length),0,{title:'Yanlış soruları yeniden çöz',subject:'Sınav tekrarı',duration:25});
 list.push({title:v2.exam+' · Konu çalışması',subject:v2.exam,duration:25},{title:v2.exam+' · Soru çözümü',subject:v2.exam,duration:25},{title:'Günün kısa değerlendirmesi',subject:'Öğrenme',duration:10},{title:'Derin odak çalışması',subject:'Odak',duration:50});
 return list;
}
function proposeRoute16(){return BILVIONMomentum.route({start:$('momentumStart16').value,window:Number($('momentumWindow16').value),blocks:byDay(day()),items:routeCandidates16()})}
function renderRoute16(list){$('momentumRoute16').replaceChildren(...(list.length?list.map(r=>{let row=el('div','route-row16'),meta=el('div');meta.append(el('b','',r.title),el('small','',r.subject+' · '+r.duration+' dk'));row.append(el('span','route-time16',r.time),meta);return row}):[el('div','empty','Bu zaman aralığında yeni bir çakışmasız blok önerilemedi.')]));$('momentumAdd16').disabled=!list.length}
$('momentumRouteForm16').onsubmit=e=>{e.preventDefault();try{routePreview16={day:day(),rows:proposeRoute16()};renderRoute16(routePreview16.rows);$('momentumRouteStatus16').textContent=routePreview16.rows.reduce((n,r)=>n+r.duration,0)+' dk önerildi. Mevcut bloklar ve aradaki küçük molalar hesaba katıldı.'}catch(e){routePreview16=null;renderRoute16([]);$('momentumRouteStatus16').textContent=e.message}};
for(let id of ['momentumStart16','momentumWindow16'])$(id).oninput=()=>{routePreview16=null;$('momentumAdd16').disabled=true;$('momentumRouteStatus16').textContent='Zaman aralığı değişti; yeniden önizle.'};
$('momentumAdd16').onclick=()=>{if(!routePreview16)return;try{let fresh=proposeRoute16();if(routePreview16.day!==day()||JSON.stringify(fresh)!==JSON.stringify(routePreview16.rows)){routePreview16=null;renderRoute16(fresh);$('momentumAdd16').disabled=true;$('momentumRouteStatus16').textContent='Plan veya görevler değişti. Yeniden önizle.';return}if(!fresh.length||!commitPlan28(fresh.map(r=>({...r,date:day()}))))return;let count=fresh.length;routePreview16=null;renderRoute16([]);$('momentumRouteStatus16').textContent=count+' yeni blok eklendi; mevcut plan korundu.';dailyOverview();toast(count+' günlük blok eklendi.')}catch(e){$('momentumRouteStatus16').textContent=e.message}};
function selectJournal16(id){$('momentumSession16').value=id;const j=v16.journal.find(x=>x.id===id);$('momentumRating16').value=String(j?.rating||3);$('momentumReflection16').value=j?.note||'';$('momentumJournalStatus16').textContent=j?'Kayıtlı değerlendirme düzenlenebilir.':id?'Bu seans için yeni değerlendirme.':'Önce bir odak seansını tamamla.'}
function renderJournal16(){
 const sorted=data.sessions.slice().sort((a,b)=>String(b.date).localeCompare(String(a.date))),recentJ=v16.journal.slice().sort((a,b)=>b.updated-a.updated).slice(0,4).map(j=>j.id),sessions=sorted.filter((s,i)=>i<100||recentJ.includes(s.id)),ids=sessions.map(s=>s.id).join('|'),current=$('momentumSession16').value;
 if(ids!==journalIds16){journalIds16=ids;$('momentumSession16').replaceChildren(...(sessions.length?sessions.map(s=>new Option(fmtDay(parseDay(s.day))+' · '+s.minutes+' dk · '+s.task,s.id)):[new Option('Tamamlanmış seans yok','')]));selectJournal16(sessions.some(s=>s.id===current)?current:sessions[0]?.id||'')}
 const disabled=!sessions.length;for(let id of ['momentumSession16','momentumRating16','momentumReflection16','momentumSave16'])$(id).disabled=disabled;
 $('momentumJournalList16').replaceChildren(...v16.journal.slice().sort((a,b)=>b.updated-a.updated).filter(j=>data.sessions.some(s=>s.id===j.id)).slice(0,4).map(j=>{let s=data.sessions.find(s=>s.id===j.id),row=el('div','journal-row16'),info=el('div');info.append(el('b','',s.task||'Serbest çalışma'),el('small','',fmtDay(parseDay(s.day))+' · '+j.rating+'/5 · '+(j.note||'Not yok.').slice(0,100)));let b=el('button','btn','Aç');b.onclick=()=>{if(!sessions.some(x=>x.id===j.id))return toast('Bu kayıt daha eski. Yedek dosyan içinde korunuyor.');selectJournal16(j.id)};row.append(info,b);return row}));
}
$('momentumSession16').onchange=e=>selectJournal16(e.target.value);
$('momentumJournalForm16').onsubmit=e=>{e.preventDefault();let id=$('momentumSession16').value,rating=Number($('momentumRating16').value),note=$('momentumReflection16').value.trim().slice(0,1200);if(!data.sessions.some(s=>s.id===id)||!Number.isInteger(rating)||rating<1||rating>5)return toast('Bir seans ve odak puanı seç.');let old=v16.journal.find(x=>x.id===id),entry={id,rating,note,updated:Date.now()};if(old)Object.assign(old,entry);else{if(v16.journal.length>=2000)return toast('Günlük kayıt sınırına ulaşıldı. Yedek al.');v16.journal.push(entry)}save16();renderJournal16();$('momentumJournalStatus16').textContent='Seans değerlendirmen kaydedildi.';toast('Oturum günlüğüne kaydedildi.')};
function renderMomentum16(){renderHeat16();renderJournal16()}
$('openMomentum16').onclick=()=>navigate('momentum');
const now16=new Date(),start16=Math.min(1425,Math.ceil((now16.getHours()*60+now16.getMinutes())/5)*5);$('momentumStart16').value=String(Math.floor(start16/60)).padStart(2,'0')+':'+String(start16%60).padStart(2,'0');$('momentumWindow16').value=String(Math.min(90,1440-start16));
const priorMomentumRender16=render;render=function(){priorMomentumRender16();if($('momentum').classList.contains('active'))renderMomentum16()};
const priorSnapshot16=snapshot,priorValidate16=validateBackup,priorMerge16=mergeBackup;
snapshot=function(){const p=priorSnapshot16();p.momentum={journal:v16.journal,seat:v16.seat};return p};
validateBackup=function(p){const out=priorValidate16(p);out.momentum={journal:BILVIONMomentum.sanitizeJournal(p.momentum?.journal),seat:['window','center','corner'].includes(p.momentum?.seat)?p.momentum.seat:null};return out};
mergeBackup=function(p){priorMerge16(p);let existing=new Set(v16.journal.map(j=>j.id)),sessionIds=new Set(data.sessions.map(s=>s.id)),missing=(p.momentum?.journal||[]).filter(j=>sessionIds.has(j.id)&&!existing.has(j.id));mergeList(v16.journal,missing.slice(0,Math.max(0,2000-v16.journal.length)));save16();renderJournal16()};
renderMomentum16();
const launchView16=new URLSearchParams(location.search).get('view');if(['immersiveLibrary','immersiveExam','momentum','planner','home'].includes(launchView16))navigate(launchView16);
