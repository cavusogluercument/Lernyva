'use strict';
(() => {
  const limit = n => Math.max(0,Math.min(1000000,Math.round(Number.isFinite(n)?n:0)));
  function widgetSnapshot(enabled, sessions, goal, now=new Date()) {
    if(!enabled)return {enabled:false};
    const core=globalThis.BilvionDashboardCore;
    const summary=core.summarize(sessions,goal,7,now);
    return {enabled:true,day:core.dateKey(now),minutes:limit(summary.todayMinutes),
      goal:Math.max(1,Math.min(1440,Math.round(summary.goal))),sessions:limit(summary.days.at(-1).count)};
  }
  // The latest state wins even if a native call is still in progress. Failed calls
  // are not cached; the next publication can retry. Never send disabled metrics.
  function publisher(send,onStatus=()=>{}) {
    let queued=null,sent=null,work=null;
    async function drain() {
      while(queued) {
        const target=queued;queued=null;
        const key=JSON.stringify(target);
        if(key===sent)continue;
        try { await send(target);sent=key;onStatus(true); }
        catch { sent=null;onStatus(false); }
      }
    }
    function schedule(){
      if(!work)work=Promise.resolve().then(drain).finally(()=>{work=null;if(queued)return schedule();});
      return work;
    }
    return Object.freeze({publish(snapshot) {
      queued=snapshot.enabled?{enabled:true,day:snapshot.day,minutes:snapshot.minutes,goal:snapshot.goal,sessions:snapshot.sessions}:{enabled:false};
      return schedule();
    }});
  }
  function zoomStep(values,current,delta) {
    const steps=values.map(Number).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
    if(!steps.length)return null;
    if(delta===0)return steps.includes(100)?100:steps[0];
    if(delta<0)return [...steps].reverse().find(v=>v<Number(current))??steps[0];
    return steps.find(v=>v>Number(current))??steps.at(-1);
  }
  globalThis.BilvionToolsCore=Object.freeze({widgetSnapshot,publisher,zoomStep});
})();
