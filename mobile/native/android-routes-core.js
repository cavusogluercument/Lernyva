// Android product route catalog. Old PWA modules are not public Android pages.
(function(g){
 'use strict';
 const groups=Object.freeze({
  primary:Object.freeze(['home','planner','coach','library','synapse']),
  plan:Object.freeze(['tasks']),
  resources:Object.freeze(['atlas','notebook','notes','mindmap','booklet','bookletLab','bookletStudy']),
  review:Object.freeze(['cards','mistakes']),
  exam:Object.freeze(['simulator','immersiveExam','vivaVoice']),
  settings:Object.freeze(['profile','dashboardSettings','alerts','backup','portable']),
  progress:Object.freeze(['stats'])
 });
 const all=Object.freeze(Object.values(groups).flat());
 const allowed=new Set(all);
 const replacements=Object.freeze({ultra:'home',apex:'simulator',apexEvidence:'simulator',momentum:'home',universe:'home',documents:'coach',documentStudio:'coach',exams:'simulator',rooms:'home',social:'home',install:'profile',voyager:'planner',review:'synapse',nexus:'backup',adaptive:'simulator',insights:'stats',mastery:'planner',career:'planner',studio:'home',viva:'vivaVoice',tutor:'coach',manage:'profile',notebook:'notebook',groups:'home',membership:'profile',about:'profile',reports:'stats',deviceLab:'coach',systemHealth:'profile',adaptiveExam:'simulator',immersiveLibrary:'library',examJournal:'simulator',journey:'planner',recovery:'backup',libraryJournal:'library'});
 function resolve(id,recovery=[]){return allowed.has(id)||recovery.includes(id)?id:(Object.hasOwn(replacements,id)&&allowed.has(replacements[id])?replacements[id]:null)}
 const api=Object.freeze({groups,all,resolve,isPublic:id=>allowed.has(id)});
 g.BilvionRoutesCore=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
