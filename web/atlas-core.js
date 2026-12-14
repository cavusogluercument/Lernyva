'use strict';
const BILVIONAtlas=(()=>{
 const safe=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const limit=10000;
 const pnum=(v)=>Number.isInteger(v)&&v>=1&&v<=limit;
 function pages(text,cap=1800){
  text=safe(text,200000).replace(/\r\n?/g,'\n');cap=Math.max(500,Math.min(5000,Math.floor(cap)||1800));
  let out=[],i=0;while(i<text.length){let end=Math.min(text.length,i+cap);if(end<text.length){const from=i+Math.floor(cap*.55),br=Math.max(text.lastIndexOf('\n',end-1),text.lastIndexOf(' ',end-1));if(br>=from)end=br+1}out.push(text.slice(i,end));i=end}return out.length?out:[''];
 }
 const uniquePages=(arr,total)=>Array.isArray(arr)?[...new Set(arr.filter(n=>pnum(n)&&(!total||n<=total)))].sort((a,b)=>a-b):[];
 function fresh(id){return{id,format:'',page:1,total:0,visited:[],bookmarks:[],favorite:false,completed:false,notes:[],updated:0}}
 function sanitize(raw){
  const entries=[],ids=new Set();let noteChars=0,noteCount=0;
  for(const e of (Array.isArray(raw?.entries)?raw.entries:[]).slice(0,500)){
   if(!e||typeof e.id!=='string'||!e.id.length||e.id.length>256||ids.has(e.id))continue;ids.add(e.id);
   const total=pnum(e.total)?e.total:0,page=pnum(e.page)?Math.min(e.page,total||limit):1,notes=[],seen=new Set();
   for(const j of (Array.isArray(e.notes)?e.notes:[]).slice(0,1000)){
    if(!j||!pnum(j.page)||seen.has(j.page)||typeof j.body!=='string'||!j.body.trim())continue;
    const body=safe(j.body,2500);if(noteCount>=1000||noteChars+body.length>300000)break;
    seen.add(j.page);noteChars+=body.length;noteCount++;notes.push({page:j.page,body,updated:Number.isFinite(j.updated)?j.updated:0})
   }
   entries.push({id:e.id,format:['pdf','text'].includes(e.format)?e.format:'',page,total,visited:uniquePages(e.visited,total),bookmarks:uniquePages(e.bookmarks,total),favorite:!!e.favorite,completed:!!e.completed,notes,updated:Number.isFinite(e.updated)?e.updated:0});
  }
  const last=typeof raw?.last==='string'&&ids.has(raw.last)?raw.last:'';return{entries,last};
 }
 function merge(existing,incoming){const a=sanitize(existing),b=sanitize(incoming),ids=new Map(a.entries.map(e=>[e.id,e]));let added=0;for(const e of b.entries){let old=ids.get(e.id);if(!old){if(a.entries.length<500){a.entries.push(e);ids.set(e.id,e);added++}continue}if(old.format===e.format||!old.format||!e.format){old.total=Math.max(old.total,e.total);old.visited=uniquePages([...old.visited,...e.visited],old.total);old.bookmarks=uniquePages([...old.bookmarks,...e.bookmarks],old.total);const notes=new Set(old.notes.map(n=>n.page));for(const n of e.notes)if(!notes.has(n.page)){old.notes.push(n);notes.add(n.page)}}}if(!a.last)a.last=b.last;return{state:sanitize(a),added}}
 function progress(entry){return entry?.total?Math.floor(100*entry.visited.length/entry.total):0}
 function snippet(text,query){const fold=s=>s.replace(/[İIı]/g,'i').toLowerCase();const q=fold(String(query||'').trim());if(!q)return null;const original=String(text||''),i=fold(original).indexOf(q);if(i<0)return null;const lo=Math.max(0,i-52),hi=Math.min(original.length,i+q.length+75);return(lo?'…':'')+original.slice(lo,hi).replace(/\s+/g,' ')+(hi<original.length?'…':'')}
 return Object.freeze({pages,sanitize,fresh,merge,progress,snippet,pnum});
})();
