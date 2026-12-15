(function(root){'use strict';
function parseMany(text){
 if(typeof text!=='string'||text.length>30000)return {ok:false,questions:[],issues:['invalid-input']};
 const raw=text.replace(/\r\n?/g,'\n').trim();if(!raw)return {ok:false,questions:[],issues:['empty-input']};
 const markers=[...raw.matchAll(/^[ \t]*(?:Soru[ \t]+|Question[ \t]+)?(\d{1,3})[.)][ \t]+/gim)];
 if(markers.length>100)return {ok:false,questions:[],issues:['too-many-markers']};
 const questions=[],issues=[];
 if(!markers.length){const result=root.BILVIONOCRQUESTION.parse(raw);return result.ok?{ok:true,questions:[{number:null,...result}],issues:[]}:{ok:false,questions:[],issues:['unparsed-question']};}
 if(raw.slice(0,markers[0].index).trim())issues.push('unparsed-prefix');
 let previous=0;
 for(let i=0;i<markers.length;i++){const m=markers[i],number=Number(m[1]),body=raw.slice(m.index+m[0].length,markers[i+1]?.index??raw.length).trim();if(number<=previous)issues.push('non-increasing-number:'+number);previous=number;const result=root.BILVIONOCRQUESTION.parse(body);if(result.ok)questions.push({number,...result});else issues.push('unparsed-question:'+number);}
 return {ok:questions.length>0&&issues.length===0,questions,issues};
}
root.BILVIONOCRMULTI={parseMany};})(globalThis);
