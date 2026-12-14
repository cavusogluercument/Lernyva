/* ULTRA PRO: deterministic, evidence-led planning. No network, model, or storage calls. */
(function(root){
'use strict';
const KINDS=['review','curriculum','reading','exam','oral','task','setup'];
const LABELS={review:'Aktif tekrar',curriculum:'Müfredat',reading:'Kaynak okuma',exam:'Sınav',oral:'Sözlü prova',task:'Görev',setup:'Hazırlık'};
const MODES={balanced:{},exam:{review:35,exam:45,oral:12},oral:{oral:90,review:25},curriculum:{curriculum:50,reading:35},focus:{task:45,curriculum:25,reading:15}};
const norm=x=>String(x??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
const clean=(x,n=150)=>String(x??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n);
const dateMinute=d=>{if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))return null;const t=Date.parse(d+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===d?t/60000:null};
const timeMinute=t=>{if(typeof t!=='string'||!/^\d{2}:\d{2}$/.test(t))return null;let[h,m]=t.split(':').map(Number);return h<24&&m<60?h*60+m:null};
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const daysUntil=(from,to)=>{let f=dateMinute(from),t=dateMinute(to);return f===null||t===null?null:(t-f)/1440};
function rank(input,mode='balanced'){
 const seen=new Set(),valid=[];const weights=MODES[mode]||MODES.balanced;
 for(const x of Array.isArray(input)?input:[]){if(!x||!KINDS.includes(x.kind)||typeof x.id!=='string'||!x.id||seen.has(x.id)||!clean(x.title))continue;seen.add(x.id);
 const duration=Math.max(5,Math.min(50,Math.floor(Number(x.duration)||25))),priority=Math.max(0,Math.min(150,Number(x.priority)||0));
 valid.push({...x,title:clean(x.title,150),detail:clean(x.detail,240),duration,score:priority+(weights[x.kind]||0)});
 }
 return valid.sort((a,b)=>b.score-a.score||KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind)||a.id.localeCompare(b.id));
}
function overlaps(date,start,duration,blocks){
 const base=dateMinute(date);if(base===null)return true;const x=base+start,y=x+duration;
 return blocks.some(b=>{let d=dateMinute(b?.date),m=timeMinute(b?.time),n=Number(b?.duration);return d!==null&&m!==null&&Number.isFinite(n)&&n>0&&x<d+m+n&&y>d+m});
}
function route(input,blocks,opts){
 const {date,start,window,breakLength=5,today,currentMinute=0,mode='balanced'}=opts||{};
 const base=dateMinute(date),now=dateMinute(today),startMin=timeMinute(start),budget=Number(window),gap=Number(breakLength);
 if(base===null||now===null||base<now||startMin===null||!Number.isInteger(budget)||budget<15||budget>480||!Number.isInteger(gap)||gap<0||gap>30||startMin+budget>1440||!Number.isInteger(currentMinute)||currentMinute<0||currentMinute>1439)throw Error('Geçerli gün, saat ve 15–480 dakikalık bir zaman aralığı seç. Aralık gece yarısını aşamaz.');
 if(base===now&&startMin<currentMinute)throw Error('Bugünün geçmiş bir saatini seçemezsin.');
 const saved=Array.isArray(blocks)?blocks:[],ranked=rank(input,mode),unique=new Set(),first=[],rest=[];
 const planTitle=x=>('Ultra · '+LABELS[x.kind]+' · '+x.title).slice(0,120);
 for(const x of ranked){if(saved.some(b=>b.date===date&&b.title===planTitle(x)))continue;if(unique.has(x.kind))rest.push(x);else{unique.add(x.kind);first.push(x)}}
 const pending=[...first,...rest],end=startMin+budget,rows=[];let cursor=startMin;
 for(const item of pending){if(rows.length>=12||cursor+5>end)break;let duration=item.duration,found=null;
  // Search actual minute slots; never overwrite, shorten, or move an existing block.
  for(let t=cursor;t+duration<=end;t++){if(!overlaps(date,t,duration,saved)){found=t;break}}
  if(found===null){for(let n=Math.min(duration-1,end-cursor);n>=5&&found===null;n--){for(let t=cursor;t+n<=end;t++){if(!overlaps(date,t,n,saved)){found=t;duration=n;break}}}}
  if(found===null)continue;
  rows.push({...item,title:planTitle(item),headline:item.title,subject:clean(item.subject||'Ultra Pro',50),date,time:clock(found),duration,start:found,end:found+duration});cursor=found+duration+gap;
 }
 const used=rows.reduce((s,b)=>s+b.duration,0);return {rows,used,window:budget,unallocated:budget-used,start,end:clock(end),mode,eligible:pending.length};
}
function evidence(rows){let objective=0,correct=0,wrong=0,blank=0,due=0,oralSelf=0,oralCloud=0,oralDevice=0,recall=0;
 for(const r of rows||[]){if(r.due)due++;let ch=r.channels||{},o=ch.objective;if(o&&['correct','wrong','blank'].includes(o.result)){objective++;if(o.result==='correct')correct++;else if(o.result==='wrong')wrong++;else blank++}if(ch.viva||ch.voiceSelf)oralSelf++;if(ch.voiceCloud)oralCloud++;if(ch.voiceDevice)oralDevice++;if(ch.recall)recall++}
 return{unique:(rows||[]).length,objective,correct,wrong,blank,due,oralSelf,oralCloud,oralDevice,recall,accuracy:objective?Math.round(correct/objective*100):null};
}
function filterSources(rows,{query='',status='all',goal=''}={}){const q=norm(query);return (rows||[]).filter(r=>(!goal||r.linked)&&(!q||norm(r.title+' '+r.topic).includes(q))&&(status==='all'||status==='unread'&&!r.started&&!r.completed||status==='reading'&&r.started&&!r.completed||status==='done'&&r.completed||status==='unlinked'&&!r.anyLink)).sort((a,b)=>Number(b.linked)-Number(a.linked)||Number(a.completed)-Number(b.completed)||Number(b.started)-Number(a.started)||Number(b.updated||0)-Number(a.updated||0)||String(a.title).localeCompare(String(b.title),'tr'))}
const escICS=x=>String(x??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function foldICS(s){let parts=[],line='',bytes=0;for(let ch of s){let n=new TextEncoder().encode(ch).length;if(bytes+n>75){parts.push(line);line=' ';bytes=1}line+=ch;bytes+=n}parts.push(line);return parts.join('\r\n')}
const hash=s=>{let h=2166136261;for(let c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(16)};
function calendar(rows,now=new Date()){let stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BILVION Focus//Ultra Pro//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:BILVION Focus Ultra Pro'];for(let r of rows||[]){let base=dateMinute(r.date),m=timeMinute(r.time),n=Number(r.duration);if(base===null||m===null||!Number.isInteger(n)||n<5||m+n>1440)continue;const dt=x=>{if(x===1440){let d=new Date((base+1440)*60000).toISOString().slice(0,10);return d.replace(/-/g,'')+'T000000'}return r.date.replace(/-/g,'')+'T'+clock(x).replace(':','')+'00'};out.push('BEGIN:VEVENT','UID:'+hash([r.date,r.time,r.id,r.title,r.duration].join('|'))+'@bilvion-focus','DTSTAMP:'+stamp,'DTSTART:'+dt(m),'DTEND:'+dt(m+n),'SUMMARY:'+escICS(r.title),'DESCRIPTION:'+escICS(r.detail||'BILVION çalışma rotası'),'END:VEVENT')}out.push('END:VCALENDAR');return out.map(foldICS).join('\r\n')+'\r\n'}
root.BILVIONUltra=Object.freeze({KINDS,LABELS,MODES,norm,dateMinute,timeMinute,clock,daysUntil,rank,overlaps,route,evidence,filterSources,calendar});
})(globalThis);
