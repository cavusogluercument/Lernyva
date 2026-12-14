const norm=s=>String(s??'').normalize('NFKC').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ').replace(/[.!?,;:]+$/,'');
const text=(s,n=4000)=>typeof s==='string'?s.slice(0,n):'';
export const selfModes=new Set(['open','oral','mechanism','clinical']);
export function grade(q,input){
 if(!q||selfModes.has(q.kind))return {mode:'self',correct:null};
 if(q.kind==='matching'&&q.matching){let valid=Array.isArray(input)&&input.length===q.matching.pairs.length;let expected=q.matching.pairs.map((p,i)=>p.split('–').at(-1));return {mode:'auto',correct:valid&&input.every((v,i)=>String(v).toUpperCase()===expected[i])}}
 return {mode:'auto',correct:!!norm(input)&&norm(input)===norm(q.answer)};
}
export function quality(pages){let empty=0,chars=0,readable=0;for(let p of pages){let t=String(p.text||'').trim();chars+=t.length;if(t.length<20)empty++;else readable++}return {pages:pages.length,empty,readable,chars}}
const kinds=['mcq','cloze','truefalse','open','matching','oral','mechanism','clinical'];
export function sanitizeBooklet(raw){
 if(!raw||typeof raw.title!=='string'||!raw.title.trim()||!Array.isArray(raw.summary)||!Array.isArray(raw.questions)||!Array.isArray(raw.map)||raw.questions.length>100||raw.summary.length>80||raw.map.length>30)throw Error('Geçersiz kitapçık yapısı.');
 let summary=raw.summary.map(s=>text(s,4000)).filter(Boolean),extracts=summary.map((s,i)=>{let e=raw.extracts?.[i];return {text:s,ref:text(e?.ref,300),source:text(e?.source,200),page:Number.isInteger(e?.page)&&e.page>0?e.page:null,edited:!!e?.edited}});
 let questions=raw.questions.map(x=>{if(!x||!kinds.includes(x.kind)||!text(x.question,4000).trim()||!text(x.answer,4000).trim())throw Error('Geçersiz soru yapısı.');let q={id:text(x.id,120),kind:x.kind,question:text(x.question),answer:text(x.answer),ref:text(x.ref,300),source:text(x.source,200),page:Number.isInteger(x.page)&&x.page>0?x.page:null,evidence:text(x.evidence,8000),edited:!!x.edited,options:null,matching:null};
 if(x.kind==='mcq'||x.kind==='truefalse'){let wanted=x.kind==='mcq'?(x.options?.length===5?5:4):2;if(!Array.isArray(x.options)||x.options.length!==wanted||x.options.some(o=>typeof o!=='string'||!o.trim())||new Set(x.options.map(norm)).size!==wanted||!x.options.includes(x.answer))throw Error('Geçersiz seçenek veya cevap.');q.options=x.options.map(o=>text(o,1000));if(q.options.indexOf(q.answer)===-1)throw Error('Seçenek sınırı aşıldı.')}
 if(x.kind==='matching'){let m=x.matching;if(!m||!Array.isArray(m.left)||!Array.isArray(m.right)||!Array.isArray(m.pairs)||m.left.length!==m.right.length||m.left.length!==m.pairs.length||m.left.length<2||m.left.length>6)throw Error('Geçersiz eşleştirme.');let left=m.left.map(x=>text(x,1500)),right=m.right.map(x=>text(x,1000)),pairs=m.pairs.map((p,i)=>{let l=String(p).split('–').at(-1);if(!/^[A-F]$/.test(l)||l.charCodeAt(0)-65>=right.length)throw Error('Geçersiz eşleştirme anahtarı.');return String(i+1)+'–'+l});if(new Set(pairs.map(p=>p.split('–')[1])).size!==pairs.length)throw Error('Eşleştirme anahtarı benzersiz olmalı.');q.matching={left,right,pairs,refs:(Array.isArray(m.refs)?m.refs:[]).slice(0,6).map(r=>text(r,300))};q.answer=pairs.join(', ')}
 return q});
 const map=raw.map.map(x=>({title:text(x?.title,100),notes:(Array.isArray(x?.notes)?x.notes:[]).slice(0,10).map(n=>text(n,4000)),refs:(Array.isArray(x?.refs)?x.refs:[]).slice(0,10).map(n=>text(n,300))})).filter(x=>x.title);
 return {id:text(raw.id,120),title:text(raw.title,120),summary,extracts,questions,map,sources:(Array.isArray(raw.sources)?raw.sources:[]).slice(0,20).map(s=>text(s,200)),sourceLength:Math.max(0,Math.min(1000000,Number(raw.sourceLength)||0)),created:Number.isFinite(raw.created)?raw.created:Date.now(),requested:questions.length};
}
