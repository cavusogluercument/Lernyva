'use strict';
(function(root){
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 const finite=(n,fallback=0)=>Number.isFinite(Number(n))?Number(n):fallback;
 const wilsonLowerBound=(success,total,z=1.28)=>{
  const n=finite(total),k=finite(success);
  if(n<=0||k<0||k>n)return null;
  const p=k/n,z2=z*z,den=1+z2/n,center=p+z2/(2*n),margin=z*Math.sqrt((p*(1-p)+z2/(4*n))/n);
  return clamp((center-margin)/den,0,1);
 };
 const cleanTopic=t=>{
  if(!t||typeof t.topic!=='string'||!t.topic.trim())return null;
  const objective=t.objective&&typeof t.objective==='object'?t.objective:{};
  const n=Math.max(0,Math.floor(finite(objective.n))),correct=clamp(Math.floor(finite(objective.correct)),0,n);
  const due=Math.max(0,Math.floor(finite(t.due))),total=Math.max(0,Math.floor(finite(t.total)));
  const recall=t.recall&&typeof t.recall==='object'?t.recall:{};
  const recallN=Math.max(0,Math.floor(finite(recall.n))),recallGood=clamp(Math.floor(finite(recall.good)),0,recallN);
  const oral={};
  for(const key of ['viva','voiceSelf','voiceCloud','voiceDevice']){
   const x=t[key]&&typeof t[key]==='object'?t[key]:{},count=Math.max(0,Math.floor(finite(x.n)));
   oral[key]={n:count,mean:count?clamp(finite(x.sum)/count,0,100):null};
  }
  return {topic:t.topic.trim().slice(0,120),total,due,objective:{n,correct,accuracy:n?correct/n:null,lowerBound:wilsonLowerBound(correct,n)},recall:{n:recallN,good:recallGood,rate:recallN?recallGood/recallN:null},oral};
 };
 function analyze(topicStats,options={}){
  const today=typeof options.today==='string'?options.today:'',examDate=typeof options.examDate==='string'?options.examDate:'';
  const targetMinutes=clamp(Math.floor(finite(options.targetMinutes,90)),15,720);
  const topics=(Array.isArray(topicStats)?topicStats:[]).map(cleanTopic).filter(Boolean);
  const ranked=topics.map(t=>{
   const evidence=t.objective.n>=8?'medium':t.objective.n>=3?'limited':'very limited';
   const weak=t.objective.lowerBound===null?0:Math.round((1-t.objective.lowerBound)*60);
   const dueWeight=Math.min(40,t.due*5),recallPenalty=t.recall.rate===null?0:Math.round((1-t.recall.rate)*12);
   const priority=Math.min(100,dueWeight+weak+recallPenalty+(t.objective.n===0&&t.due===0?8:0));
   let action='Yeni bir kısa deneme çözerek başlangıç düzeyini ölç.';
   if(t.due>0)action='Önce '+t.due+' bekleyen tekrar sorusunu tamamla.';
   else if(t.objective.n>=3&&t.objective.lowerBound<.65)action='Temel kavramları yeniden çalış; ardından kaynaklı 5 soruluk mini deneme çöz.';
   else if(t.objective.n>=8&&t.objective.lowerBound>=.75)action='Bilgiyi korumak için aralıklı tekrar yap ve daha zor vaka sorularına geç.';
   else if(t.recall.n>=3&&t.recall.rate<.6)action='Kaynağa bakmadan aktif hatırlama yap; yanıtını kaynakla karşılaştır.';
   return {...t,confidence:evidence,priority,action};
  }).sort((a,b)=>b.priority-a.priority||b.due-a.due||a.topic.localeCompare(b.topic,'tr'));
  const selected=ranked.filter(t=>t.priority>0).slice(0,Math.min(5,ranked.length));
  const weights=selected.map(t=>Math.max(1,t.priority)),weightSum=weights.reduce((a,b)=>a+b,0)||1;
  let remaining=targetMinutes;
  const plan=selected.map((t,i)=>{
   const minutes=i===selected.length-1?remaining:Math.min(remaining,Math.max(5,Math.round(targetMinutes*weights[i]/weightSum/5)*5));
   remaining-=minutes;
   return {topic:t.topic,minutes,action:t.action,priority:t.priority};
  });
  const measured=ranked.filter(t=>t.objective.n>0),weightedN=measured.reduce((s,t)=>s+t.objective.n,0);
  const weightedAccuracy=weightedN?measured.reduce((s,t)=>s+t.objective.correct,0)/weightedN:null;
  const daysRemaining=/^\d{4}-\d{2}-\d{2}$/.test(today)&&/^\d{4}-\d{2}-\d{2}$/.test(examDate)?Math.max(0,Math.ceil((Date.parse(examDate+'T12:00:00Z')-Date.parse(today+'T12:00:00Z'))/86400000)):null;
  return {topics:ranked,plan,summary:{topicCount:ranked.length,measuredTopics:measured.length,objectiveQuestions:weightedN,objectiveAccuracy:weightedAccuracy,dueCount:ranked.reduce((s,t)=>s+t.due,0),daysRemaining,readiness:weightedN>=20?'Yeterli sayıda nesnel yanıt var; sonuçlar yine de konu kapsamına bağlıdır.': 'Başarı tahmini için yeterli nesnel yanıt yok. Önce ölçüm yap.'}};
 }
 root.BILVIONLearningInsights=Object.freeze({wilsonLowerBound,analyze});
})(typeof globalThis!=='undefined'?globalThis:this);
