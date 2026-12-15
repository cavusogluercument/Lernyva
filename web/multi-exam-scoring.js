(function(root){'use strict';
const language=new Set(['YDS','e-YDS','YÖKDİL-Fen','YÖKDİL-Sağlık','YÖKDİL-Sosyal']);
function rule(exam){if(language.has(exam))return {penalty:0,questions:80,verifiedYear:null};if(['TYT','AYT','YDT','DGS','ALES','TUS','DUS','MEB-AGS'].includes(exam)||exam.startsWith('KPSS-')||exam.startsWith('ÖABT-'))return {penalty:.25,questions:null,verifiedYear:null};return null;}
function result(exam,{correct,wrong,blank,penalty}){
 const E=root.BILVIONEXAMS34;if(!E||(!Object.hasOwn(E.catalog,exam)&&!['TUS','e-YDS'].includes(exam)))throw Error('Unknown exam');
 const isLanguage=language.has(exam),p=isLanguage?0:(penalty??rule(exam)?.penalty);
 if(![correct,wrong,blank].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=10000))throw Error('Invalid counts');
 const total=correct+wrong+blank;if(isLanguage&&total!==80)throw Error('Full language exam requires 80 questions');
 const net=E.summarize(correct,wrong,blank,p).net;
 return {exam,correct,wrong,blank,total,net,score:isLanguage?correct*1.25:null,scoreKind:isLanguage?'raw-language-score':'unavailable',reason:isLanguage?null:'Official score requires exam-specific rules and statistics'};
}
function ielts(bands){if(!Array.isArray(bands)||bands.length!==4||!bands.every(x=>Number.isFinite(x)&&x>=0&&x<=9&&Number.isInteger(x*2)))throw Error('Invalid IELTS bands');return {bands:[...bands],overall:Math.round(bands.reduce((a,b)=>a+b,0)/2)/2,scoreKind:'calculated-from-entered-bands'};}
function standardize(net,mean,sd){if(![net,mean,sd].every(Number.isFinite)||sd<=0)throw Error('Invalid statistics');return 50+10*(net-mean)/sd;}
function weightedEstimate({year,source,sections}){if(!Number.isInteger(year)||year<2000||year>2100||typeof source!=='string'||!source.trim()||!Array.isArray(sections)||!sections.length||sections.length>30)throw Error('Invalid model');let total=0,weight=0;const names=new Set();const details=sections.map(s=>{if(typeof s.name!=='string'||!s.name.trim()||names.has(s.name)||!Number.isFinite(s.weight)||s.weight<=0)throw Error('Invalid section');names.add(s.name);const standard=standardize(s.net,s.mean,s.sd);total+=standard*s.weight;weight+=s.weight;return {name:s.name,standard,weight:s.weight};});if(Math.abs(weight-1)>1e-9)throw Error('Weights must sum to one');return {year,source,details,index:total,scoreKind:'illustrative-standardized-index',official:false};}
function obp(diploma,{reduced=false}={}){if(!Number.isFinite(diploma)||diploma<0||diploma>100||typeof reduced!=='boolean')throw Error('Invalid diploma grade');const value=Math.max(50,diploma)*5;return {obp:value,contribution:value*(reduced?.06:.12),reduced,verifiedYear:null};}
function obpPlacement(base,diploma,options){if(!Number.isFinite(base)||base<0||base>500)throw Error('Invalid base score');const r=obp(diploma,options);return {...r,base,placement:base+r.contribution,official:false};}
function dgsObp(diploma){if(!Number.isFinite(diploma)||diploma<0||diploma>100)throw Error('Invalid diploma grade');return {obp:Math.max(50,diploma)*.8,verifiedYear:null};}
const tytTests=['TYT-Türkçe','TYT-Sosyal','TYT-Matematik','TYT-Fen'];
const yksTests=Object.freeze({TYT:Object.freeze([...tytTests]),SAY:Object.freeze([...tytTests,'AYT-Matematik','AYT-Fen']),EA:Object.freeze([...tytTests,'AYT-Matematik','AYT-Edebiyat-Sosyal1']),SÖZ:Object.freeze([...tytTests,'AYT-Edebiyat-Sosyal1','AYT-Sosyal2']),DİL:Object.freeze([...tytTests,'YDT'])});
function yksIndex(type,model){if(!Object.hasOwn(yksTests,type)||!Array.isArray(model?.sections))throw Error('Invalid YKS model');const required=yksTests[type];if(model.sections.length!==required.length||!required.every(name=>model.sections.some(s=>s.name===name)))throw Error('Missing or unexpected test');return {...weightedEstimate(model),exam:'YKS',type};}
const aptitudeWeights=Object.freeze({SAY:Object.freeze([.75,.25]),EA:Object.freeze([.5,.5]),SÖZ:Object.freeze([.25,.75])});
function aptitudeIndex(exam,type,{year,source,numeric,verbal}={}){if(!['ALES','DGS'].includes(exam)||!Object.hasOwn(aptitudeWeights,type)||!numeric||!verbal)throw Error('Invalid aptitude model');const w=aptitudeWeights[type];return {...weightedEstimate({year,source,sections:[{...numeric,name:'Sayısal',weight:w[0]},{...verbal,name:'Sözel',weight:w[1]}]}),exam,type,verifiedYear:null,includesAcademicContribution:false};}
root.BILVIONSCORE34=Object.freeze({result,ielts,rule,standardize,weightedEstimate,obp,obpPlacement,dgsObp,yksTests,yksIndex,aptitudeWeights,aptitudeIndex});
})(globalThis);
