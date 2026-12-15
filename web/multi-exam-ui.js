(function(){
const E=globalThis.BILVIONEXAMS34, get=id=>document.getElementById(id);
const exam=get('multiExam34'),topic=get('multiTopic34');if(!exam||!topic||!E)return;
const records=[];
function options(node,values){node.textContent='';for(const value of values){const o=document.createElement('option');o.value=value;o.textContent=value;node.appendChild(o);}}
function render(){get('multiPlan34').textContent=E.plan(exam.value,records).map(x=>x.topic+': '+(x.accuracy===null?'Henüz ölçülmedi':Math.round(x.accuracy*100)+'%')).join(' | ');}
function change(){options(topic,E.catalog[exam.value]);render();}
options(exam,Object.keys(E.catalog));exam.onchange=change;change();
get('multiSave34').onclick=()=>{try{
const nums=['multiCorrect34','multiWrong34','multiBlank34'].map(id=>{const v=get(id).value;if(v.trim()==='')throw Error('empty');return Number(v);});
const result=E.summarize(...nums,Number(get('multiPenalty34').value));
if(!nums.some(Boolean))throw Error('empty result');
records.push({exam:exam.value,topic:topic.value,...result});
get('multiResult34').textContent='Net: '+result.net.toFixed(2)+' | Puan tahmini değildir.';render();
}catch{get('multiResult34').textContent='Geçerli, negatif olmayan tam sayılar gir.';}};
})();
