'use strict';
const BILVIONSynapse=(()=>{
 const limits=Object.freeze({items:800,events:4000,mission:20});
 const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',norm=x=>str(x,8000).replace(/[İIı]/g,'i').toLowerCase().normalize('NFKC').replace(/\s+/g,' ');
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s;
 const dayAt=t=>{const d=new Date(t);return Number.isFinite(d.getTime())?[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'):''};
 const plus=(d,n)=>new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
 const asTime=x=>Number.isFinite(x)&&x>=0?x:0;
 const dateTime=x=>validDay(x)?Date.parse(x+'T00:00:00Z'):0;
 const grades=['again','hard','good'];
 const label={objective:'Nesnel soru',card:'Hafıza kartı',booklet:'Kitapçık',viva:'Viva öz değerlendirme',voiceSelf:'Sesli öz değerlendirme',voiceCloud:'Bulut AI tahmini',voiceDevice:'Cihaz AI tahmini',recall:'Synapse aktif hatırlama'};
 function question(raw,meta={}){
  const q=BILVIONViva.canonical(raw,meta);if(!q)return null;
  const opts=(q.options||[]).filter(x=>typeof x==='string'&&x.trim());
  // Only a unique answer exactly present among 2–8 options is graded automatically.
  const objective=opts.length>=2&&opts.length<=8&&new Set(opts.map(norm)).size===opts.length&&opts.includes(q.answer);
  return {...q,options:objective?opts:[],matching:objective?null:q.matching||null};
 }
 function richer(a,b){if(!a)return b;if(!b)return a;let q=a.options.length? a:b.options.length?b:(a.evidence.length>=b.evidence.length?a:b);return {...q,topic:q.topic!=='Genel'?q.topic:(a.topic!=='Genel'?a.topic:b.topic),evidence:q.evidence||a.evidence||b.evidence,source:q.source==='Kişisel kaynak'?(a.source!=='Kişisel kaynak'?a.source:b.source):q.source}}
 function nextInterval(grade,prior=0){if(grade==='again')return 0;if(grade==='hard')return 1;let last=Math.max(0,Math.min(60,Number(prior)||0));return Math.min(60,last<3?3:Math.max(last+1,Math.round(last*2)))}
 function cleanItem(raw){let q=question(raw?.question&&typeof raw.question==='object'?raw.question:raw);if(!q||raw.id!==q.id)return null;return{id:q.id,question:q}}
 function cleanEvent(raw){if(!raw||typeof raw.id!=='string'||!raw.id||raw.id.length>256||typeof raw.itemId!=='string'||!raw.itemId||raw.itemId.length>196||!grades.includes(raw.grade)||!['objective','recall'].includes(raw.method)||!Number.isFinite(raw.at)||raw.at<0||!validDay(raw.due)||!Number.isInteger(raw.interval)||raw.interval<0||raw.interval>60)return null;if(raw.method==='objective'&&!['correct','wrong','blank'].includes(raw.result))return null;const grade=raw.method==='objective'?(raw.result==='correct'?'good':'again'):raw.grade;if(grade!==raw.grade)return null;return{id:raw.id,itemId:raw.itemId,sessionId:str(raw.sessionId,256),method:raw.method,grade,result:raw.method==='objective'?raw.result:null,at:raw.at,day:validDay(raw.day)?raw.day:dayAt(raw.at),interval:raw.interval,due:raw.due,response:str(raw.response,1000)}}
 function unique(raw,limit,parse){const out=[],seen=new Set();for(let r of Array.isArray(raw)?raw:[]){if(out.length>=limit)break;const v=parse(r);if(v&&!seen.has(v.id)){seen.add(v.id);out.push(v)}}return out}
 function cleanMission(x){if(typeof x?.id!=='string'||!x.id||x.id.length>256)return null;const questions=unique(x.questions,limits.mission,question);if(!questions.length||!Number.isInteger(x.index)||x.index<0||x.index>=questions.length)return null;let q=questions[x.index],phase=x.phase==='review'?'review':'answer',pick=typeof x.choice==='string'&&q.options.includes(x.choice)?x.choice:null;
 return{id:x.id,title:str(x.title,120)||'Akıllı tekrar',questions,index:x.index,started:asTime(x.started)||Date.now(),phase,draft:str(x.draft,2500),choice:pick,blank:x.blank===true}}
 function sanitize(raw={}){let items=unique(raw.items,limits.items,cleanItem),events=unique(raw.events,limits.events,cleanEvent);return{items,events,active:cleanMission(raw.active)}}
 function mapQuestion(entry,q){entry.q=richer(entry.q,q);entry.topics.add(q.topic);entry.sources.add(q.source)}
 function aggregate(input,now=Date.now(),today=dayAt(now)){
  const map=new Map(),cards=Array.isArray(input.cards)?input.cards:[],reviews=Array.isArray(input.cardReviews)?input.cardReviews:[],cardLast=new Map(),bookletLast=new Map(),catalog=new Map();
  for(let r of reviews){if(!r||!grades.includes(r.grade)||!validDay(r.day))continue;let old=cardLast.get(r.card);if(!old||r.day>=old.day)cardLast.set(r.card,r)}
  for(let h of input.bookletHistory||[]){let k=norm(h?.title),t=asTime(h?.created);if(k&&t> (bookletLast.get(k)||0))bookletLast.set(k,t)}
  function get(raw,meta){let q=question(raw,meta);if(!q)return null;let e=map.get(q.id);if(!e){e={id:q.id,q:null,topics:new Set(),sources:new Set(),channels:{},cardIds:new Set(),events:[],lastReview:null};map.set(q.id,e)}mapQuestion(e,q);return e}
  function evidence(e,channel,raw){if(!e||!raw)return;let r={channel,at:asTime(raw.at),due:validDay(raw.due)?raw.due:'',score:typeof raw.score==='number'&&Number.isFinite(raw.score)&&raw.score>=0&&raw.score<=100?raw.score:null,grade:grades.includes(raw.grade)?raw.grade:null,result:raw.result||null,source:str(raw.source,300),note:str(raw.note,240),origin:raw.origin||channel},old=e.channels[channel];if(!old||r.at>=old.at)e.channels[channel]=r}
  for(let c of cards){let e=get({...c,kind:'card'},{source:'Hafıza kartı · '+(c.topic||'Genel')});if(!e)continue;e.cardIds.add(c.id);const r=cardLast.get(c.id),d=validDay(c.due)?c.due:today;let old=e.channels.card;let at=dateTime(r?.day);if(!old||!old.due||d<old.due||d===old.due&&at>=old.at)e.channels.card={channel:'card',at,due:d,score:null,grade:r?.grade||null,result:null,source:'Hafıza kartı',note:r?'Son kart değerlendirmesi':'Henüz değerlendirilmedi',origin:'card'}}
  for(let a of input.attempts||[]){const at=asTime(a?.created);if(!Array.isArray(a?.results))continue;for(let q of a.results){if(!['correct','wrong','blank'].includes(q?.result))continue;const e=get({...q,kind:'mcq'},{source:q.source||a.name||'Soru bankası'}),correct=q.result==='correct';evidence(e,'objective',{at,score:correct?100:0,grade:correct?'good':'again',result:q.result,due:at?plus(dayAt(at),correct?7:0):today,source:a.name,origin:'exam'})}}
  for(let q of input.bookletWrong||[]){let e=get({...q,kind:q.matching?'matching':'open'},{source:q.ref||q.topic||'Kitapçık'});evidence(e,'booklet',{at:bookletLast.get(norm(q.topic))||0,due:today,grade:'again',source:q.ref||q.topic,note:'Kitapçık yanlış/eksik listesinde',origin:'booklet'})}
  for(let h of input.vivaHistory||[]){if(!Array.isArray(h?.results)||!Array.isArray(h.questions))continue;h.results.forEach((r,i)=>{const q=h.questions[i];if(!q)return;const e=get(q);let score=BILVIONViva.score(r.ratings),at=asTime(r.at)||asTime(h.finished);if(score===null)return;evidence(e,'viva',{at,score,grade:score<70?'again':score<85?'hard':'good',due:dayAt(r.due)||plus(dayAt(at)||today,1),source:q.source,origin:'viva'})})}
  for(let h of input.voiceHistory||[]){if(!Array.isArray(h?.results)||!Array.isArray(h.questions))continue;h.results.forEach((r,i)=>{let q=h.questions[i];if(!q||!r)return;let e=get(q),score=BILVIONVoice.score(r),at=asTime(r.at)||asTime(h.finished),method=r.method==='ai'?'voiceCloud':r.method==='device'?'voiceDevice':'voiceSelf';evidence(e,method,{at,score,grade:score===null?null:score<70?'again':score<85?'hard':'good',due:score===null?plus(dayAt(at)||today,1):plus(dayAt(at||now)||today,score<50?1:score<70?2:score<85?4:7),source:q.source,origin:method,note:score===null?'Puanlanmadı':''})})}
  for(let i of input.items||[]){let safe=cleanItem(i);if(safe){catalog.set(safe.id,safe.question);get(safe.question)}}
  for(let raw of input.events||[]){let r=cleanEvent(raw);if(!r)continue;const e=map.get(r.itemId);if(!e)continue;e.events.push(r);if(!e.lastReview||r.at>e.lastReview.at||r.at===e.lastReview.at&&r.id.localeCompare(e.lastReview.id)>0)e.lastReview=r;evidence(e,r.method==='objective'?'objective':'recall',{at:r.at,due:r.due,grade:r.grade,result:r.result,score:r.method==='objective'?(r.result==='correct'?100:0):null,source:'Synapse tekrarı',origin:'synapse'})}
  const list=[];
  for(const e of map.values()){let reasons=[],nextDue='',last=e.lastReview;for(const c of Object.values(e.channels)){let due=c.due||today;
    // A real newer review may schedule other evidence for later. An unresolved objective
    // question is NEVER suppressed by a self-rated or AI score.
    if(c.channel!=='objective'&&c.channel!=='card'&&c.channel!=='recall'&&last&&last.at>=c.at&&last.grade!=='again'&&last.due>due)due=last.due;
    if(!nextDue||due<nextDue)nextDue=due;
    let priority=0,detail='';
    if(c.channel==='objective'&&c.result!=='correct'){priority=100;detail=c.result==='blank'?'Denemede boş':'Nesnel yanlış'}
    else if(due<=today){if(c.channel==='booklet'){priority=85;detail='Kitapçıkta eksik'}else if(c.channel==='card'){priority=c.grade==='again'?76:52;detail='Kartın tekrar zamanı'}else if(c.channel==='recall'){priority=c.grade==='again'?77:c.grade==='hard'?64:48;detail='Synapse tekrar zamanı'}else if(c.score===null){priority=45;detail='Puanlanmamış prova'}else if(c.score<70){priority=70;detail=label[c.channel]+' · '+c.score+'/100'}else{priority=c.channel==='objective'?55:46;detail=label[c.channel]+' · tekrar zamanı'}}
    if(priority)reasons.push({channel:c.channel,priority,detail,due})
   }
   const priority=Math.max(0,...reasons.map(r=>r.priority));if(!nextDue)nextDue=today;
   list.push({id:e.id,q:e.q,topics:[...e.topics],sources:[...e.sources],channels:e.channels,cardIds:[...e.cardIds],lastReview:last,reasons:reasons.sort((a,b)=>b.priority-a.priority),priority,nextDue,due:priority>0});
  }
  return list.sort((a,b)=>b.priority-a.priority||a.nextDue.localeCompare(b.nextDue)||a.q.topic.localeCompare(b.q.topic,'tr')||a.q.question.localeCompare(b.q.question,'tr'));
 }
 function topicStats(list){const map=new Map();for(let e of list){const topic=e.q.topic||'Genel',key=norm(topic);let row=map.get(key);if(!row){row={key,topic,total:0,due:0,objective:{n:0,correct:0},viva:{n:0,sum:0},voiceSelf:{n:0,sum:0},voiceCloud:{n:0,sum:0},voiceDevice:{n:0,sum:0},recall:{n:0,good:0}};map.set(key,row)}row.total++;row.due+=Number(e.due);let c=e.channels.objective;if(c){row.objective.n++;row.objective.correct+=Number(c.result==='correct')}for(let k of ['viva','voiceSelf','voiceCloud','voiceDevice']){let c=e.channels[k];if(c?.score!==null&&typeof c?.score==='number'){row[k].n++;row[k].sum+=c.score}}let r=e.channels.recall;if(r?.grade){row.recall.n++;row.recall.good+=Number(r.grade==='good')}}return [...map.values()].sort((a,b)=>b.due-a.due||b.total-a.total||a.topic.localeCompare(b.topic,'tr'))}
 function gradeMission(active,explicit,prior,today,at,id){const q=active?.questions[active.index];if(!q||active.phase!=='review'||!validDay(today))return null;let objective=q.options.length>0,result=objective?(active.blank||active.choice===null?'blank':active.choice===q.answer?'correct':'wrong'):null,grade=objective?(result==='correct'?'good':'again'):active.blank?'again':explicit;if(!grades.includes(grade))return null;const interval=nextInterval(grade,prior?.interval||0);return {id,itemId:q.id,sessionId:active.id,method:objective?'objective':'recall',grade,result,at,day:today,interval,due:plus(today,interval),response:objective?active.choice||'':str(active.draft,1000)}}
 return Object.freeze({limits,labels:label,norm,validDay,dayAt,plus,question,nextInterval,sanitize,aggregate,topicStats,gradeMission});
})();
