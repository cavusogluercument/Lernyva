(function(root){
'use strict';
function createMockStore(repository,bank=root.BILVIONBANK34){
 if(!repository||!bank)throw Error('Mock storage unavailable');
 const ns='mock-sessions';
 async function read(id){return repository.read(ns,id);}
 async function start(id,questions,seconds,penalty=0,now=Date.now()){
 if(!Array.isArray(questions)||questions.length<1||questions.length>200||!Number.isSafeInteger(seconds)||seconds<1||seconds>14400||![0,.25,1/3].includes(penalty)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid mock');
 const rows=bank.merge(questions,[]).rows;
 return repository.write(ns,id,{version:1,questions:rows,answers:[],deadline:now+seconds*1000,penalty,finished:false,result:null},0);
 }
 async function answer(id,revision,questionId,choice,now=Date.now()){
 const r=await read(id);if(!r||r.revision!==revision)return {ok:false,conflict:true};
 const s=r.value,q=s.questions.find(q=>q.id===questionId);
 if(s.finished||now>=s.deadline||!q||!(choice===null||Number.isInteger(choice)&&choice>=0&&choice<q.options.length))throw Error('Invalid answer');
 const answers=s.answers.filter(a=>a.id!==questionId);if(choice!==null)answers.push({id:questionId,choice});
 return repository.write(ns,id,{...s,answers},revision);
 }
 async function finish(id,revision){
 const r=await read(id);if(!r||r.revision!==revision)return {ok:false,conflict:true};
 const s=r.value;if(s.finished)return {ok:true,revision,result:s.result};
 const answers=new Map(s.answers.map(a=>[a.id,a.choice]));let correct=0,wrong=0,blank=0;
 for(const q of s.questions){if(!answers.has(q.id))blank++;else if(answers.get(q.id)===q.answer)correct++;else wrong++;}
 const result={correct,wrong,blank,net:correct-wrong*s.penalty};
 const saved=await repository.write(ns,id,{...s,finished:true,result},revision);
 return saved.ok?{...saved,result}:saved;
 }
 return Object.freeze({read,start,answer,finish});
}
root.BILVIONOfflineMock=Object.freeze({createMockStore});
})(globalThis);
