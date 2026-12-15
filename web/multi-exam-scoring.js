(function(root){'use strict';
const language=new Set(['YDS','e-YDS','YÖKDİL-Fen','YÖKDİL-Sağlık','YÖKDİL-Sosyal']);
function result(exam,{correct,wrong,blank,penalty}){
 const E=root.BILVIONEXAMS34;if(!E||(!Object.hasOwn(E.catalog,exam)&&!['TUS','e-YDS'].includes(exam)))throw Error('Unknown exam');
 const isLanguage=language.has(exam),p=isLanguage?0:penalty;
 if(![correct,wrong,blank].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=10000))throw Error('Invalid counts');
 const total=correct+wrong+blank;if(isLanguage&&total!==80)throw Error('Full language exam requires 80 questions');
 const net=E.summarize(correct,wrong,blank,p).net;
 return {exam,correct,wrong,blank,total,net,score:isLanguage?correct*1.25:null,scoreKind:isLanguage?'raw-language-score':'unavailable',reason:isLanguage?null:'Official score requires exam-specific rules and statistics'};
}
function ielts(bands){if(!Array.isArray(bands)||bands.length!==4||!bands.every(x=>Number.isFinite(x)&&x>=0&&x<=9&&Number.isInteger(x*2)))throw Error('Invalid IELTS bands');return {bands:[...bands],overall:Math.round(bands.reduce((a,b)=>a+b,0)/2)/2,scoreKind:'calculated-from-entered-bands'};}
root.BILVIONSCORE34=Object.freeze({result,ielts});
})(globalThis);
