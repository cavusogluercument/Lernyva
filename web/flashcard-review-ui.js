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
 const analytics=make('section'),period=make('select'),report=make('div'),refresh=make('button','Performansı yenile');refresh.type='button';period.setAttribute('aria-label','Performans tarih aralığı');for(const d of [7,30,90,365]){const o=make('option',d+' gün');o.value=String(d);period.append(o);}period.value='30';analytics.append(make('h3','Mini sınav performansı'),period,refresh,report);const planner=make('section'),budget=make('input'),planButton=make('button','Günlük plan oluştur'),planOutput=make('div');budget.type='number';budget.min='5';budget.max='180';budget.value='30';budget.setAttribute('aria-label','Günlük çalışma süresi (dakika)');planButton.type='button';planner.append(make('h3','Akıllı çalışma planı'),budget,planButton,planOutput);let busy=false,editing=null;const quiz=make('div'),start=make('button','Yanlışlardan mini sınav');start.type='button';const quizLimit=make('input'),quizTopic=make('input');quizLimit.type='number';quizLimit.min='1';quizLimit.max='100';quizLimit.value='10';quizLimit.setAttribute('aria-label','Mini sınav soru sayısı');quizTopic.placeholder='Mini sınav konusu (isteğe bağlı)';quizTopic.setAttribute('aria-label','Mini sınav konusu');
 async function run(fn){if(busy)return;busy=true;try{await fn();status.textContent='';}catch(e){status.textContent='İşlem tamamlanamadı: '+e.message;}finally{busy=false;}}
 planButton.onclick=()=>run(async()=>{
 const P=root.BILVIONMISTAKEPLAN;if(!P)throw Error('Plan motoru yüklenmedi');
 const p=P.plan(await S.list(scope),{exam:filter.value.trim()||undefined,minutes:Number(budget.value)});
 planOutput.replaceChildren(make('p',p.allocated+' dakika planlandı · '+p.due+' bekleyen kart · '+p.remaining+' dakika boş'));
 for(const task of p.tasks){const row=make('div'),b=make('button','Bu konuyu çalış');b.type='button';b.onclick=()=>{filter.value=task.exam;quizTopic.value=task.topic;quizLimit.value=String(task.count);start.click();};row.append(make('p',task.exam+' · '+task.topic+' · '+task.count+' kart · '+task.minutes+' dk'),b);planOutput.append(row);}
 });
 async function renderAnalytics(){
 const H=root.BILVIONMISTAKEHISTORY,P=root.BILVIONMISTAKEPERFORMANCE;if(!H||!P)throw Error('Performans motoru yüklenmedi');
 const now=Date.now(),days=Number(period.value),exam=filter.value.trim()||undefined,rows=(await H.list(scope)).filter(r=>(!exam||r.exam===exam)&&r.at>=now-days*86400000&&r.at<=now),a=P.summarize(rows,{days,now,exam});
 report.replaceChildren(make('p',a.sessions+' oturum · '+a.total+' soru · '+(a.accuracy===null?'Henüz veri yok':'Başarı %'+Math.round(a.accuracy*100))));
 report.append(make('p',a.timedSessions?'Ölçülen aktif süre: '+Math.round(a.activeMs/60000)+' dk · Kart başına '+Math.round(a.averageMsPerQuestion/1000)+' sn ('+a.timedSessions+' ölçülen oturum)':'Henüz süre ölçümü yok'));for(const g of a.trend){const line=make('div'),bar=make('progress');bar.max=100;bar.value=g.accuracy*100;bar.setAttribute('aria-label',g.day+' başarı');line.append(make('span',g.day+' · %'+Math.round(g.accuracy*100)+' · '+(g.timedQuestions?Math.round(g.activeMs/60000)+' dk':'Süre kaydı yok')+' '),bar);report.append(line);}
 const history=make('details');history.append(make('summary','Son 100 oturum'));for(const r of rows.slice(0,100))history.append(make('p',new Date(r.at).toLocaleString('tr-TR')+' · '+r.exam+' · '+r.correct+' doğru / '+r.wrong+' yanlış / '+r.blank+' boş'));report.append(history);
 }
 refresh.onclick=period.onchange=()=>run(renderAnalytics);
 async function render(){const all=await S.list(scope,{exam:filter.value.trim()||undefined,query:search.value});const cards=onlyWrong.checked?all.filter(c=>c.origin==='wrong-answer'):all;const summary=root.BILVIONMISTAKES?.summarize(all);mistakes.replaceChildren();if(summary){mistakes.append(make('h3','Yanlış sorular defteri'),make('p',summary.total+' yanlış kart · '+summary.due+' tekrar bekliyor'));for(const g of summary.topics)mistakes.append(make('p',g.exam+' · '+g.topic+': '+g.due+'/'+g.total+' tekrar bekliyor, '+g.reviewed+' çalışılmış'));}const due=new Set(C.queue(cards,{limit:500}).map(c=>c.id));results.replaceChildren(make('p','Kart: '+cards.length+' · Bekleyen (en fazla 500): '+due.size));for(const c of cards){const row=make('article'),answer=make('p',c.back);answer.hidden=true;row.append(make('h4',c.exam+' · '+c.topic),make('p',c.front),answer);const button=(label,fn)=>{const b=make('button',label);b.type='button';b.onclick=fn;row.append(b);return b;};button('Cevabı göster',()=>{answer.hidden=!answer.hidden;});button('Düzenle',()=>{editing=c;for(const k of Object.keys(fields))fields[k].value=c[k];});button('Sil',()=>run(async()=>{if(!confirm('Kart silinsin mi?'))return;await S.remove(scope,c.id);if(editing?.id===c.id){editing=null;form.reset();}await render();}));if(due.has(c.id))for(const [q,label] of [[0,'Hatırlayamadım'],[3,'Zor'],[4,'Orta'],[5,'Kolay']])button(label,()=>run(async()=>{if(answer.hidden)throw Error('Önce cevabı gösterin');await S.put(scope,C.review(c,q));await render();}));results.append(row);}}
 start.onclick=()=>run(async()=>{
 const Q=root.BILVIONMISTAKEQUIZ;if(!Q)throw Error('Sınav motoru yüklenmedi');
 const cards=Q.build(await S.list(scope,{exam:filter.value.trim()||undefined,query:search.value}),{limit:Number(quizLimit.value),topic:quizTopic.value.trim()||undefined});
 const ratings=Object.create(null),sessionId=crypto.randomUUID(),sessionExam=cards.every(c=>c.exam===cards[0]?.exam)?cards[0]?.exam:'Karma';let i=0;const timer=root.BILVIONLEARNINGTIME.create();
 async function next(){quiz.replaceChildren();if(i===cards.length){const r=Q.score(cards,ratings),activeMs=timer.finish().activeMs;start.disabled=false;quiz.append(make('p','Hatırlanan: '+r.correct+' / '+r.total+' · Başarı: %'+Math.round(r.accuracy*100)));try{await root.BILVIONMISTAKEHISTORY.save(scope,{...r,id:sessionId,exam:sessionExam,at:Date.now(),activeMs});quiz.append(make('p','Sonuç kaydedildi. Aktif süre: '+Math.round(activeMs/1000)+' sn'));await renderAnalytics();}catch(e){quiz.append(make('p','Sonuç kaydedilemedi: '+e.message));}return;}
 const c=cards[i],answer=make('p',c.back),reveal=make('button','Cevabı göster');answer.hidden=true;reveal.type='button';reveal.onclick=()=>{answer.hidden=false;};const pause=make('button','Duraklat');pause.type='button';pause.onclick=()=>{if(timer.snapshot().state==='running'){timer.pause();pause.textContent='Devam et';}else{timer.resume();pause.textContent='Duraklat';}};quiz.append(pause,make('h4',(i+1)+' / '+cards.length),make('p',c.front),reveal,answer);
 for(const [q,label] of [[0,'Hatırlayamadım'],[3,'Zor'],[4,'Orta'],[5,'Kolay']]){const b=make('button',label);b.type='button';b.onclick=()=>run(async()=>{if(timer.snapshot().state!=='running')throw Error('Önce süreyi devam ettirin');if(answer.hidden)throw Error('Önce cevabı gösterin');const fresh=(await S.list(scope)).find(x=>x.id===c.id);if(!fresh)throw Error('Kart artık mevcut değil');await S.put(scope,C.review(fresh,q));ratings[c.id]=q;i++;await next();await render();});quiz.append(b);}
 }
 if(!cards.length){quiz.replaceChildren(make('p','Uygun yanlış kart bulunamadı.'));return;}timer.start();start.disabled=true;await next();
 });
 form.onsubmit=e=>{e.preventDefault();void run(async()=>{const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]));const card=editing?{...editing,...data}:C.create({id:crypto.randomUUID(),...data});await S.put(scope,card);editing=null;form.reset();await render();});};
 search.onchange=filter.onchange=onlyWrong.onchange=()=>run(render);
 host.replaceChildren(form,search,filter,wrongLabel,status,mistakes,analytics,planner,quizLimit,quizTopic,start,quiz,results);await render();await run(renderAnalytics);
}
root.BILVIONFLASHCARDUI={mount};
})(globalThis);
