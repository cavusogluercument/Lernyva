(function(root){
'use strict';
function analyze(attempts,now=Date.now()){
 if(!Array.isArray(attempts)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid analytics input');
 const seen=new Set(),topics=new Map(),days=new Map();
 const empty=()=>({correct:0,wrong:0,blank:0,durationMs:0,count:0});
 const total=empty();
 function add(s,a){s[a.outcome]++;s.count++;s.durationMs+=a.durationMs;}
 function summary(s){return {...s,accuracy:s.correct+s.wrong?s.correct/(s.correct+s.wrong):null,averageSeconds:s.count?s.durationMs/s.count/1000:null};}
 for(const a of attempts){
 if(!a||typeof a.id!=='string'||!a.id||seen.has(a.id)||typeof a.exam!=='string'||!a.exam||typeof a.topic!=='string'||!a.topic||!['correct','wrong','blank'].includes(a.outcome)||!Number.isSafeInteger(a.timestamp)||a.timestamp<0||a.timestamp>now||!Number.isSafeInteger(a.durationMs)||a.durationMs<0||a.durationMs>86400000)continue;
 seen.add(a.id);add(total,a);
 const key=JSON.stringify([a.exam,a.topic]);if(!topics.has(key))topics.set(key,{exam:a.exam,topic:a.topic,...empty()});add(topics.get(key),a);
 const day=new Date(a.timestamp).toISOString().slice(0,10);if(!days.has(day))days.set(day,{day,...empty()});add(days.get(day),a);
 }
 const rows=[...topics.values()].map(summary);
 return {total:summary(total),topics:rows,days:[...days.values()].map(summary).sort((a,b)=>a.day.localeCompare(b.day)),weak:rows.filter(x=>x.correct+x.wrong>=5&&x.accuracy<.6).sort((a,b)=>a.accuracy-b.accuracy),strong:rows.filter(x=>x.correct+x.wrong>=5&&x.accuracy>=.8).sort((a,b)=>b.accuracy-a.accuracy)};
}
async function load(store,now=Date.now()){
 const rows=[],seen=new Set();let cursor='';
 for(let i=0;i<100;i++){const p=await store.page(cursor);if(!Array.isArray(p.attempts))throw Error('Invalid page');rows.push(...p.attempts);if(!p.more)return {...analyze(rows,now),truncated:false};if(typeof p.next!=='string'||!p.next||p.next===cursor||seen.has(p.next))throw Error('Invalid cursor');seen.add(p.next);cursor=p.next;}
 return {...analyze(rows,now),truncated:true};
}
root.BILVIONOfflineAnalytics=Object.freeze({analyze,load});
})(globalThis);
