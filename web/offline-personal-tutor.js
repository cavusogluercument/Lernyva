(function(root){
'use strict';
function coach(analytics,exam){
 if(!Array.isArray(analytics?.topics)||typeof exam!=='string'||!exam.trim())throw Error('Invalid tutor input');
 const topics=analytics.topics.filter(t=>t.exam===exam).map(t=>{
 if(typeof t.topic!=='string'||!Number.isSafeInteger(t.correct)||!Number.isSafeInteger(t.wrong)||t.correct<0||t.wrong<0)throw Error('Invalid topic evidence');
 const n=t.correct+t.wrong,accuracy=n?t.correct/n:null;
 const stage=n<5?'diagnostic':accuracy<.6?'foundation':accuracy<.8?'practice':'reinforcement';
 const advice={diagnostic:'Önce en az beş soru ile seviyeni belirle.',foundation:'Temel kavramları tekrar et, ardından yanlışlarını açıklayarak çöz.',practice:'Hedefli soru pratiği yap ve benzer seçenekleri karşılaştır.',reinforcement:'Aralıklı tekrar ve karma soru çözümü yap.'}[stage];
 return {topic:t.topic,attempted:n,accuracy,stage,advice,priority:(t.wrong+2)/(n+4)};
 }).sort((a,b)=>b.priority-a.priority||a.topic.localeCompare(b.topic));
 return {exam,partial:analytics.truncated===true,mode:'rule-based',topics};
}
function feedback(question,choice){
 if(!question||typeof question.prompt!=='string'||!Array.isArray(question.options)||!Number.isInteger(question.answer)||question.answer<0||question.answer>=question.options.length||!(choice===null||Number.isInteger(choice)&&choice>=0&&choice<question.options.length))throw Error('Invalid question');
 return {outcome:choice===null?'blank':choice===question.answer?'correct':'wrong',correctOption:question.options[question.answer],explanation:typeof question.explanation==='string'&&question.explanation.trim()?question.explanation:null,prompts:['Bu soruda hangi kavram ölçülüyor?','Doğru seçeneği destekleyen gerekçe nedir?','Diğer seçenekleri hangi bilgiyle eleyebilirsin?'],mode:'rule-based'};
}
root.BILVIONOfflineTutor=Object.freeze({coach,feedback});
})(globalThis);
