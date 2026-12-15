(function(){
const E=globalThis.BILVIONEXAMS34, get=id=>document.getElementById(id);
const exam=get('multiExam34'),topic=get('multiTopic34');if(!exam||!topic||!E)return;
const records=[];const cursor=new Map(),reviews=new Map(),R=globalThis.BILVIONREVIEW34;
function options(node,values){node.textContent='';for(const value of values){const o=document.createElement('option');o.value=value;o.textContent=value;node.append(o);}}
function render(){get('multiPlan34').textContent=E.plan(exam.value,records).map(x=>x.topic+': '+(x.accuracy===null?'Henüz ölçülmedi':Math.round(x.accuracy*100)+'%')).join(' | ');}
function change(){options(topic,E.catalog[exam.value]);get("multiQuestion34").textContent="";get("multiScheduleResult34").textContent="";render();}
options(exam,Object.keys(E.catalog));exam.value=Object.keys(E.catalog)[0];exam.onchange=change;change();
get('multiSave34').onclick=()=>{try{
const nums=['multiCorrect34','multiWrong34','multiBlank34'].map(id=>{const v=get(id).value;if(v.trim()==='')throw Error('empty');return Number(v);});
const result=E.summarize(...nums,Number(get('multiPenalty34').value));
if(!nums.some(Boolean))throw Error('empty result');
records.push({exam:exam.value,topic:topic.value,...result});
get('multiResult34').textContent='Net: '+result.net.toFixed(2)+' | Puan tahmini değildir.';render();
}catch{get('multiResult34').textContent='Geçerli, negatif olmayan tam sayılar gir.';}};
get('multiSchedule34').onclick=()=>{const host=get('multiScheduleResult34');host.textContent='';try{const rows=globalThis.BILVIONPLAN34.schedule(E.plan(exam.value,records),Number(get('multiMinutes34').value));for(const r of rows){const p=document.createElement('p');p.textContent=r.topic+' — '+r.minutes+' dk — '+r.reason;host.append(p);}}catch{host.textContent='15–720 dakika arasında tam sayı gir.';}};
const P=globalThis.BILVIONPRACTICE34;
function practice(review=false){
const host=get('multiQuestion34');host.textContent='';
const pool=P.questions(exam.value);if(!pool.length)return;const index=cursor.get(exam.value)||0;const pending=R.due([...reviews.values()]).find(r=>pool.some(q=>q.id===r.id));const q=review?pool.find(q=>q.id===pending?.id):pool[index%pool.length];if(!q){get("multiReviewStatus34").textContent="Şu anda vadesi gelen soru yok.";return;}if(!review)cursor.set(exam.value,index+1);
const stem=document.createElement('p');stem.textContent=(review?'Tekrar':(index%pool.length+1)+' / '+pool.length)+' — '+q.stem;host.append(stem);
const buttons=[];let answered=false;
q.options.forEach((option,i)=>{const b=document.createElement('button');b.className='btn tus-choice33';b.textContent=option;buttons.push(b);host.append(b);b.onclick=()=>{
if(answered)return;answered=true;
const r=P.evaluate(q.id,i);const next=R.record(reviews.get(q.id),q.id,r.correct);reviews.set(q.id,next);get("multiReviewStatus34").textContent="Sonraki tekrar: "+new Date(next.due).toLocaleString();buttons.forEach(x=>x.disabled=true);
const feedback=document.createElement('p');feedback.textContent=(r.correct?'Doğru. ':'Yanlış. Doğru cevap: '+q.options[r.answer]+'. ')+r.explanation;host.append(feedback);
records.push({exam:q.exam,topic:q.topic,...E.summarize(r.correct?1:0,r.correct?0:1,0,Number(get('multiPenalty34').value))});render();
};});
}
get("multiPractice34").onclick=()=>practice();get("multiReview34").onclick=()=>practice(true);
})();