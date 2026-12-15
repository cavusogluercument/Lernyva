(function(root){'use strict';
const R=root.BILVIONREADING34;
function validate(task){if(!R)throw Error('Reading assessment core required');const t=R.validate(task);if(typeof task.transcript!=='string'||!task.transcript.trim()||task.transcript.length>16000)throw Error('Invalid listening transcript');const audio=task.audioUrl??null;if(audio!==null&&(typeof audio!=='string'||audio.length>2000||!(audio.startsWith('/')&&!audio.startsWith('//'))&&!(typeof URL!=='undefined'&&(()=>{try{return new URL(audio).protocol==='https:';}catch{return false;}})())))throw Error('Audio must use same-origin path or HTTPS');return {...t,transcript:task.transcript.trim(),audioUrl:audio};}
function grade(task,responses){const t=validate(task);return R.grade(t,responses);}
function playerSource(task){const t=validate(task);return t.audioUrl;}
function revealTranscript(task){return validate(task).transcript;}
function sample(){return validate({id:'ielts-listening-sample-1',title:'Community library announcement',transcript:'The library will close at six on Friday for maintenance. Visitors can return borrowed books using the external drop box. The weekend reading group will meet in Room Four at ten on Saturday.',audioUrl:null,passage:'Listening practice. Read the questions, then listen to the recording when an audio asset is available.',questions:[{id:'l1',type:'short',prompt:'What time will the library close on Friday?',answer:['six','6','6 pm','6 p.m.']},{id:'l2',type:'short',prompt:'Where can visitors return books?',answer:['external drop box','drop box']},{id:'l3',type:'single',prompt:'Where will the reading group meet?',options:['Room Two','Room Three','Room Four'],answer:2}]});}
root.BILVIONLISTENING34=Object.freeze({validate,grade,playerSource,revealTranscript,sample});
})(globalThis);
