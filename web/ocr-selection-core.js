(function(root){'use strict';
function assess(text){
 const value=typeof text==='string'?text.trim().slice(0,30000):'',letters=(value.match(/[\p{L}\p{N}]/gu)||[]).length,bad=(value.match(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/g)||[]).length;
 const parsed=value?root.BILVIONOCRQUESTION.parse(value):{ok:false};
 return {usable:letters>=8&&bad===0,structured:parsed.ok===true,letters,bad};
}
async function select({primary,fallback,isCancelled=()=>false}){
 if(typeof primary!=='function'||typeof fallback!=='function')throw Error('OCR engines required');
 const candidates=[];let lastError;
 for(const [engine,run] of [['primary',primary],['fallback',fallback]]){
  if(isCancelled())throw Error('OCR cancelled');
  try{const text=await run();if(isCancelled())throw Error('OCR cancelled');const quality=assess(text);candidates.push({engine,text,quality});if(quality.usable&&quality.structured)break;}catch(e){lastError=e;if(isCancelled())throw Error('OCR cancelled');}
 }
 if(isCancelled())throw Error('OCR cancelled');
 const best=candidates.filter(c=>c.quality.usable).sort((a,b)=>Number(b.quality.structured)-Number(a.quality.structured))[0];
 if(!best)throw lastError||Error('No usable OCR result');
 return {...best,attempts:candidates.map(({engine,quality})=>({engine,quality}))};
}
root.BILVIONOCRSELECT={assess,select};})(globalThis);
