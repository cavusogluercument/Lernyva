const norm=s=>String(s).trim().toLocaleLowerCase('tr-TR');
const stop=new Set('olarak kadar sonra önce içinde için olan ile daha çok veya gibi çünkü fakat ancak ise bunu bunun bazı bütün diğer şekilde üzerinde tarafında tarafından birlikte olması yani nedenle önemli aynı göre yapılan eden edilebilir the and this that with from into about which when have were will would there these those not can also such been some more than'.split(' '));
const words=s=>[...s.matchAll(/[\p{L}][\p{L}\p{N}-]{3,}/gu)].filter(x=>!stop.has(norm(x[0])));
const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
export function sentencesFromPages(pages){let out=[],seen=new Set();for(let p of pages){let clean=String(p.text||'').replace(/\r/g,'').replace(/\u00ad/g,'');let candidates=clean.split(/(?<=[.!?])\s+|\n+/).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s.length>=28&&s.length<=650);if(!candidates.length)candidates=(clean.match(/[^\n.!?]{25,180}(?:[.!?]|\s|$)/g)||[]).map(s=>s.trim());for(let text of candidates){let key=norm(text);if(seen.has(key))continue;seen.add(key);out.push({text,source:String(p.source||'Kaynak metin'),page:Number.isInteger(p.page)?p.page:null,ref:String(p.source||'Kaynak metin')+(Number.isInteger(p.page)?' · s. '+p.page:'')+(p.edited?' · düzeltilmiş metin':''),order:out.length});if(out.length>=2500)return out}}return out}
export function generateBooklet(pages,{title='Ders çalışma kitapçığı',summaryCount=12,questionCount=15,format='mixed',optionCount=4}={}){
 let sentences=sentencesFromPages(pages);if(!sentences.length)throw Error('Yeterli okunabilir kaynak cümlesi bulunamadı.');
 let freq=new Map(),display=new Map();for(let s of sentences)for(let w of words(s.text)){let k=norm(w[0]);freq.set(k,(freq.get(k)||0)+1);if(!display.has(k))display.set(k,w[0])}
 let ranked=sentences.map(s=>({...s,score:words(s.text).reduce((a,w)=>a+Math.log1p(freq.get(norm(w[0]))||0),0)/Math.max(5,words(s.text).length)})).sort((a,b)=>b.score-a.score||a.order-b.order);
 const extracts=ranked.slice(0,summaryCount).sort((a,b)=>a.order-b.order).map(({text,ref,page,source})=>({text,ref,page,source}));
 let terms=[...freq].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,8);let map=terms.map(([k])=>{let refs=sentences.filter(s=>words(s.text).some(w=>norm(w[0])===k)).slice(0,2);return {title:display.get(k),notes:refs.map(s=>s.text+' ['+s.ref+']'),refs:refs.map(s=>s.ref)}}).slice(0,6);
 let candidates=[],used=new Set();for(let s of ranked){let ws=words(s.text).filter(w=>w[0].length>=5&&!used.has(norm(w[0])));if(!ws.length)continue;ws.sort((a,b)=>(freq.get(norm(b[0]))||0)-(freq.get(norm(a[0]))||0)||b[0].length-a[0].length);let w=ws[0];used.add(norm(w[0]));candidates.push({answer:w[0],ref:s.ref,page:s.page,source:s.source,evidence:s.text,cloze:s.text.slice(0,w.index)+'_____'+s.text.slice(w.index+w[0].length)})}
 optionCount=Number(optionCount)===5?5:4;let questions=[],pool=[...display.values()].filter(x=>x.length>=5),i=0;
 for(let c of candidates){if(questions.length>=questionCount)break;let kind=format==='mixed'?['mcq','cloze','truefalse','open','matching'][i++%5]:format,question=c.cloze,answer=c.answer,options=null,matching=null;
   let alternatives=pool.filter(x=>norm(x)!==norm(c.answer)&&!norm(c.evidence).includes(norm(x))).sort((a,b)=>Math.abs(a.length-c.answer.length)-Math.abs(b.length-c.answer.length));let chosen=[];for(let a of alternatives){if(!chosen.some(x=>norm(x)===norm(a)))chosen.push(a);if(chosen.length===optionCount-1)break}
   if(kind==='mcq'){if(chosen.length===optionCount-1)options=shuffle([answer,...chosen]);else if(format==='mixed')kind='cloze';else continue}
   else if(kind==='truefalse'){question='Bu ifade kaynak cümleyi doğru biçimde yansıtıyor mu? '+c.evidence;answer='Doğru';options=['Doğru','Yanlış'];if(questions.length%2===1&&chosen.length){question='Bu ifade kaynak cümleyi doğru biçimde yansıtıyor mu? '+c.cloze.replace('_____',chosen[0]);answer='Yanlış'}}
   else if(['oral','mechanism','clinical'].includes(kind)){
     question=kind==='oral'?'Sözlü prova: “'+c.answer+'” kavramını, kaynakta verilen bilgiyi kullanarak tanımla. Hoca “neden/nasıl?” derse ne açıklarsın?':kind==='mechanism'?'Mekanizma provası: “'+c.answer+'” ile ilişkili süreç kaynakta nasıl açıklanıyor? Neden-sonuç bağlantısını kaynak izin verdiği ölçüde anlat.':'Klinik düşünme provası: “'+c.answer+'” ile ilgili kaynak bilgisini anlat; hastayı tanımada veya ayırıcı düşünmede hangi ek bilgiye ihtiyaç duyacağını belirt. Kaynakta olmayan klinik çıkarımı kesin bilgi olarak söyleme.';
     answer=c.evidence+' (Ek açıklama yalnızca kaynak destekliyorsa yapılır.)'
   }
   else if(kind==='open'){question='Kaynakta “'+c.answer+'” kavramı nasıl açıklanıyor? Kendi cümlelerinle yaz.';answer=c.evidence}
   else if(kind==='matching'){let others=candidates.filter(t=>t.answer!==c.answer&&t.evidence!==c.evidence).slice(0,2);if(others.length===2){let rows=[c,...others],left=rows.map(t=>t.cloze),right=shuffle(rows.map(t=>t.answer));matching={left,right,pairs:rows.map((t,j)=>String(j+1)+'–'+String.fromCharCode(65+right.indexOf(t.answer))),refs:rows.map(t=>t.ref)};question='Kaynak ifadeleri doğru kavramlarla eşleştir.';answer=matching.pairs.join(', ');c={...c,evidence:rows.map(t=>t.evidence+' ['+t.ref+']').join(' | ')}}else kind='cloze'}
   questions.push({kind,question,answer,options,matching,evidence:c.evidence,ref:c.ref,source:c.source,page:c.page});
 }
 return {title:String(title||'Ders çalışma kitapçığı').trim().slice(0,120),summary:extracts.map(s=>s.text),extracts,map,questions,sourceLength:pages.reduce((n,p)=>n+String(p.text||'').length,0),sources:[...new Set(pages.map(p=>p.source||'Kaynak metin'))],created:Date.now(),requested:questionCount};
}

