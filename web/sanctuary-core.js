'use strict';
const BILVIONSanctuary=(()=>{
 const tracks=Object.freeze(['room','rain','pages','clock','brown','air']);
 const presets=Object.freeze({
  quiet:{label:'Sessiz okuma',place:'classic',theme:'day',seat:'center',levels:{room:26,rain:0,pages:18,clock:0,brown:0,air:0}},
  rain:{label:'Yağmurlu pencere',place:'rainy',theme:'rain',seat:'window',levels:{room:12,rain:55,pages:10,clock:0,brown:0,air:0}},
  night:{label:'Gece çalışması',place:'classic',theme:'night',seat:'corner',levels:{room:0,rain:0,pages:12,clock:0,brown:35,air:15}},
  campus:{label:'Modern kampüs',place:'modern',theme:'day',seat:'center',levels:{room:30,rain:0,pages:20,clock:6,brown:0,air:28}},
  silent:{label:'Tam sessizlik',place:'classic',theme:'day',seat:'corner',levels:{room:0,rain:0,pages:0,clock:0,brown:0,air:0}}
 });
 const clamp=x=>Math.max(0,Math.min(100,Math.round(Number(x)||0)));
 const text=(x,n)=>typeof x==='string'?x.slice(0,n):'';
 const saneDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
 const validId=x=>typeof x==='string'&&x.length>0&&x.length<=256;
 function unique(list,parse,max){let out=[],ids=new Set();for(const r of (Array.isArray(list)?list:[]).slice(0,max)){if(!validId(r?.id)||ids.has(r.id))continue;const v=parse(r);if(v){out.push(v);ids.add(r.id)}}return out}
 function sanitize(raw){
  const pref=raw?.prefs||{},key=Object.hasOwn(presets,pref.preset)?pref.preset:'quiet',base=presets[key];
  const prefs={preset:key,levels:Object.fromEntries(tracks.map(k=>[k,pref.levels&&Object.hasOwn(pref.levels,k)?clamp(pref.levels[k]):base.levels[k]])),volume:pref.volume===undefined?35:clamp(pref.volume),zen:!!pref.zen,motion:pref.motion!==false,intention:text(pref.intention,240)};
  const records=unique(raw?.records,r=>saneDate(r.day)&&Number.isInteger(r.minutes)&&r.minutes>=1&&r.minutes<=180?{id:r.id,day:r.day,task:text(r.task,150),minutes:r.minutes,intention:text(r.intention,240),preset:Object.hasOwn(presets,r.preset)?r.preset:'quiet',place:['classic','modern','rainy'].includes(r.place)?r.place:'classic',seat:['window','center','corner'].includes(r.seat)?r.seat:'center',parked:Math.max(0,Math.min(1000,Math.floor(Number(r.parked)||0)))}:null,1000);
  const parking=unique(raw?.parking,r=>typeof r.text==='string'&&r.text.trim()?{id:r.id,text:text(r.text.trim(),300),created:Number.isFinite(r.created)?r.created:0,state:['open','done','task','note'].includes(r.state)?r.state:'open',phase:Number.isFinite(r.phase)?Math.max(0,r.phase):0,sessionId:validId(r.sessionId)?r.sessionId:''}:null,1000);
  const a=raw?.active;let active=a&&Number.isFinite(a.phase)&&a.phase>0?{phase:a.phase,intention:text(a.intention,240),preset:Object.hasOwn(presets,a.preset)?a.preset:'quiet',place:['classic','modern','rainy'].includes(a.place)?a.place:'classic',seat:['window','center','corner'].includes(a.seat)?a.seat:'center'}:null;
  return {prefs,records,parking,active};
 }
 function examStats(keys,answers,flags,split=0){const count=keys.length,answered=keys.filter(k=>Object.hasOwn(answers||{},k)&&answers[k]!==null&&answers[k]!==undefined&&answers[k]!=='').length,marked=keys.filter(k=>(flags||[]).includes(k)).length,sections=Number.isInteger(split)&&split>0&&split<count?[keys.slice(0,split),keys.slice(split)]:[keys];return{count,answered,blank:count-answered,marked,sections:sections.map(s=>({count:s.length,answered:s.filter(k=>Object.hasOwn(answers||{},k)&&answers[k]!==null&&answers[k]!==undefined&&answers[k]!=='').length}))}}
 return Object.freeze({tracks,presets,clamp,sanitize,examStats});
})();
