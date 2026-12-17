import test from 'node:test';
import assert from 'node:assert/strict';
await import('../native/android-exam-core.js');
const c=globalThis.BilvionExamCore;
test('exam presets and readiness validate actual bank size, active exam and limits',()=>{
 assert.equal(c.presets.length,4);assert.equal(c.setup({mode:'paper',count:10,minutes:15}).ok,true);
 assert.deepEqual(c.setup({mode:'bank',count:10,minutes:15,bankSize:9}),{ok:false,reason:'bank'});
 assert.equal(c.setup({mode:'bank',count:10,minutes:15,bankSize:10,penalty:0}).penalty,0);
 assert.equal(c.setup({mode:'paper',count:1,minutes:180,active:true}).reason,'active');
 assert.equal(c.setup({mode:'paper',count:101,minutes:180}).reason,'limits');
 assert.equal(c.setup({mode:'paper',count:10,minutes:181}).reason,'limits');
});
test('wall-clock time and optical progress ignore unknown answers and flags',()=>{
 assert.equal(c.remaining(10501,10000),1);assert.equal(c.remaining(10000,11000),0);
 assert.deepEqual(c.progress(4,null,{'0':'A','1':'B','7':'C','2':null},['0','3','7']),{count:4,answered:2,blank:2,flagged:2,percent:50});
 assert.deepEqual(c.progress(3,['q1','q2','q3'],{q1:'x',other:'bad'},['q2']),{count:3,answered:1,blank:2,flagged:1,percent:33});
});
test('unscored paper does not fabricate accuracy or net; verified result includes blanks',()=>{
 const paper={count:4,mode:'paper',answers:{'0':'A','1':'A'},duration:70,visits:[{index:1,seconds:11,changes:1},{index:0,seconds:20,changes:0}]};
 assert.equal(c.result(paper).scored,false);assert.equal(c.result(paper).net,null);
 assert.deepEqual(c.result({...paper,score:{correct:1,wrong:1,blank:2,net:.75}}),{count:4,answered:2,blank:2,scored:true,correct:1,wrong:1,net:.75,accuracy:25,duration:70,secondsPerQuestion:35,slow:[{number:1,seconds:20},{number:2,seconds:11}],changes:1});
 assert.equal(c.result({...paper,score:{correct:2,wrong:2,blank:2,net:1}}).scored,false);
});