export function buildBookletContents(booklet){
 const extracts=Array.isArray(booklet?.extracts)?booklet.extracts:(Array.isArray(booklet?.summary)?booklet.summary.map(text=>({text})):[]);
 const groups=new Map();
 for(const item of extracts){
  const source=String(item.source||String(item.ref||'').split(' · s. ')[0]||booklet?.sources?.[0]||'Kaynak metin').trim();
  const group=groups.get(source)||{source,count:0,pages:new Set()};
  group.count++;
  if(Number.isInteger(item.page)&&item.page>0)group.pages.add(item.page);
  else {const match=String(item.ref||'').match(/(?:s\\.|sayfa)\\s*(\\d+)/i);if(match)group.pages.add(Number(match[1]))}
  groups.set(source,group);
 }
 const chapters=[...groups.values()].map(g=>({source:g.source,count:g.count,pages:[...g.pages].sort((a,b)=>a-b)}));
 const sections=[
  {id:'summary',title:'Kaynak özeti',count:extracts.length},
  {id:'concept-map',title:'Kavram haritası',count:Array.isArray(booklet?.map)?booklet.map.length:0},
  {id:'questions',title:'Soru bankası',count:Array.isArray(booklet?.questions)?booklet.questions.length:0},
  {id:'answers',title:'Cevap anahtarı ve kaynak kanıtları',count:Array.isArray(booklet?.questions)?booklet.questions.length:0}
 ];
 return {sections,chapters};
}
export const kindLabel={mcq:'Çoktan seçmeli',cloze:'Boşluk doldurma',truefalse:'Doğru / yanlış',open:'Kısa cevap',matching:'Eşleştirme',oral:'Sözlü prova',mechanism:'Mekanizma',clinical:'Klinik düşünme'};
