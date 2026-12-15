(function(root){'use strict';
const PREFIX='bilvion.guest.study.v1:',LIMIT=500;
function create(storage,session){
 function key(){const p=session.current();if(!p||p.mode!=='guest'||!/^guest:[a-f0-9]{32}$/.test(p.id))throw Error('Guest session required');return PREFIX+p.id;}
 function read(k){const raw=storage.getItem(k);if(!raw)return [];const rows=JSON.parse(raw);if(!Array.isArray(rows)||rows.length>LIMIT)throw Error('Invalid guest data');return rows;}
 function list(){return read(key());}
 function save(record){const k=key();if(!record||typeof record.exam!=='string'||!record.exam.trim()||record.exam.length>80||!Number.isSafeInteger(record.correct)||!Number.isSafeInteger(record.wrong)||!Number.isSafeInteger(record.blank)||[record.correct,record.wrong,record.blank].some(n=>n<0)||record.correct+record.wrong+record.blank>1000)throw Error('Invalid guest result');const rows=read(k);if(rows.length>=LIMIT)throw Error('Guest history limit reached');const topic=record.topic??'';if(typeof topic!=='string'||topic.length>120)throw Error('Invalid topic');const item={topic:topic.trim(),id:root.crypto.randomUUID(),exam:record.exam.trim(),correct:record.correct,wrong:record.wrong,blank:record.blank,at:Date.now()};if(record.mistakes!==undefined){const m=record.mistakes,n=record.correct+record.wrong+record.blank;if(!Array.isArray(m)||m.length!==record.wrong+record.blank||new Set(m.map(x=>x?.number)).size!==m.length||!m.every(x=>x&&Number.isInteger(x.number)&&x.number>=1&&x.number<=n&&/^[A-E]$/.test(x.expected)&&/^[A-E-]$/.test(x.selected)&&x.selected!==x.expected)||m.filter(x=>x.selected==='-').length!==record.blank)throw Error('Invalid mistakes');item.mistakes=m.map(({number,expected,selected})=>({number,expected,selected}));}storage.setItem(k,JSON.stringify([...rows,item]));return item;}
 function clear(){storage.removeItem(key());}
 return Object.freeze({list,save,clear});
}
root.BILVIONGUESTSTUDY={create};})(globalThis);
