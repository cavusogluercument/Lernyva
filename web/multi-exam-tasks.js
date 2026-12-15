(function(root){'use strict';
function tasks(exam,rows){if(typeof exam!=='string'||!Array.isArray(rows))throw Error('Invalid plan');const seen=new Set(),out=[];for(const r of rows){if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Array.isArray(r.tasks))throw Error('Invalid day');for(const t of r.tasks){if(typeof t.topic!=='string'||!Number.isSafeInteger(t.minutes)||t.minutes<1)throw Error('Invalid task');const id=JSON.stringify([exam,r.date,t.topic,t.minutes]);if(seen.has(id))throw Error('Duplicate task');seen.add(id);out.push({id,exam,date:r.date,topic:t.topic,minutes:t.minutes});}}return out;}
function toggle(items,completed,id,checked){if(!items.some(t=>t.id===id)||typeof checked!=='boolean')throw Error('Invalid completion');const next=new Set(completed);if(checked)next.add(id);else next.delete(id);return next;}
function progress(items,completed){let total=0,done=0,count=0;for(const t of items){total+=t.minutes;if(completed.has(t.id)){done+=t.minutes;count++;}}return {totalTasks:items.length,completedTasks:count,totalMinutes:total,completedMinutes:done,percent:total?Math.round(done/total*100):null};}
root.BILVIONTASKS34=Object.freeze({tasks,toggle,progress});
})(globalThis);
