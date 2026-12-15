(function(){
const E=globalThis.BILVIONEXAMS34, get=id=>document.getElementById(id);
const exam=get('multiExam34'),topic=get('multiTopic34');if(!exam||!topic||!E)return;
const records=[];const cursor=new Map(),R=globalThis.BILVIONREVIEW34;
const P=globalThis.BILVIONPRACTICE34;
let reviews=new Map(),events=[],pending=[],syncing=false,scope=null;const O=globalThis.BILVIONOUTBOX34;const writes=new Set();function persist(e){if(!scope)return;const p=O.put(scope,"review",e).catch(()=>{syncStatus.textContent="Yerel tekrar kaydı başarısız.";});writes.add(p);p.finally(()=>writes.delete(p));}
const syncButton=get('multiReviewSync34'),syncStatus=get('multiReviewSyncStatus34');
async function syncReview(){if(syncing)return;syncing=true;syncButton.disabled=true;try{const verified=await O.verifiedScope();if(scope&&scope!==verified)throw Error("Account changed");if(!scope){scope=verified;O.subscribe(scope,"review",()=>{syncStatus.textContent="Başka sekmede tekrar geçmişi güncellendi; eşitle düğmesiyle yenile.";});}await O.exclusive(scope,"review",async()=>{if(await O.verifiedScope()!==scope)throw Error("Account changed");await Promise.all([...writes]);const saved=await O.list(scope,"review");pending=[...new Map([...saved,...pending].map(e=>[e.id,e])).values()];for(const e of [...pending]){const response=await fetch('/api/exam-review',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Bilvion-Exam-Scope':scope},body:JSON.stringify(e)});if(!response.ok)throw Error('write');await O.remove(scope,"review",e.id);pending=pending.filter(x=>x.id!==e.id);}const response=await fetch('/api/exam-review',{credentials:'same-origin',cache:'no-store',headers:{'X-Bilvion-Exam-Scope':scope}});if(!response.ok)throw Error('read');const data=await response.json();if(!Array.isArray(data.events))throw Error('format');const merged=[...data.events,...pending];const next=R.replay(merged);events=merged;reviews=next;renderReview();syncStatus.textContent=pending.length?'Yeni kayıtlar eşitleme bekliyor.':'Tekrar geçmişi eşitlendi.';O.notify(scope,"review");});}catch{syncStatus.textContent='Eşitleme tamamlanamadı. Oturum kayıtları korunuyor.';}finally{syncing=false;syncButton.disabled=false;}}
syncButton.onclick=syncReview;const auto=get("multiReviewAutoSync34");auto.onchange=()=>{if(auto.checked)syncReview();};globalThis.addEventListener?.("online",()=>{if(auto.checked&&scope)syncReview();});
function renderReview(){const M=globalThis.BILVIONMEMORY34,host=get('multiMemorySummary34');if(M&&host){const ids=new Set(P.questions(exam.value).map(q=>q.id));const states=[...M.replay(events).entries()].filter(([id])=>ids.has(id)).map(([,s])=>s);const now=Date.now();host.textContent=states.length?'Deneysel hafıza modeli: '+states.length+' soru | Ortalama tahmini hatırlama: %'+Math.round(100*states.reduce((sum,s)=>sum+M.retention(Math.max(0,now-s.at)/86400000,s.stability),0)/states.length):'Hafıza analizi için soru çöz.';}const pool=P.questions(exam.value),rows=[...reviews.values()].filter(r=>pool.some(q=>q.id===r.id));get('multiReviewSummary34').textContent='Vadesi gelen: '+R.due(rows).length+' | Yanlış cevap geçmişi olan soru: '+rows.filter(r=>r.wrong>0).length;}
function options(node,values){node.textContent='';for(const value of values){const o=document.createElement('option');o.value=value;o.textContent=value;node.append(o);}}
function render(){get('multiPlan34').textContent=E.plan(exam.value,records).map(x=>x.topic+': '+(x.accuracy===null?'Henüz ölçülmedi':Math.round(x.accuracy*100)+'%')).join(' | ');}
function change(){options(topic,E.catalog[exam.value]);get("multiQuestion34").textContent="";get("multiScheduleResult34").textContent="";render();if(typeof P!=="undefined")renderReview();}
options(exam,Object.keys(E.catalog));exam.value=Object.keys(E.catalog)[0];exam.onchange=change;change();
get('multiSave34').onclick=()=>{try{
const nums=['multiCorrect34','multiWrong34','multiBlank34'].map(id=>{const v=get(id).value;if(v.trim()==='')throw Error('empty');return Number(v);});
const result=E.summarize(...nums,Number(get('multiPenalty34').value));
if(!nums.some(Boolean))throw Error('empty result');
records.push({exam:exam.value,topic:topic.value,...result});
get('multiResult34').textContent='Net: '+result.net.toFixed(2)+' | Puan tahmini değildir.';render();
}catch{get('multiResult34').textContent='Geçerli, negatif olmayan tam sayılar gir.';}};
get('multiSchedule34').onclick=()=>{const host=get('multiScheduleResult34');host.textContent='';try{const rows=globalThis.BILVIONPLAN34.schedule(E.plan(exam.value,records),Number(get('multiMinutes34').value));for(const r of rows){const p=document.createElement('p');p.textContent=r.topic+' — '+r.minutes+' dk — '+r.reason;host.append(p);}}catch{host.textContent='15–720 dakika arasında tam sayı gir.';}};
function practice(review=false,adaptive=false){
const host=get('multiQuestion34');host.textContent='';
const pool=P.questions(exam.value);if(!pool.length)return;const index=cursor.get(exam.value)||0;const pending=R.due([...reviews.values()]).find(r=>pool.some(q=>q.id===r.id));const M=globalThis.BILVIONMEMORY34;const chosen=adaptive&&M?M.prioritize(pool.map(q=>q.id),M.replay(events))[0]:null;const q=adaptive?pool.find(q=>q.id===chosen?.id):review?pool.find(q=>q.id===pending?.id):pool[index%pool.length];if(!q){get("multiReviewStatus34").textContent="Şu anda vadesi gelen soru yok.";return;}if(!review&&!adaptive)cursor.set(exam.value,index+1);
const stem=document.createElement('p');stem.textContent=(adaptive?'Adaptif':review?'Tekrar':(index%pool.length+1)+' / '+pool.length)+' — '+q.stem;host.append(stem);
const buttons=[];let answered=false;
q.options.forEach((option,i)=>{const b=document.createElement('button');b.className='btn tus-choice33';b.textContent=option;buttons.push(b);host.append(b);b.onclick=()=>{
if(answered)return;answered=true;
const r=P.evaluate(q.id,i);const event={id:crypto.randomUUID(),question_id:q.id,correct:r.correct,at:Date.now()};events.push(event);pending.push(event);persist(event);const next=R.record(reviews.get(q.id),q.id,r.correct,event.at);reviews.set(q.id,next);renderReview();syncStatus.textContent="Yeni tekrar kaydı eşitleme bekliyor.";if(auto.checked)syncReview();get("multiReviewStatus34").textContent="Sonraki tekrar: "+new Date(next.due).toLocaleString();buttons.forEach(x=>x.disabled=true);
const feedback=document.createElement('p');feedback.textContent=(r.correct?'Doğru. ':'Yanlış. Doğru cevap: '+q.options[r.answer]+'. ')+r.explanation;host.append(feedback);
records.push({exam:q.exam,topic:q.topic,...E.summarize(r.correct?1:0,r.correct?0:1,0,Number(get('multiPenalty34').value))});render();
};});
}
get("multiPractice34").onclick=()=>practice();get("multiAdaptive34").onclick=()=>practice(false,true);get("multiReview34").onclick=()=>practice(true);
})();