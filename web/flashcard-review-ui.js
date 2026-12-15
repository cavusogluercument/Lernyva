(function(root){
'use strict';
async function mount(host){
 const C=root.BILVIONFLASHCARDS,S=root.BILVIONFLASHCARDSTORE,O=root.BILVIONOUTBOX34;
 if(!host||!C||!S||!O||!root.BILVIONSPACED)throw Error('Flashcard dependencies unavailable');
 const scope=await O.verifiedScope();
 const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
 const status=make('p'),form=make('form'),results=make('div'),search=make('input'),filter=make('input');
 search.placeholder='Kart ara';filter.placeholder='Sınav filtresi';
 const mistakes=make('div'),onlyWrong=make('input');onlyWrong.type='checkbox';const wrongLabel=make('label',' Yalnızca yanlış cevap kartları');wrongLabel.prepend(onlyWrong);const fields={};for(const [key,label] of Object.entries({exam:'Sınav',topic:'Konu',front:'Soru',back:'Cevap'})){const l=make('label',label+' '),i=make('input');i.required=true;i.maxLength=10000;fields[key]=i;l.append(i);form.append(l);}
 const submit=make('button','Kart kaydet');submit.type='submit';form.append(submit);
 let busy=false,editing=null;const quiz=make('div'),start=make('button','Yanlışlardan mini sınav');start.type='button';const quizLimit=make('input'),quizTopic=make('input');quizLimit.type='number';quizLimit.min='1';quizLimit.max='100';quizLimit.value='10';quizLimit.setAttribute('aria-label','Mini sınav soru sayısı');quizTopic.placeholder='Mini sınav konusu (isteğe bağlı)';quizTopic.setAttribute('aria-label','Mini sınav konusu');
 async function run(fn){if(busy)return;busy=true;try{await fn();status.textContent='';}catch(e){status.textContent='İşlem tamamlanamadı: '+e.message;}finally{busy=false;}}
 async function render(){const all=await S.list(scope,{exam:filter.value.trim()||undefined,query:search.value});const cards=onlyWrong.checked?all.filter(c=>c.origin==='wrong-answer'):all;const summary=root.BILVIONMISTAKES?.summarize(all);mistakes.replaceChildren();if(summary){mistakes.append(make('h3','Yanlış sorular defteri'),make('p',summary.total+' yanlış kart · '+summary.due+' tekrar bekliyor'));for(const g of summary.topics)mistakes.append(make('p',g.exam+' · '+g.topic+': '+g.due+'/'+g.total+' tekrar bekliyor, '+g.reviewed+' çalışılmış'));}const due=new Set(C.queue(cards,{limit:500}).map(c=>c.id));results.replaceChildren(make('p','Kart: '+cards.length+' · Bekleyen (en fazla 500): '+due.size));for(const c of cards){const row=make('article'),answer=make('p',c.back);answer.hidden=true;row.append(make('h4',c.exam+' · '+c.topic),make('p',c.front),answer);const button=(label,fn)=>{const b=make('button',label);b.type='button';b.onclick=fn;row.append(b);return b;};button('Cevabı göster',()=>{answer.hidden=!answer.hidden;});button('Düzenle',()=>{editing=c;for(const k of Object.keys(fields))fields[k].value=c[k];});button('Sil',()=>run(async()=>{if(!confirm('Kart silinsin mi?'))return;await S.remove(scope,c.id);if(editing?.id===c.id){editing=null;form.reset();}await render();}));if(due.has(c.id))for(const [q,label] of [[0,'Hatırlayamadım'],[3,'Zor'],[4,'Orta'],[5,'Kolay']])button(label,()=>run(async()=>{if(answer.hidden)throw Error('Önce cevabı gösterin');await S.put(scope,C.review(c,q));await render();}));results.append(row);}}
 start.onclick=()=>run(async()=>{
 const Q=root.BILVIONMISTAKEQUIZ;if(!Q)throw Error('Sınav motoru yüklenmedi');
 const cards=Q.build(await S.list(scope,{exam:filter.value.trim()||undefined,query:search.value}),{limit:Number(quizLimit.value),topic:quizTopic.value.trim()||undefined});
 const ratings=Object.create(null),sessionId=crypto.randomUUID(),sessionExam=cards.every(c=>c.exam===cards[0]?.exam)?cards[0]?.exam:'Karma';let i=0;
 async function next(){quiz.replaceChildren();if(i===cards.length){const r=Q.score(cards,ratings);quiz.append(make('p','Hatırlanan: '+r.correct+' / '+r.total+' · Başarı: %'+Math.round(r.accuracy*100)));try{await root.BILVIONMISTAKEHISTORY.save(scope,{...r,id:sessionId,exam:sessionExam,at:Date.now()});quiz.append(make('p','Sonuç kaydedildi.'));}catch(e){quiz.append(make('p','Sonuç kaydedilemedi: '+e.message));}return;}
 const c=cards[i],answer=make('p',c.back),reveal=make('button','Cevabı göster');answer.hidden=true;reveal.type='button';reveal.onclick=()=>{answer.hidden=false;};quiz.append(make('h4',(i+1)+' / '+cards.length),make('p',c.front),reveal,answer);
 for(const [q,label] of [[0,'Hatırlayamadım'],[3,'Zor'],[4,'Orta'],[5,'Kolay']]){const b=make('button',label);b.type='button';b.onclick=()=>run(async()=>{if(answer.hidden)throw Error('Önce cevabı gösterin');const fresh=(await S.list(scope)).find(x=>x.id===c.id);if(!fresh)throw Error('Kart artık mevcut değil');await S.put(scope,C.review(fresh,q));ratings[c.id]=q;i++;await next();await render();});quiz.append(b);}
 }
 if(!cards.length){quiz.replaceChildren(make('p','Uygun yanlış kart bulunamadı.'));return;}await next();
 });
 form.onsubmit=e=>{e.preventDefault();void run(async()=>{const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));const card=editing?{...editing,...data}:C.create({id:crypto.randomUUID(),...data});await S.put(scope,card);editing=null;form.reset();await render();});};
 search.onchange=filter.onchange=onlyWrong.onchange=()=>run(render);
 host.replaceChildren(form,search,filter,wrongLabel,status,mistakes,quizLimit,quizTopic,start,quiz,results);await render();
}
root.BILVIONFLASHCARDUI={mount};
})(globalThis);
