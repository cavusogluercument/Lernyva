// Offline, source-grounded learning loop. Self-ratings are never objective grades.
import {localQuiz} from './android-ai-core.mjs';
const grades=['again','partial','known'];
const phases=['read','recall','summary','done'];
const short=(s,n)=>typeof s==='string'?s.slice(0,n):'';
export const STUDY_LIMITS=Object.freeze({sourceChars:12000,answerChars:1000,reflectionChars:2000,questions:8,history:20,parts:50});
export function sourceParts(text){
 const src=typeof text==='string'?text:'',parts=[];let at=0;
 while(at<src.length&&parts.length<STUDY_LIMITS.parts){let end=Math.min(src.length,at+STUDY_LIMITS.sourceChars);if(end<src.length){const section=src.slice(at,end),last=Math.max(section.lastIndexOf('\n'),section.lastIndexOf('. '));if(last>7000)end=at+last+1;}
  const text=src.slice(at,end).trim();if(text)parts.push({text,start:at,end});at=end;
 }return {parts,truncated:at<src.length};
}
export function makeStudy({source,text,count=5,minutes=20,language='tr',now=Date.now(),id}){
 const excerpt=short(text,STUDY_LIMITS.sourceChars).trim();
 if(!id||typeof id!=='string'||id.length>120)throw Error('Invalid study session id');
 if(![10,20,30,45].includes(minutes))throw Error('Invalid study duration');
 const questions=localQuiz({text:excerpt,language,count}).filter(q=>typeof q.evidence==='string'&&excerpt.includes(q.evidence)&&q.evidence.includes(q.answer)&&q.question.includes('____'));
 if(!questions.length)throw Error(language==='en'?'No source-grounded questions found.':'Kaynağa dayalı uygun soru bulunamadı.');
 const meta={id:short(source?.id,450),kind:['resource','note','lecture','ocr'].includes(source?.kind)?source.kind:'manual',title:short(source?.title,160)||'BILVION Focus',topic:short(source?.topic,120),resourceId:short(source?.resourceId,450),page:Number.isInteger(source?.page)&&source.page>0&&source.page<=10000?source.page:null};
 return {id,source:meta,excerpt,questions,minutes,language:language==='en'?'en':'tr',phase:'read',pass:1,queue:questions.map((_,i)=>i),index:0,revealed:false,draft:'',attempts:[],reflection:'',created:now,updated:now};
}
export function currentQuestion(s){return s?.phase==='recall'?s.questions[s.queue[s.index]]||null:null;}
export function studyTimes(minutes){
 const read=Math.max(3,Math.floor(minutes*.35)),reflect=Math.max(2,Math.floor(minutes*.2));
 return {read,recall:minutes-read-reflect,reflect};
}
export function beginRecall(s,now=Date.now()){
 if(s.phase!=='read')return s;
 return {...s,phase:'recall',updated:now};
}
export function draftStudy(s,value,now=Date.now()){
 if(s.phase!=='recall'||s.revealed)return s;
 return {...s,draft:short(value,STUDY_LIMITS.answerChars),updated:now};
}
export function revealStudy(s,value,now=Date.now()){
 if(!currentQuestion(s)||s.revealed)return s;
 return {...s,draft:short(value,STUDY_LIMITS.answerChars),revealed:true,updated:now};
}
export function rateStudy(s,grade,now=Date.now()){
 if(!currentQuestion(s)||!s.revealed||!grades.includes(grade))return s;
 const entry={question:s.queue[s.index],pass:s.pass,grade,response:s.draft,at:now};
 const last=s.index+1===s.queue.length;
 return {...s,attempts:[...s.attempts,entry],phase:last?'summary':'recall',index:last?s.index:s.index+1,draft:'',revealed:false,updated:now};
}
export function retryQueue(s){
 if(s.pass!==1||s.phase!=='summary')return [];
 return s.attempts.filter(a=>a.pass===1&&a.grade!=='known').map(a=>a.question);
}
export function beginRetry(s,now=Date.now()){
 const queue=retryQueue(s);if(!queue.length)return s;
 return {...s,phase:'recall',pass:2,queue,index:0,revealed:false,draft:'',updated:now};
}
export function latestWeak(s){
 const last=new Map();for(const a of s.attempts)last.set(a.question,a.grade);
 return [...last].filter(([,grade])=>grade!=='known').map(([i])=>i);
}
export function summarizeStudy(s){
 const initial=s.attempts.filter(a=>a.pass===1),retry=s.attempts.filter(a=>a.pass===2);
 const counts=items=>Object.fromEntries(grades.map(g=>[g,items.filter(a=>a.grade===g).length]));
 return {id:s.id,title:s.source.title,topic:s.source.topic,created:s.created,updated:s.updated,questions:s.questions.length,initial:counts(initial),retry:counts(retry),weak:latestWeak(s).length};
}
export function reflectStudy(s,value,now=Date.now()){
 if(s.phase!=='summary'&&s.phase!=='done')return s;
 return {...s,reflection:short(value,STUDY_LIMITS.reflectionChars),updated:now};
}
export function finishStudy(s,now=Date.now()){return s.phase==='summary'?{...s,phase:'done',updated:now}:s;}
export function historyWith(history,s){
 if(s.phase!=='done')return history;
 return [summarizeStudy(s),...(Array.isArray(history)?history:[]).filter(x=>x.id!==s.id)].slice(0,STUDY_LIMITS.history);
}
// Validate persisted state before displaying, grading or attaching source data.
export function normalizeStudy(s){
 if(!s||typeof s!=='object'||typeof s.id!=='string'||!s.id||s.id.length>120||!phases.includes(s.phase)||![1,2].includes(s.pass)||![10,20,30,45].includes(s.minutes)||!['tr','en'].includes(s.language)||!Number.isFinite(s.created)||!Number.isFinite(s.updated))return null;
 if(!s.source||typeof s.source.title!=='string'||s.source.title.length>160||typeof s.source.topic!=='string'||s.source.topic.length>120||!['resource','note','lecture','ocr','manual'].includes(s.source.kind)||typeof s.source.id!=='string'||s.source.id.length>450||typeof s.source.resourceId!=='string'||s.source.resourceId.length>450||(s.source.page!==null&&(!Number.isInteger(s.source.page)||s.source.page<1||s.source.page>10000)))return null;
 if(typeof s.excerpt!=='string'||s.excerpt.length<40||s.excerpt.length>STUDY_LIMITS.sourceChars||!Array.isArray(s.questions)||!s.questions.length||s.questions.length>STUDY_LIMITS.questions)return null;
 if(s.questions.some(q=>!q||typeof q.question!=='string'||!q.question.includes('____')||q.question.length>620||typeof q.answer!=='string'||!q.answer||q.answer.length>45||typeof q.evidence!=='string'||!q.evidence.includes(q.answer)||!s.excerpt.includes(q.evidence)))return null;
 const validIndex=i=>Number.isInteger(i)&&i>=0&&i<s.questions.length;
 if(!Array.isArray(s.queue)||!s.queue.length||s.queue.some(i=>!validIndex(i))||new Set(s.queue).size!==s.queue.length||!Number.isInteger(s.index)||s.index<0||s.index>=s.queue.length||typeof s.revealed!=='boolean')return null;
 if(typeof s.draft!=='string'||s.draft.length>STUDY_LIMITS.answerChars||typeof s.reflection!=='string'||s.reflection.length>STUDY_LIMITS.reflectionChars||!Array.isArray(s.attempts)||s.attempts.length>2*s.questions.length)return null;
 const attemptKeys=new Set();
 for(const a of s.attempts){if(!a||!validIndex(a.question)||![1,2].includes(a.pass)||a.pass>s.pass||!grades.includes(a.grade)||typeof a.response!=='string'||a.response.length>STUDY_LIMITS.answerChars||!Number.isFinite(a.at)||attemptKeys.has(a.pass+':'+a.question))return null;attemptKeys.add(a.pass+':'+a.question);}
 if(s.pass===1&&(s.queue.length!==s.questions.length||s.queue.some((v,i)=>v!==i)))return null;
 if(s.pass===2){const weak=s.attempts.filter(a=>a.pass===1&&a.grade!=='known').map(a=>a.question);if(s.attempts.filter(a=>a.pass===1).length!==s.questions.length||weak.length!==s.queue.length||weak.some((v,i)=>v!==s.queue[i]))return null;}
 const completed=s.attempts.filter(a=>a.pass===s.pass);
 const expected=s.phase==='read'?0:s.phase==='recall'?s.index:s.queue.length;
 if(completed.length!==expected||completed.some((a,i)=>a.question!==s.queue[i])||(s.phase==='read'&&(s.pass!==1||s.index!==0||s.revealed))||(s.phase!=='recall'&&s.revealed))return null;
 return s;
}
