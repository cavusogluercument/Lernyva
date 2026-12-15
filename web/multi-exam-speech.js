(function(root){'use strict';
function recognize({consent=false,lang='en-GB',onResult=()=>{},onError=()=>{},onEnd=()=>{}}={},env=root){
if(consent!==true)throw Error('Explicit speech processing consent required');
const Recognition=env.SpeechRecognition||env.webkitSpeechRecognition;
if(!Recognition)throw Error('Speech recognition unavailable');
const r=new Recognition();r.lang=lang;r.continuous=true;r.interimResults=true;
r.onresult=e=>{let final='',interim='';for(let i=0;i<e.results.length;i++){const result=e.results[i];if(result.isFinal)final+=result[0].transcript+' ';else interim+=result[0].transcript+' ';}onResult({final:final.trim(),interim:interim.trim()});};
r.onerror=e=>onError(e.error||'unknown');r.onend=onEnd;r.start();
return Object.freeze({stop:()=>r.stop(),abort:()=>r.abort()});}
function speak(text,{lang='en-GB',rate=1}={},env=root){if(typeof text!=='string'||!text.trim()||text.length>5000||!Number.isFinite(rate)||rate<0.5||rate>2)throw Error('Invalid speech input');if(!env.speechSynthesis||!env.SpeechSynthesisUtterance)throw Error('Speech synthesis unavailable');const u=new env.SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;env.speechSynthesis.speak(u);return ()=>env.speechSynthesis.cancel();}
root.BILVIONSPEECH34=Object.freeze({recognize,speak});
})(globalThis);
