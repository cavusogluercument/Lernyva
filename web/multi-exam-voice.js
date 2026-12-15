(function(root){'use strict';
function create(env=root){let recorder=null,stream=null,chunks=[],started=0,pending=false;
function release(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;}
async function start(consent){if(consent!==true)throw Error('Explicit recording consent required');if(pending||recorder)throw Error('Recording already active');if(!env.navigator?.mediaDevices?.getUserMedia||!env.MediaRecorder)throw Error('Recording unavailable');pending=true;try{stream=await env.navigator.mediaDevices.getUserMedia({audio:true});recorder=new env.MediaRecorder(stream);chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};started=env.performance.now();recorder.start();}catch(e){release();recorder=null;throw e;}finally{pending=false;}}
function stop(){if(!recorder||recorder.state!=='recording')return Promise.reject(Error('No active recording'));const r=recorder;const seconds=Math.max(0,(env.performance.now()-started)/1000);return new Promise((resolve,reject)=>{r.onstop=()=>{const blob=new env.Blob(chunks,{type:r.mimeType});chunks=[];release();recorder=null;resolve({blob,seconds});};r.onerror=()=>{chunks=[];release();recorder=null;reject(Error('Recording failed'));};try{r.stop();}catch(e){release();recorder=null;reject(e);}});}
return Object.freeze({start,stop});}
function metrics(transcript,seconds){if(typeof transcript!=='string'||!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid speech metrics');const words=transcript.trim().split(/\s+/u).filter(Boolean).length;return {words,seconds,wordsPerMinute:Math.round(words*60/seconds)};}
root.BILVIONVOICE34=Object.freeze({create,metrics});
})(globalThis);
