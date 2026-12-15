import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
test('clinical history uses original topic despite input changes',async()=>{
 const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,{value:'',textContent:'',disabled:false});return nodes.get(id)};
 let resolve,request,record;
 const ctx=vm.createContext({document:{getElementById:get},crypto:{randomUUID:()=> 'case-1'},deviceIsReady26:()=>true,deviceOp26:'',devicePending26:false,deviceJob26:0,paintDevice26(){},rpcDevice26:(_op,req)=>{request=req;return new Promise(r=>resolve=r)},BILVIONCLINICAL34:{request:x=>x,validate:x=>x},BILVIONPATIENT34:{start:c=>({case:c})},BILVIONORAL34:{start:()=>({index:0}),prompt:s=>s.index===6?null:{question:'Question'},submit:s=>({index:s.index+1}),gradeRequest:()=>({}),grade:()=>({total:80,grades:[]})},BILVIONCLINICALSESSION34:{record:x=>record=x}});
 vm.runInContext(fs.readFileSync('web/multi-exam-clinical-ui.js','utf8'),ctx);
 get('clinicalTopic34').value='Pediatri';get('clinicalDifficulty34').value='medium';
 const pending=get('clinicalGenerate34').onclick();get('clinicalTopic34').value='Nefroloji';assert.equal(request.topic,'Pediatri');resolve({});await pending;
 get('clinicalOral34').onclick();for(let i=0;i<6;i++)get('clinicalSubmit34').onclick();
 const grading=get('clinicalGrade34').onclick();resolve({});await grading;assert.equal(record.topic,'Pediatri');assert.equal(record.score,80);
});
