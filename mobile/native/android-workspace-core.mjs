// Bilvion Technology | v17 local study workspace. No network or account needed for stored artifacts.
const STROKE_LIMIT=600, POINT_LIMIT=1000;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export const PAPER_KINDS=['plain','lined','grid','dots'];
export const INK_COLORS=['#24334a','#1462bd','#b33845','#16804b','#e5a82e','#825aca','#f4c84d'];
export function normalizeStroke(value){
 if(!value||!['pen','highlight'].includes(value.kind)||!INK_COLORS.includes(value.color)||!Array.isArray(value.points)||!value.points.length||value.points.length>POINT_LIMIT)return null;
 const points=value.points.map(p=>Array.isArray(p)&&(p.length===2||p.length===3)&&p.every(Number.isFinite)&&p.every(x=>x>=0&&x<=1)?[p[0],p[1],...(p.length===3?[p[2]]:[])]:null);
 if(points.some(p=>p===null))return null;
 return {kind:value.kind,color:value.color,width:clamp(Number(value.width)||.006,.002,.055),points};
}
export function normalizeInk(value){
 if(!value||typeof value.id!=='string'||value.id.length>450||! /^(pdf|note):/.test(value.id)||!Array.isArray(value.strokes)||value.strokes.length>STROKE_LIMIT)return null;
 const strokes=value.strokes.map(normalizeStroke);if(strokes.some(x=>!x))return null;
 return {id:value.id,paper:PAPER_KINDS.includes(value.paper)?value.paper:'plain',strokes,updated:Number.isFinite(value.updated)?value.updated:Date.now()};
}
export function inkKey(kind,id,page){return kind+':'+encodeURIComponent(String(id))+':'+Number(page);}
export function paintInk(ctx,strokes,width,height){
 ctx.clearRect(0,0,width,height);
 for(const s of strokes){
  if(!s.points.length)continue;ctx.save();ctx.globalAlpha=s.kind==='highlight'?.32:1;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=s.width*Math.min(width,height);
  const baseWidth=ctx.lineWidth,pressure=p=>p.length===3?.4+1.2*p[2]:1;
  const [x,y]=s.points[0];
  if(s.kind==='pen'&&s.points.some(p=>p.length===3)){
   if(s.points.length===1){ctx.beginPath();ctx.arc(x*width,y*height,baseWidth*pressure(s.points[0])/2,0,Math.PI*2);ctx.fill();}
   else for(let i=1;i<s.points.length;i++){const a=s.points[i-1],b=s.points[i];ctx.lineWidth=baseWidth*(pressure(a)+pressure(b))/2;ctx.beginPath();ctx.moveTo(a[0]*width,a[1]*height);ctx.lineTo(b[0]*width,b[1]*height);ctx.stroke();}
  }else{
   ctx.beginPath();ctx.moveTo(x*width,y*height);for(const p of s.points.slice(1))ctx.lineTo(p[0]*width,p[1]*height);
   if(s.points.length===1){ctx.arc(x*width,y*height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();}else ctx.stroke();
  }ctx.restore();
 }
}
export function eraseNear(strokes,p,radius=.035){
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;const t=d?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d,0,1):0;return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);};
 return strokes.filter(s=>!s.points.some((a,i)=>dist(p,a,s.points[Math.max(0,i-1)])<radius+s.width/2));
}
let dbPromise;
function database(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const r=indexedDB.open('bilvion-workspace-17',2);
  r.onupgradeneeded=()=>{const d=r.result;for(const name of ['ink','lectures','audio','ocr'])if(!d.objectStoreNames.contains(name))d.createObjectStore(name,{keyPath:'id'});};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>{dbPromise=null;reject(r.error||Error('Workspace storage unavailable'));};
 });return dbPromise;
}
export async function dbGet(store,id){const d=await database();return new Promise((resolve,reject)=>{const r=d.transaction(store,'readonly').objectStore(store).get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function dbAll(store){const d=await database();return new Promise((resolve,reject)=>{const r=d.transaction(store,'readonly').objectStore(store).getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function dbWrite(store,item){const d=await database();return new Promise((resolve,reject)=>{const t=d.transaction(store,'readwrite');t.objectStore(store).put(item);t.oncomplete=()=>resolve(item);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error||Error('Storage aborted'));});}
export async function dbRemove(store,id){const d=await database();return new Promise((resolve,reject)=>{const t=d.transaction(store,'readwrite');t.objectStore(store).delete(id);t.oncomplete=resolve;t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});}
export function buildCoach({goal,evidence=[],today,minutes=0,dueCards=0,focus=25,core}){
 const observed=Number.isFinite(minutes)?Math.max(0,minutes):0;
 if(!goal||!core)return {state:'goal',remaining:null,topic:null,minutes:0,dueCards};
 const plan=core.plan(goal,today,focus);if(!plan)return {state:'goal',remaining:null,topic:null,minutes:0,dueCards};
 const remaining=Math.max(0,goal.budget-observed);
 if(plan.days<0)return {state:'expired',remaining,topic:null,minutes:0,dueCards};
 if(!remaining)return {state:'done',remaining,topic:null,minutes:0,dueCards};
 const rank=goal.topics.map(t=>{const e=evidence.find(x=>x.name===t.name),due=t.score==='new'||t.due<=today;let score=due?30:0;if(e?.total>=5&&e.status==='needs-review')score+=50+Math.max(0,goal.target-e.accuracy);else if(!e?.total)score+=10;if(t.score==='weak')score+=15;return {t,e,score,due};}).filter(v=>v.due||v.e?.status==='needs-review').sort((a,b)=>b.score-a.score||a.t.name.localeCompare(b.t.name,'tr'));
 const best=rank[0];
 if(!best)return {state:dueCards?'review':'done',remaining,topic:null,minutes:0,dueCards};
 const needsTest=best.e?.total>=5&&best.e.status==='needs-review';
 return {state:needsTest?'weak':'study',remaining,topic:best.t.name,accuracy:best.e?.accuracy??null,questions:best.e?.total??0,minutes:Math.min(remaining,Math.max(5,focus)),days:plan.days,dueCards};
}

// Atomic non-destructive import. Existing records win; no partial write on quota failure.
export async function dbInsertMissing(store,items){
 if(!Array.isArray(items)||items.some(x=>!x||typeof x.id!=='string'))throw Error('Invalid import records');
 const unique=[...new Map(items.map(x=>[x.id,x])).values()],d=await database();
 return new Promise((resolve,reject)=>{
  const t=d.transaction(store,'readwrite'),target=t.objectStore(store);let pos=0,added=0,skipped=0;
  function next(){if(pos>=unique.length)return;const item=unique[pos++],r=target.get(item.id);
   r.onsuccess=()=>{if(r.result!==undefined){skipped++;next();return}const a=target.add(item);a.onsuccess=()=>{added++;next()};};
  }
  t.oncomplete=()=>resolve({added,skipped:skipped+items.length-unique.length});
  t.onerror=()=>reject(t.error||Error('Import failed'));t.onabort=()=>reject(t.error||Error('Import cancelled'));next();
 });
}
