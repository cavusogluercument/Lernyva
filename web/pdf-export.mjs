import {bookletFont as F} from './booklet-font.mjs';
import {kindLabel} from './booklet-engine.mjs';
const E=new TextEncoder(),enc=s=>E.encode(String(s)),fontBytes=()=>Uint8Array.from(atob(F.font),c=>c.charCodeAt(0));
function join(parts){let size=parts.reduce((s,p)=>s+p.length,0),out=new Uint8Array(size),i=0;for(let p of parts){out.set(p,i);i+=p.length}return out}
const hex=n=>n.toString(16).padStart(4,'0').toUpperCase();
const cp=c=>{let n=c.codePointAt(0);return F.metrics[n]?n:63};

function bookletContents(booklet){
 const extracts=Array.isArray(booklet?.extracts)?booklet.extracts:(booklet?.summary||[]).map(text=>({text}));
 const groups=new Map();
 for(const item of extracts){const source=String(item.source||String(item.ref||'').split(' · s. ')[0]||booklet?.sources?.[0]||'Kaynak metin').trim(),g=groups.get(source)||{source,count:0,pages:new Set()};g.count++;if(Number.isInteger(item.page)&&item.page>0)g.pages.add(item.page);else{const m=String(item.ref||'').match(/(?:s\.|sayfa)\s*(\d+)/i);if(m)g.pages.add(Number(m[1]))}groups.set(source,g)}
 return [...groups.values()].map(g=>({...g,pages:[...g.pages].sort((a,b)=>a-b)}));
}
function bookletContentsSections(booklet,layout){let out=[];if(layout!=='exam')out.push({title:'Kaynak özeti',count:(booklet.extracts||booklet.summary||[]).length},{title:'Kavram haritası',count:(booklet.map||[]).length});if(layout!=='summary')out.push({title:'Soru bankası',count:(booklet.questions||[]).length},{title:'Cevap anahtarı ve kaynak kanıtları',count:(booklet.questions||[]).length});return out}
const clean=s=>String(s??'').replace(/[\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim();
const lineWidth=(s,size)=>[...s].reduce((w,c)=>w+F.metrics[cp(c)][1]*size/1000,0);
function wrap(text,width,size){let words=clean(text).split(' '),lines=[],line='';for(let w of words){if(lineWidth(w,size)>width){if(line){lines.push(line);line=''}let chunk='';for(let c of w){if(chunk&&lineWidth(chunk+c,size)>width){lines.push(chunk);chunk=''}chunk+=c}line=chunk;continue}if(line&&lineWidth(line+' '+w,size)>width){lines.push(line);line=w}else line+=(line?' ':'')+w}if(line||!lines.length)lines.push(line);return lines}
function stream(data,dict=''){return join([enc('<< /Length '+data.length+' '+dict+' >>\nstream\n'),data,enc('\nendstream')])}
export function makeBookletPDF(booklet,{layout='study',fontSize=11,evidence=true}={}){
 let size=[10,11,12].includes(Number(fontSize))?Number(fontSize):11;
 let pages=[],used=new Set(),page=null,y=0,margin=48,width=595.28,height=841.89,max=width-2*margin,navy='0.09 0.17 0.3',blue='0.15 0.38 0.65',gray='0.34 0.38 0.45';
 function text(s,x,yy,sz=size,color=navy){let codes=[...String(s)].map(c=>{let n=cp(c);used.add(n);return hex(n)}).join('');page.push('BT /F1 '+sz+' Tf '+color+' rg 1 0 0 1 '+x.toFixed(2)+' '+yy.toFixed(2)+' Tm <'+codes+'> Tj ET')}
 function newPage(){page=[];pages.push(page);y=height-70;text('BILVION FOCUS  |  STUDY BOOKLET',margin,height-35,9,blue);page.push('0.72 0.79 0.86 RG 0.7 w '+margin+' '+(height-45)+' m '+(width-margin)+' '+(height-45)+' l S')}
 function ensure(h){if(!page||y-h<62)newPage()}
 function paragraph(s,opts={}){let sz=opts.size||size,indent=opts.indent||0,lead=sz*1.42;for(let line of wrap(s,max-indent,sz)){ensure(lead);text(line,margin+indent,y,sz,opts.color||navy);y-=lead}y-=opts.space??5}
 function heading(s){ensure(45);y-=9;paragraph(s,{size:17,color:blue,space:12})}
 newPage();y=height-165;paragraph('BILVION FOCUS',{size:24,color:blue,space:18});paragraph(booklet.title,{size:32,space:18});paragraph('Kaynak temelli çalışma kitapçığı',{size:15,color:gray,space:14});paragraph(new Date(booklet.created).toLocaleDateString('tr-TR')+'  |  '+booklet.summary.length+' özet maddesi  |  '+booklet.questions.length+' soru',{size:12,color:gray,space:15});if(booklet.sources?.length){paragraph('Kaynaklar',{size:14,color:blue});for(let source of booklet.sources)paragraph('• '+source,{size:10,indent:8,color:gray})}paragraph('Kaynak metinden yerel yöntemle üretilmiştir. Yanıtları orijinal belgeyle karşılaştır.',{size:10,color:gray,space:12});
 newPage();heading('İçindekiler');for(let item of bookletContentsSections(booklet,layout))paragraph(item.title+' · '+item.count,{size:12,color:blue,space:4});for(let chapter of (layout==='exam'?[]:bookletContents(booklet)))paragraph('Bölüm: '+chapter.source+' · '+chapter.count+' özet maddesi'+(chapter.pages.length?' · sayfalar '+chapter.pages.join(', '):''),{size:10,indent:14,color:gray,space:3})
 if(layout!=='exam'){newPage();heading('1. Kaynak özeti');for(let [i,s] of (booklet.extracts||booklet.summary.map(text=>({text}))).entries()){paragraph((i+1)+'. '+s.text);if(s.ref)paragraph('Kaynak: '+s.ref,{size:9,indent:10,color:gray,space:7})}heading('2. Kavram haritası');for(let branch of booklet.map){paragraph(branch.title,{size:13,color:blue,space:3});for(let n of branch.notes)paragraph('• '+n,{indent:14,space:3})}}
 if(layout!=='summary'){newPage();heading('3. Soru bankası');for(let [i,q] of booklet.questions.entries()){ensure(60);paragraph((i+1)+'. '+(kindLabel[q.kind]||'Soru')+' — '+q.question,{space:5});if(q.options){for(let [j,option] of q.options.entries())paragraph(String.fromCharCode(65+j)+') '+option,{indent:16,space:1})}else if(q.matching){q.matching.left.forEach((l,j)=>paragraph((j+1)+'. '+l,{indent:12,space:1}));q.matching.right.forEach((r,j)=>paragraph(String.fromCharCode(65+j)+') '+r,{indent:20,space:1}));paragraph('Eşleştirme: _________________________',{indent:10,color:gray})}else{paragraph('Cevap: ____________________________________',{indent:12,color:gray});if(q.kind==='open')paragraph('____________________________________________',{indent:12,color:gray})}y-=6}
 newPage();heading('4. Cevap anahtarı');for(let [i,q] of booklet.questions.entries()){let letter=q.options?String.fromCharCode(65+q.options.indexOf(q.answer))+') ':'';paragraph((i+1)+'. '+letter+q.answer,{space:3});if(q.ref)paragraph('Kaynak: '+q.ref+(q.matching?.refs?' | '+q.matching.refs.join('; '):''),{size:9,color:blue,indent:12,space:3});if(evidence)paragraph('Kaynak ifade: '+q.evidence,{size:9,color:gray,indent:12,space:9})}}
 let count=pages.length;for(let i=0;i<count;i++){page=pages[i];text('BILVION FOCUS   •   '+(i+1)+' / '+count,margin,30,9,gray)}
 // Identity-H CIDs use Unicode BMP; the embedded font maps them to glyph IDs.
 let sorted=[...used].sort((a,b)=>a-b),maxCid=sorted.at(-1)||63,map=new Uint8Array((maxCid+1)*2);for(let n of sorted){let gid=F.metrics[n][0];map[n*2]=gid>>8;map[n*2+1]=gid&255}
 let u=['/CIDInit /ProcSet findresource begin','12 dict begin','begincmap','/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def','/CMapName /BilvionUnicode def','/CMapType 2 def','1 begincodespacerange','<0000> <FFFF>','endcodespacerange'];for(let i=0;i<sorted.length;i+=100){let group=sorted.slice(i,i+100);u.push(group.length+' beginbfchar',...group.map(n=>'<'+hex(n)+'> <'+hex(n)+'>'),'endbfchar')}u.push('endcmap','CMapName currentdict /CMap defineresource pop','end','end');
 const objs=[null];const add=x=>{objs.push(typeof x==='string'?enc(x):x);return objs.length-1};const set=(id,x)=>objs[id]=typeof x==='string'?enc(x):x;
 let cat=add(''),tree=add(''),font=add(''),cid=add(''),desc=add(''),ff=add(stream(fontBytes(),'/Length1 '+fontBytes().length)),mapId=add(stream(map)),toUnicode=add(stream(enc(u.join('\n'))));
 set(font,'<< /Type /Font /Subtype /Type0 /BaseFont /BILVIONDejaVuSans /Encoding /Identity-H /DescendantFonts ['+cid+' 0 R] /ToUnicode '+toUnicode+' 0 R >>');
 const w=sorted.map(n=>n+' ['+F.metrics[n][1]+']').join(' ');
 set(cid,'<< /Type /Font /Subtype /CIDFontType2 /BaseFont /BILVIONDejaVuSans /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+desc+' 0 R /DW 600 /W ['+w+'] /CIDToGIDMap '+mapId+' 0 R >>');
 set(desc,'<< /Type /FontDescriptor /FontName /BILVIONDejaVuSans /Flags 32 /FontBBox ['+F.bbox.join(' ')+'] /ItalicAngle 0 /Ascent '+F.ascent+' /Descent '+F.descent+' /CapHeight 730 /StemV 80 /FontFile2 '+ff+' 0 R >>');
 let kids=[];for(let p of pages){let content=add(stream(enc(p.join('\n')))),pid=add('<< /Type /Page /Parent '+tree+' 0 R /MediaBox [0 0 '+width+' '+height+'] /Resources << /Font << /F1 '+font+' 0 R >> >> /Contents '+content+' 0 R >>');kids.push(pid+' 0 R')}
 set(tree,'<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>');set(cat,'<< /Type /Catalog /Pages '+tree+' 0 R >>');
 let parts=[enc('%PDF-1.7\n'),new Uint8Array([37,226,227,207,211,10])],offset=parts.reduce((n,p)=>n+p.length,0),offsets=[0];for(let i=1;i<objs.length;i++){offsets[i]=offset;let a=enc(i+' 0 obj\n'),b=enc('\nendobj\n');parts.push(a,objs[i],b);offset+=a.length+objs[i].length+b.length}
 let xref=offset,table='xref\n0 '+objs.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objs.length+' /Root '+cat+' 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';parts.push(enc(table));return join(parts)
}
