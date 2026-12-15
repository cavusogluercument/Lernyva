(function(root){
'use strict';
async function collect(fetchPage,limit=10000){
 const rows=[],seen=new Set();let cursor='';
 do{const p=await fetchPage(cursor);if(!Array.isArray(p.rows))throw Error('Invalid page');for(const row of p.rows){if(seen.has(row.id))throw Error('Duplicate record');seen.add(row.id);rows.push(row);if(rows.length>limit)throw Error('Review capacity exceeded');}if(!p.more)return rows;if(typeof p.next!=='string'||p.next<=cursor)throw Error('Invalid cursor');cursor=p.next;}while(true);
}
async function dashboard(reviewStore,attemptStore,now=Date.now()){
 const due=await collect(cursor=>reviewStore.duePage(cursor,now));
 const attempts=await collect(async cursor=>{const p=await attemptStore.page(cursor);return {rows:p.attempts,more:p.more,next:p.next};});
 const latest=new Map();
 for(const a of attempts){const key=JSON.stringify([a.exam,a.questionId]),old=latest.get(key);if(!old||a.timestamp>old.timestamp||(a.timestamp===old.timestamp&&a.id>old.id))latest.set(key,a);}
 const wrong=[...latest.values()].filter(a=>a.outcome==='wrong').sort((a,b)=>b.timestamp-a.timestamp);
 due.sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id));
 return {due,overdue:due.filter(a=>now-a.due>=86400000).length,wrong,attemptCount:attempts.length};
}
root.BILVIONDailyReview=Object.freeze({dashboard});
})(globalThis);
