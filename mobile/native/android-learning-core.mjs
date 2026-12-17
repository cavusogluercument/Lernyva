// BILVION v17: deterministic local retrieval and planning. No network, embeddings,
// invented page numbers or simulated exam score.
const fold=s=>String(s??'').toLocaleLowerCase('tr-TR').normalize('NFKD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
const STOP=new Set('ve veya ile icin olan olarak bir bu su da de ne nasil neden hangi nedir kim hakkinda bana anlat acikla the and of in to for is are a an what how why'.split(' '));
const words=s=>fold(s).match(/[\p{L}\p{N}]{2,}/gu)||[];
const stem=w=>w.length>6?w.replace(/(?:larindan|lerinden|larinin|lerinin|lardan|lerden|lari|leri|lar|ler|dan|den|nin|nun|dir|tir)$/,''):w;
const tokens=s=>words(s).filter(w=>!STOP.has(w)).map(stem);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const SEARCH_LIMITS=Object.freeze({docs:100,totalChars:1800000,perDoc:200000,results:12,chunk:540});
function chunks(text,max){
 const out=[];let cursor=0;
 while(cursor<max){let end=Math.min(max,cursor+SEARCH_LIMITS.chunk);
  if(end<max){const part=text.slice(cursor,end),n=Math.max(part.lastIndexOf('\n'),part.lastIndexOf('. '),part.lastIndexOf('? '),part.lastIndexOf('! '));if(n>220)end=cursor+n+1;else{const s=part.lastIndexOf(' ');if(s>350)end=cursor+s;}}
  const raw=text.slice(cursor,end);const snippet=raw.trim();if(snippet.length>=25)out.push({offset:cursor+raw.indexOf(snippet),text:snippet});
  if(end<=cursor)break;cursor=end;
 }
 return out;
}
export function searchSources(documents,query,{scope='all',limit=SEARCH_LIMITS.results}={}){
 const q=[...new Set(tokens(query))].slice(0,16);if(!q.length)return {hits:[],searched:0,truncated:false};
 const selected=(Array.isArray(documents)?documents:[]).filter(d=>d&&['resource','note','lecture','ocr'].includes(d.kind)&&(scope==='all'||d.kind===scope)&&typeof d.id==='string'&&typeof d.text==='string'&&d.text.trim());
 let remaining=SEARCH_LIMITS.totalChars,searched=0,truncated=selected.length>SEARCH_LIMITS.docs,rows=[];
 for(const d of selected.slice(0,SEARCH_LIMITS.docs)){
  if(remaining<=0){truncated=true;break}const n=Math.min(d.text.length,SEARCH_LIMITS.perDoc,remaining);if(n<d.text.length)truncated=true;remaining-=n;searched++;
  const titleWords=new Set(tokens(d.title+' '+(d.topic||''))),titleHit=q.filter(w=>titleWords.has(w)).length;
  for(const c of chunks(d.text,n)){const bag=tokens(c.text);if(!bag.length)continue;const tf=new Map();for(const w of bag)tf.set(w,(tf.get(w)||0)+1);const matches=q.filter(w=>tf.has(w));if(!matches.length)continue;rows.push({doc:d,c,tf,len:bag.length,matches,titleHit});}
 }
 // IDF over matched passages (only used to rank, never presented as confidence).
 const df=new Map(q.map(w=>[w,rows.filter(r=>r.tf.has(w)).length]));const mean=rows.reduce((s,r)=>s+r.len,0)/Math.max(1,rows.length);
 for(const row of rows){let bm=0;for(const w of row.matches){const f=row.tf.get(w),idf=Math.log(1+(rows.length-(df.get(w)||0)+.5)/((df.get(w)||0)+.5));bm+=idf*f*2.2/(f+1.2*(.25+.75*row.len/Math.max(1,mean)));}
  row.score=bm+2.5*row.matches.length/q.length+.4*row.titleHit/q.length;
  const phrase=fold(query).trim();if(phrase.length>=5&&fold(row.c.text).includes(phrase))row.score+=4;
 }
 rows.sort((a,b)=>b.score-a.score||b.matches.length-a.matches.length||a.c.offset-b.c.offset);
 const hits=[],perDoc=new Map(),seen=new Set(),max=clamp(Number(limit)||12,1,12);
 for(const r of rows){const id=r.doc.kind+':'+r.doc.id,key=fold(r.c.text);if(seen.has(key)||(perDoc.get(id)||0)>=3)continue;seen.add(key);perDoc.set(id,(perDoc.get(id)||0)+1);hits.push({id:r.doc.id,kind:r.doc.kind,resourceId:r.doc.resourceId,page:r.doc.page,title:String(r.doc.title||'').slice(0,120),topic:String(r.doc.topic||'').slice(0,120),text:r.c.text,offset:r.c.offset,matched:r.matches.length,terms:q.length});if(hits.length>=max)break;}
 return {hits,searched,truncated};
}
// Prioritize actual objective errors; preserve existing Synapse due/priority
// signals and keep practice/self ratings separate from objective performance.
export function dailyReview(rows,{minutes=15,minutesPerQuestion=2}={}){
 const due=(Array.isArray(rows)?rows:[]).filter(x=>x?.q?.id&&x.due===true);
 const rank=r=>{const objective=r.channels?.objective;return (objective&&objective.result!=='correct'?100:0)+(Number(r.priority)||0)};
 const sorted=due.slice().sort((a,b)=>rank(b)-rank(a)||String(a.q.id).localeCompare(String(b.q.id)));
 const budget=clamp(Math.round(Number(minutes)||15),5,60),size=clamp(Math.floor(budget/clamp(Number(minutesPerQuestion)||2,1,5)),1,20);
 const picked=[],seen=new Set();for(const r of sorted){if(seen.has(r.q.id))continue;seen.add(r.q.id);if(picked.length<size)picked.push(r);}
 const topics=new Map();for(const r of picked){const topic=r.q.topic||'Genel';topics.set(topic,(topics.get(topic)||0)+1);}
 return {picked,total:seen.size,budget,wrong:picked.filter(r=>r.channels?.objective&&r.channels.objective.result!=='correct').length,topics:[...topics].map(([name,count])=>({name,count})),estimatedMinutes:picked.length*clamp(Number(minutesPerQuestion)||2,1,5)};
}
export function companionProgress(sessions,today,target=60){
 const valid=(Array.isArray(sessions)?sessions:[]).filter(s=>Number.isFinite(Number(s?.minutes))&&Number(s.minutes)>0);
 const recent=valid.filter(s=>s.day===today),all=valid.reduce((a,s)=>a+Number(s.minutes),0),minutes=recent.reduce((a,s)=>a+Number(s.minutes),0);
 const steps=[0,60,300,900,1800,3600],level=steps.reduce((n,x,i)=>all>=x?i:n,0);
 const next=steps[level+1]??null,prior=steps[level];
 return {minutes:Math.round(minutes),total:Math.round(all),sessions:recent.length,level,next,progress:next===null?1:clamp((all-prior)/(next-prior),0,1),target:clamp(Number(target)||60,10,480)};
}
// Make actual source-linked oral prompts from extracted source questions.
// Model follow-ups and feedback are handled by the existing Viva engine.
export function oralQuestions(quizzes,doc,language='tr'){
 const seen=new Set(),out=[];for(const q of quizzes||[]){
  if(typeof q?.question!=='string'||typeof q.answer!=='string'||typeof q.evidence!=='string'||!q.evidence.includes(q.answer)||!q.evidence.trim())continue;
  const prompt=(language==='en'?'Explain the following source statement in your own words, including its missing key term: ':'Kaynak ifadesini eksik anahtar kavramıyla birlikte kendi cümlelerinle açıkla: ')+q.question;
  if(seen.has(prompt))continue;seen.add(prompt);out.push({question:prompt,answer:q.evidence,evidence:q.evidence,kind:'oral',topic:String(doc.topic||doc.title||'Genel').slice(0,120),source:String(doc.title||'Kaynak').slice(0,120)+(doc.kind==='lecture'?' · transcript':'')});
  if(out.length===8)break;
 }return out;
}
