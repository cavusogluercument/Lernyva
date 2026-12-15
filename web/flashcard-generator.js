(function(root){
'use strict';
async function generate(exam,rows,{includeBlank=false,now=Date.now(),core=root.BILVIONFLASHCARDS}={}){
 if(typeof exam!=='string'||!exam.trim()||!Array.isArray(rows)||!core)throw Error('Invalid generation input');
 const cards=new Map();
 for(const r of rows){
  if(!r||r.correct!==false||(!includeBlank&&r.selected==null)||typeof r.stem!=='string'||!Array.isArray(r.choices)||!Number.isInteger(r.answer)||typeof r.choices[r.answer]!=='string'||typeof r.topic!=='string')continue;
  const front=r.stem.trim(),back=[r.choices[r.answer],r.explanation].filter(x=>typeof x==='string'&&x.trim()).join('\n\n').trim();
  if(!front||!back)continue;
  const key=JSON.stringify([exam,r.topic,front,back]);
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
  const id=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
  if(!cards.has(id))cards.set(id,{...core.create({id,exam,topic:r.topic,front,back},now),origin:r.selected==null?'blank-answer':'wrong-answer'});
 }
 return [...cards.values()];
}
async function saveNew(scope,cards,store=root.BILVIONFLASHCARDSTORE){
 if(!store||typeof store.add!=='function')throw Error('Atomic insert support required');
 let added=0;for(const card of cards)if(await store.add(scope,card))added++;
 return {added,skipped:cards.length-added};
}
root.BILVIONFLASHCARDGEN={generate,saveNew};
})(globalThis);
