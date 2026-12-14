'use strict';
const BILVIONNexus=(()=>{
 const specs=Object.freeze([
  ['core.tasks','Görevler',20000],['core.cards','Hafıza kartları',20000],['core.sessions','Odak seansları',20000],
  ['planner.blocks','Plan blokları',20000],['planner.reviews','Tekrar kayıtları',20000],['learning.mocks','Denemeler',20000],
  ['assessment.bank','Soru bankası',1500],['assessment.attempts','Sınav sonuçları',2000],
  ['personal.maps','Zihin haritaları',50],['personal.tutorHistory','Etkin ders geçmişi',20000],['workspace.notes','Dijital defter',300],
  ['bookletPractice.history','Kitapçık çalışmaları',200],['bookletPractice.wrong','Kitapçık yanlışları',5000],
  ['examExperience.journal','Sınav prova günlüğü',100],['learningLoop.library','Kütüphane seansları',1000],
  ['momentum.journal','Seans değerlendirmeleri',2000],['atlas.entries','Atlas okuma kayıtları',500],
  ['viva.custom','Viva kişisel soruları',200],['viva.history','Viva prova raporları',60],['sanctuary.records','Niyet günlüğü',1000],['sanctuary.parking','Dikkat park kayıtları',1000],['voyager.projects','Öğrenme hedefleri',30],['voyager.topics','Müfredat konuları',500],['voyager.planLinks','Konu-takvim bağlantıları',5000],['voyager.sessionLinks','Konu-seans bağlantıları',5000],['vivaVoice.history','Sesli sözlü prova geçmişi',20],['synapse.items','Synapse soru kataloğu',800],['synapse.events','Synapse tekrar kayıtları',4000]
 ]);
 const scalarSpecs=[['core.notes','Hızlı notlar'],['examExperience.deskNote','Kütüphane masa notu']];
 const copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
 const get=(root,path)=>path.split('.').reduce((v,k)=>v&&Object.hasOwn(v,k)?v[k]:undefined,root);
 function put(root,path,value){let a=path.split('.'),o=root;for(const k of a.slice(0,-1)){if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k]))o[k]={};o=o[k]}o[a.at(-1)]=copy(value)}
 function stable(x){if(x===undefined)return 'undefined';if(!x||typeof x!=='object')return JSON.stringify(x);if(Array.isArray(x))return '['+x.map(stable).join(',')+']';return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}'}
 const equal=(a,b)=>stable(a)===stable(b);
 const list=(obj,path)=>Array.isArray(get(obj,path))?get(obj,path):[];
 function recordMap(arr,path,issues){const map=new Map();for(const r of arr){if(!r||typeof r.id!=='string'||!r.id.length||map.has(r.id)){issues.push(path+': geçersiz veya yinelenen kayıt kimliği.');continue}map.set(r.id,r)}return map}
 const keyFor=(path,id)=>JSON.stringify([path,id]);
 function label(r){if(typeof r==='string')return r.slice(0,90)||'(boş)';return String(r?.title||r?.name||r?.question||r?.task||r?.topic||r?.subject||r?.id||'Kayıt').slice(0,120)}
 // Compare normalized, validated records; preserve the selected original payload's extra fields.
 function plan(local,cloud,localNorm,cloudNorm,choices={}){
  const out=copy(local),conflicts=[],issues=[],summaries=[];if(cloud)for(const k of Object.keys(cloud)){if(k==='__proto__'||k==='constructor'||k==='prototype')continue;if(!Object.hasOwn(out,k))out[k]=copy(cloud[k]);else if(cloud[k]&&typeof cloud[k]==='object'&&!Array.isArray(cloud[k])&&out[k]&&typeof out[k]==='object'&&!Array.isArray(out[k]))out[k]={...out[k],...copy(cloud[k])}}
  out.format='bilvion-focus-backup-v1';out.created=new Date().toISOString();
  function conflict(path,title,id,localValue,cloudValue){
   const key=keyFor(path,id),choice=Object.hasOwn(choices,key)&&['local','cloud'].includes(choices[key])?choices[key]:'';
   conflicts.push({key,path,id,title,label:label(localValue),local:copy(localValue),cloud:copy(cloudValue),choice});
   return choice==='cloud'?cloudValue:localValue;
  }
  for(const [path,title,limit] of specs){
   let lRaw=recordMap(list(local,path),path,issues),cRaw=recordMap(list(cloud,path),path,issues),l=recordMap(list(localNorm,path),path,issues),c=recordMap(list(cloudNorm,path),path,issues);
   if(lRaw.size!==l.size||[...lRaw.keys()].some(k=>!l.has(k)))issues.push(title+': Bu cihazdaki bazı kayıtlar mevcut biçimle doğrulanamadı.');
   if(cRaw.size!==c.size||[...cRaw.keys()].some(k=>!c.has(k)))issues.push(title+': Hesaptaki bazı kayıtlar mevcut biçimle doğrulanamadı.');
   let counts={path,title,local:lRaw.size,cloud:cRaw.size,localOnly:0,cloudOnly:0,same:0,conflicts:0},merged=[];
   for(const id of new Set([...lRaw.keys(),...cRaw.keys()])){
    let a=lRaw.get(id),b=cRaw.get(id);
    if(!a){counts.cloudOnly++;merged.push(b)}else if(!b){counts.localOnly++;merged.push(a)}
    else if(equal(l.get(id),c.get(id))){counts.same++;merged.push({...copy(b),...copy(a)})}
    else{counts.conflicts++;merged.push(conflict(path,title,id,a,b))}
   }
   if(merged.length>limit)issues.push(title+': Birleşim '+limit+' kayıt sınırını aşıyor.');
   put(out,path,merged);summaries.push(counts);
  }
  for(const [path,title] of scalarSpecs){const a=get(localNorm,path)||'',b=get(cloudNorm,path)||'';if(typeof get(local,path)==='string'&&get(local,path)!==a||typeof get(cloud,path)==='string'&&get(cloud,path)!==b)issues.push(title+': Metin güvenli kayıt sınırını aşıyor.');let v=a||b;
   if(a&&b&&a!==b)v=conflict(path,title,'text',a,b);put(out,path,v)
  }
  const ld=get(localNorm,'learning.dates')||{},cd=get(cloudNorm,'learning.dates')||{},dates={};for(const k of new Set([...Object.keys(ld),...Object.keys(cd)])){if(['__proto__','constructor','prototype'].includes(k))continue;dates[k]=ld[k]&&cd[k]&&ld[k]!==cd[k]?conflict('learning.dates','Sınav tarihi',k,ld[k],cd[k]):ld[k]||cd[k]}put(out,'learning.dates',dates);
  const lc=get(localNorm,'learning.completed')||{},cc=get(cloudNorm,'learning.completed')||{},completed={};for(const k of new Set([...Object.keys(lc),...Object.keys(cc)])){if(['__proto__','constructor','prototype'].includes(k))continue;completed[k]=[...new Set([...(lc[k]||[]),...(cc[k]||[])])]}put(out,'learning.completed',completed);
  // Device preferences and unfinished sessions are not applied to the other device.
  put(out,'viva.active',null);
  const total=summaries.reduce((a,x)=>{for(const k of ['local','cloud','localOnly','cloudOnly','same','conflicts'])a[k]+=x[k];return a},{local:0,cloud:0,localOnly:0,cloudOnly:0,same:0,conflicts:0});
  total.conflicts=conflicts.length;return{merged:out,summaries,total,conflicts,issues:[...new Set(issues)],unresolved:conflicts.filter(c=>!c.choice).length};
 }
 function syncedSignature(s){const o={};for(const[path]of specs)put(o,path,list(s,path));for(const[path]of scalarSpecs)put(o,path,get(s,path)||'');put(o,'learning.dates',get(s,'learning.dates')||{});put(o,'learning.completed',get(s,'learning.completed')||{});return stable(o)}
 // Apply only supported fields; retain untouched original local objects when semantically equal.
 function chosenRecords(path,merged,mergedNorm,local,localNorm){
  const raw=list(merged,path),normalized=new Map(list(mergedNorm,path).map(r=>[r.id,r])),localRaw=new Map(list(local,path).map(r=>[r.id,r])),localSafe=new Map(list(localNorm,path).map(r=>[r.id,r]));
  if(raw.length!==normalized.size||raw.some(x=>!normalized.has(x.id)))throw Error(path+': Birleşik kayıtlar doğrulama sınırına takıldı. Yerel veriler değiştirilmedi.');
  return raw.map(r=>copy(localRaw.has(r.id)&&equal(localSafe.get(r.id),normalized.get(r.id))?localRaw.get(r.id):normalized.get(r.id)))
 }
 return Object.freeze({specs,scalarSpecs,get,put,copy,stable,equal,plan,syncedSignature,chosenRecords});
})();
