(function(root){
'use strict';
function assess({ramBytes,availableBytes,storageBytes},model){
 for(const n of [ramBytes,availableBytes,storageBytes,model?.fileBytes,model?.estimatedWorkingBytes])if(!Number.isSafeInteger(n)||n<=0)throw Error('Invalid resource estimate');
 if(availableBytes>ramBytes)throw Error('Invalid memory report');
 const reasons=[];
 if(storageBytes<model.fileBytes+256*1024*1024)reasons.push('storage');
 if(availableBytes<model.estimatedWorkingBytes+512*1024*1024)reasons.push('memory');
 return {eligible:!reasons.length,reasons,estimated:true};
}
function createEngine(transport){
 if(!transport||typeof transport.generate!=='function'||typeof transport.capabilities!=='function')throw Error('Local inference unavailable');
 let busy=false;
 return Object.freeze({
 async capabilities(){return transport.capabilities();},
 async generate(prompt,{maxTokens=256,modelId}={}){
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>12000||!Number.isInteger(maxTokens)||maxTokens<1||maxTokens>1024)throw Error('Invalid generation request');
 if(modelId!==undefined&&(typeof modelId!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(modelId)))throw Error('Invalid model id');
 if(busy)throw Error('Inference already running');
 busy=true;
 try{const c=await transport.capabilities();if(c?.ready!==true||c?.local!==true)throw Error('Local model not ready');
 const r=await transport.generate({prompt,maxTokens,...(modelId===undefined?{}:{modelId})});if(typeof r?.text!=='string'||r.text.length>100000)throw Error('Invalid inference response');return {text:r.text,mode:'local',requiresReview:true};
 }finally{busy=false;}
 }
 });
}
function androidEngine(){const c=root.Capacitor;if(c?.getPlatform?.()!=='android'||!c.isPluginAvailable?.('LocalInference'))return null;return createEngine(c.Plugins.LocalInference);}
root.BILVIONLocalInference=Object.freeze({assess,createEngine,androidEngine});
})(globalThis);
