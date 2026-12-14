'use strict';
var BILVIONTUS=(()=>{
 const groups=Object.freeze([
  {id:'basic',name:'Temel Bilimler',subjects:[
   ['anatomy','Anatomi'],['physiology','Fizyoloji'],['biochemistry','Biyokimya'],['microbiology','Tıbbi Mikrobiyoloji'],['pathology','Patoloji'],['pharmacology','Farmakoloji'],['histology','Histoloji ve Embriyoloji'],['medical-biology','Tıbbi Biyoloji ve Genetik']
  ].map(([id,name])=>({id,name}))},
  {id:'clinical',name:'Klinik Bilimler',subjects:[
   ['internal-medicine','Dahiliye'],['pediatrics','Çocuk Sağlığı ve Hastalıkları'],['general-surgery','Genel Cerrahi'],['obstetrics-gynecology','Kadın Hastalıkları ve Doğum'],['public-health','Halk Sağlığı'],['emergency','Acil Tıp'],['cardiology','Kardiyoloji'],['neurology','Nöroloji'],['infectious-diseases','Enfeksiyon Hastalıkları'],['radiology','Radyoloji']
  ].map(([id,name])=>({id,name}))}
 ]);
 const statuses=new Set(['new','studying','review','done']);
 const allIds=new Set(groups.flatMap(g=>g.subjects.map(s=>s.id)));
 const empty=()=>({progress:{},attempts:[]});
 function sanitize(input){
  const out=empty(),p=input&&typeof input==='object'&&input.progress&&typeof input.progress==='object'?input.progress:{};
  for(const [id,v] of Object.entries(p)){if(!allIds.has(id)||!v||typeof v!=='object')continue;const status=statuses.has(v.status)?v.status:'new';const confidence=Number.isFinite(v.confidence)?Math.max(0,Math.min(5,Math.trunc(v.confidence))):0;out.progress[id]={status,confidence,updated:Number.isFinite(v.updated)?Math.max(0,v.updated):0}}
  const attempts=Array.isArray(input?.attempts)?input.attempts:[];
  out.attempts=attempts.slice(-500).filter(a=>a&&['basic','clinical'].includes(a.section)&&Number.isInteger(a.correct)&&Number.isInteger(a.wrong)&&Number.isInteger(a.blank)&&a.correct>=0&&a.wrong>=0&&a.blank>=0&&a.correct+a.wrong+a.blank<=300).map(a=>({section:a.section,correct:a.correct,wrong:a.wrong,blank:a.blank,created:Number.isFinite(a.created)?a.created:0}));
  return out;
 }
 function summary(input){const x=sanitize(input),values=Object.values(x.progress);return{total:allIds.size,done:values.filter(v=>v.status==='done').length,studying:values.filter(v=>v.status==='studying').length,review:values.filter(v=>v.status==='review').length,notStarted:allIds.size-values.length+values.filter(v=>v.status==='new').length,attempts:x.attempts.length}}
 function net(correct,wrong,penalty=1){if(!Number.isFinite(correct)||!Number.isFinite(wrong)||!Number.isFinite(penalty)||correct<0||wrong<0||wrong>300||correct>300||penalty<0||penalty>1||correct+wrong>300)throw Error('Geçersiz deneme sonucu');return Math.max(0,correct-wrong*.25*penalty)}
 function buildPlan(input,{today=new Date().toISOString().slice(0,10),days=30,dailyMinutes=120}={}){
  const x=sanitize(input);if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||!Number.isInteger(days)||days<7||days>60||!Number.isInteger(dailyMinutes)||dailyMinutes<30||dailyMinutes>600)throw Error('Geçersiz çalışma planı ayarları');
  const subjects=groups.flatMap(g=>g.subjects.map(s=>({...s,section:g.id,status:x.progress[s.id]?.status||'new',confidence:x.progress[s.id]?.confidence||0}))).filter(s=>s.status!=='done');
  if(!subjects.length)return [];
  const plan=[],start=new Date(today+'T12:00:00Z'),blocksPerDay=Math.max(1,Math.floor(dailyMinutes/60)),blockMinutes=Math.floor(dailyMinutes/blocksPerDay);
  let cursor=0;
  for(let d=0;d<days;d++){
   const date=new Date(start);date.setUTCDate(start.getUTCDate()+d);const iso=date.toISOString().slice(0,10);
   for(let b=0;b<blocksPerDay;b++){
    const s=subjects[cursor%subjects.length];const revision=d>0&&((d+b)%3===0||s.status==='review');
    plan.push({date:iso,subjectId:s.id,subject:s.name,section:s.section,minutes:blockMinutes,reason:revision?'Aralıklı tekrar':'Eksik konu çalışması'});cursor++;
   }
  }
  return plan;
 }
 return Object.freeze({catalog:groups,sanitize,summary,net,buildPlan});
})();