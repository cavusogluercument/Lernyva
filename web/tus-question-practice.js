'use strict';
const TQ33=BILVIONTUSQUESTIONS,TR33=BILVIONTUSREVIEW,TQ_KEY33='bilvion-tus-question-practice-v1';
let tqState33;try{tqState33=JSON.parse(localStorage.getItem(TQ_KEY33)||'{}')}catch{tqState33={}}
if(!tqState33||typeof tqState33!=='object'||Array.isArray(tqState33))tqState33={};
tqState33.attempts=Array.isArray(tqState33.attempts)?tqState33.attempts.filter(x=>x&&typeof x.id==='string'&&typeof x.correct==='boolean').slice(-5000):[];
tqState33.wrong=Array.isArray(tqState33.wrong)?[...new Set(tqState33.wrong.filter(x=>TQ33.questions.some(q=>q.id===x)))]:[];tqState33.reviews=tqState33.reviews&&typeof tqState33.reviews==='object'&&!Array.isArray(tqState33.reviews)?tqState33.reviews:{};
let tqCurrent33=null,tqAnswered33=false,tqQueue33=[],tqIndex33=0,tqFilter33='all';
function saveTQ33(){try{localStorage.setItem(TQ_KEY33,JSON.stringify(tqState33));return true}catch{$('tusQuestionStatus33').textContent='Soru geçmişi kaydedilemedi. Depolama alanını kontrol et.';return false}}
function renderTQStats33(){const n=tqState33.attempts.length,correct=tqState33.attempts.filter(x=>x.correct).length,wrong=tqState33.wrong.length,due=TR33.summarize(tqState33.reviews).due;$('tusQuestionStats33').replaceChildren(...[['Çözülen',n],['Doğru',correct],['Yanlış listesi',wrong],['Tekrar zamanı',due],['Başarı',n?Math.round(correct/n*100)+'%':'—']].map(([a,b])=>{let box=el('div','metric-box');box.append(el('small','',a),el('b','',String(b)));return box}))}
function filteredTQ33(){let subject=$('tusQuestionSubject33').value,difficulty=$('tusQuestionDifficulty33').value;let list=TQ33.list({subject,difficulty});if(tqFilter33==='basic')list=list.filter(x=>x.area==='Temel Bilimler');if(tqFilter33==='clinical')list=list.filter(x=>x.area==='Klinik Bilimler');if(tqFilter33==='wrong')list=list.filter(x=>tqState33.wrong.includes(x.id));if(tqFilter33==='due')list=list.filter(x=>!!tqState33.reviews[x.id]&&TR33.isDue(tqState33.reviews[x.id]));return list}
function startTQ33(){let list=filteredTQ33();if(!list.length){$('tusQuestionStatus33').textContent='Bu filtrede soru bulunmuyor. Filtreleri değiştir veya yanlış listene soru ekle.';return}tqQueue33=list.map(x=>x.id);for(let i=tqQueue33.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[tqQueue33[i],tqQueue33[j]]=[tqQueue33[j],tqQueue33[i]]}tqIndex33=0;showTQ33()}
function showTQ33(){if(!tqQueue33.length){$('tusQuestionCard33').replaceChildren(el('div','empty','Bu filtrede çözülecek soru kalmadı.'));return}tqCurrent33=TQ33.questions.find(x=>x.id===tqQueue33[tqIndex33]);tqAnswered33=false;let q=tqCurrent33,host=$('tusQuestionCard33'),head=el('div','cardhead');head.append(el('span','pill',q.area),el('span','muted',q.difficulty+' · '+(tqIndex33+1)+' / '+tqQueue33.length));let title=el('h3','',q.topic+' · '+q.stem),choices=el('div','tus-choice-list33');q.choices.forEach((choice,i)=>{let b=el('button','btn tus-choice33',String.fromCharCode(65+i)+'. '+choice);b.type='button';b.onclick=()=>answerTQ33(i);choices.append(b)});host.replaceChildren(head,title,choices);$('tusQuestionStatus33').textContent='Yanıtını seç. Cevap verdikten sonra açıklama ve kaynak başlığını göreceksin.';$('tusQuestionNext33').disabled=true;$('tusQuestionNext33').textContent='Sonraki soru';}
function answerTQ33(choice){
 if(tqAnswered33||!tqCurrent33)return;
 tqAnswered33=true;
 const result=TQ33.evaluate(tqCurrent33.id,choice);
 const q=tqCurrent33,host=$('tusQuestionCard33');
 const buttons=host.querySelectorAll('.tus-choice33');
 buttons.forEach((b,i)=>{
  b.disabled=true;
  if(i===result.answer)b.classList.add('tus-answer-correct33');
  else if(i===choice)b.classList.add('tus-answer-wrong33');
 });
 if(!result.correct){
  if(!tqState33.wrong.includes(q.id))tqState33.wrong.push(q.id);
 }else{
  tqState33.wrong=tqState33.wrong.filter(x=>x!==q.id);
 }
 tqState33.attempts.push({id:q.id,correct:result.correct,choice,created:Date.now()});
 if(!saveTQ33())return;
 const explain=el('div','notice tus-explanation33');
 explain.append(
  el('b','',result.correct?'Dogru cevap!':'Yanlis cevap.'),
  el('p','',result.explanation),
  el('small','muted','Kaynak basligi: '+result.reference)
 );
 host.append(explain);
 const review=el('div','stack tus-review33');
 review.append(
  el('b','','Aralikli tekrar: bu soruyu ne kadar hatirliyorsun?'),
  el('small','muted','Yanitin dogrulugundan bagimsiz olarak hatirlama duzeyini sec.')
 );
 const grades=[['Tekrar - 0',0],['Zor - 1',1],['Iyi - 2',2],['Kolay - 3',3]];
 grades.forEach(([label,grade])=>{
  const b=el('button','btn',label);
  b.type='button';
  b.onclick=()=>rateTQ33(q.id,grade,review);
  review.append(b);
 });
 host.append(review);
 $('tusQuestionStatus33').textContent=result.correct
  ?'Dogru yanit. Aciklamayi oku ve hatirlama duzeyini sec.'
  :'Bu soru yanlis listene eklendi. Aciklamayi oku ve hatirlama duzeyini sec.';
 $('tusQuestionNext33').disabled=true;
 renderTQStats33();
}
$('tusQuestionFilter33').onchange=()=>{tqFilter33=$('tusQuestionFilter33').value};
$('tusQuestionStart33').onclick=startTQ33;
$('tusQuestionNext33').onclick=()=>{if(!tqAnswered33)return;tqIndex33++;if(tqIndex33>=tqQueue33.length){$('tusQuestionCard33').replaceChildren(el('div','empty','Bu mini deneme tamamlandı. Yanlış listeni tekrar çözebilir veya yeni bir tur başlatabilirsin.'));$('tusQuestionNext33').disabled=true;$('tusQuestionStatus33').textContent='Tur tamamlandı.';return}showTQ33()};
$('tusQuestionBackup33').onclick=()=>{const payload={schema:1,exportedAt:new Date().toISOString(),attempts:tqState33.attempts.slice(-5000),wrong:tqState33.wrong,reviews:tqState33.reviews};download('bilvion-tus-study-backup.json',JSON.stringify(payload,null,2),'application/json;charset=utf-8');$('tusQuestionStatus33').textContent='TUS soru geçmişi ve tekrar planı JSON dosyası olarak dışa aktarıldı.'};
$('tusQuestionClear33').onclick=()=>{if(!confirm('Bu cihazdaki TUS soru çözüm geçmişi ve yanlış listen temizlensin mi?'))return;tqState33={attempts:[],wrong:[],reviews:{}};saveTQ33();renderTQStats33();$('tusQuestionCard33').replaceChildren(el('div','empty','Geçmiş temizlendi. Yeni bir soru turu başlatabilirsin.'));$('tusQuestionStatus33').textContent='Soru geçmişi temizlendi.'};
renderTQStats33();
