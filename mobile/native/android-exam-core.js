'use strict';
(() => {
  const presets=Object.freeze([
    Object.freeze({id:'quick',tr:'Kısa prova',en:'Quick practice',minutes:15,count:10}),
    Object.freeze({id:'section',tr:'Konu provası',en:'Topic practice',minutes:30,count:20}),
    Object.freeze({id:'standard',tr:'Orta deneme',en:'Medium mock',minutes:60,count:40}),
    Object.freeze({id:'long',tr:'Uzun deneme',en:'Long mock',minutes:150,count:100})
  ]);
  const integer=(v,min,max)=>Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max;
  function setup({mode,count,minutes,bankSize,active,penalty}={}){
    if(active)return {ok:false,reason:'active'};
    if(!['paper','bank'].includes(mode)||!integer(count,1,100)||!integer(minutes,1,180))return {ok:false,reason:'limits'};
    if(mode==='bank'&&(!integer(bankSize,0,Number.MAX_SAFE_INTEGER)||Number(bankSize)<Number(count)))return {ok:false,reason:'bank'};
    return {ok:true,mode,count:Number(count),minutes:Number(minutes),penalty:[0,.25,1/3].some(v=>Math.abs(v-Number(penalty))<1e-10)?Number(penalty):.25};
  }
  function remaining(end,now=Date.now()){return !Number.isFinite(end)||!Number.isFinite(now)?0:Math.max(0,Math.ceil((end-now)/1000))}
  function progress(count,keys,answers={},flags=[]){
    const valid=Array.isArray(keys)?keys.slice(0,count):Array.from({length:count},(_,i)=>String(i));
    const answered=valid.filter(k=>Object.prototype.hasOwnProperty.call(answers,k)&&answers[k]!==null&&answers[k]!==undefined&&answers[k]!=='').length;
    return {count:valid.length,answered,blank:valid.length-answered,flagged:valid.filter(k=>flags.includes(k)).length,percent:valid.length?Math.round(answered/valid.length*100):0};
  }
  function result(entry){
    if(!entry||!integer(entry.count,1,100))return null;
    const count=Number(entry.count),p=entry.mode==='bank'
      ?{count,answered:Math.min(count,(entry.questions||[]).filter(q=>q.chosen!==null&&q.chosen!==undefined&&q.chosen!=='').length)}
      :progress(count,null,entry.answers||{},entry.flags||[]);
    p.blank=count-p.answered;
    const sc=entry.score;
    const scored=!!sc&&[sc.correct,sc.wrong,sc.blank].every(v=>integer(v,0,count))&&sc.correct+sc.wrong+sc.blank===count&&Number.isFinite(sc.net);
    const duration=Math.max(0,Math.round(Number(entry.duration)||0));
    const visits=(Array.isArray(entry.visits)?entry.visits:[]).filter(v=>integer(v.index,0,count-1)&&Number.isFinite(v.seconds)&&v.seconds>=0);
    const slow=visits.slice().sort((a,b)=>b.seconds-a.seconds).slice(0,3).map(v=>({number:v.index+1,seconds:Math.round(v.seconds)}));
    return {count,answered:p.answered,blank:p.blank,scored,correct:scored?sc.correct:null,wrong:scored?sc.wrong:null,net:scored?sc.net:null,accuracy:scored?Math.round(sc.correct/count*100):null,duration,secondsPerQuestion:p.answered?Math.round(duration/p.answered):null,slow,changes:visits.reduce((sum,v)=>sum+Math.max(0,Number(v.changes)||0),0)};
  }
  globalThis.BilvionExamCore=Object.freeze({presets,setup,remaining,progress,result});
})();
