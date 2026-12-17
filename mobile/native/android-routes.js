'use strict';
(()=>{
 const core=globalThis.BilvionRoutesCore,$=id=>document.getElementById(id),tr=(a,b)=>document.documentElement.lang==='en'?b:a;
 // The older script bundle references controls by ID even while closed. Keep
 // those references in an inert compatibility container, not in the route DOM.
 const retired=document.createElement('div');retired.id='androidRetiredCompatibility';retired.hidden=true;retired.inert=true;retired.setAttribute('aria-hidden','true');
 document.body.append(retired);
 const main=document.querySelector('main.main');
 const oldNodes=[...document.querySelectorAll('.view')].filter(e=>!core.isPublic(e.id));
 const originalNavigate=navigate;
 const restoreLegacy=()=>{const recover=[];
  if(typeof v19!=='undefined'&&v19.active)recover.push('viva');
  return recover;
 };
 function archive(node){
  node.classList.remove('view','active');node.setAttribute('aria-hidden','true');node.hidden=true;node.inert=true;node.dataset.androidRetired='true';retired.append(node);
 }
 function activateRecovery(node){node.classList.add('view');node.removeAttribute('aria-hidden');node.hidden=false;node.inert=false;delete node.dataset.androidRetired;node.dataset.androidRecovery='true';main.append(node)}
 for(const node of oldNodes){if(restoreLegacy().includes(node.id))activateRecovery(node);else archive(node)}
 for(const id of core.all){const node=$(id);if(!node||!node.classList.contains('view'))throw Error('Android route missing: '+id);node.dataset.androidRoute='public';}
 const retiredIds=oldNodes.map(n=>n.id);
 // CSS rule also covers dynamically rendered old data-go links; it is not
 // the navigation guard. The guard handles script calls, old URLs and back.
 const style=document.createElement('style');style.id='androidRetiredLinkRules';
 const gated=retiredIds.filter(id=>!restoreLegacy().includes(id));
 style.textContent='#androidRetiredCompatibility{display:none!important}'+gated.flatMap(id=>['[data-go="'+id+'"]','[data-view="'+id+'"]','[data-context-go="'+id+'"]','[data-android-launch="'+id+'"]']).join(',')+'{display:none!important}';
 document.head.append(style);
 const active=()=>document.querySelector('.view.active')?.id;
 navigate=function(id,...args){
  const recovery=restoreLegacy();
  if(recovery.includes(id)&&$(id)?.dataset.androidRetired)activateRecovery($(id));
  const route=core.resolve(id,recovery);
  if(!route)return false;
  const result=originalNavigate(route,...args);
  // Completed recovery is retired on leaving, not while showing its result.
  for(const node of oldNodes)if(node.dataset.androidRecovery&&!recovery.includes(node.id)&&active()!==node.id){delete node.dataset.androidRecovery;archive(node)}
  return result;
 };
 if(!core.isPublic(active())&&!restoreLegacy().includes(active()))navigate('home');
 const requested=new URLSearchParams(location.search).get('view');if(requested&&!core.isPublic(requested))navigate(core.resolve(requested,restoreLegacy())||'home');
 // Remap a few explicit contextual actions that previously launched duplicate pages.
 const setText=(e,a,b)=>{if(!e)return;e.dataset.langTr=a;e.dataset.langEn=b;e.textContent=tr(a,b)};
 const planTools=$('androidPlanTools');
 if(planTools?.children[1]){const b=planTools.children[1];setText(b,'Sınav rotası','Exam roadmap');b.onclick=()=>{$('androidStudyGoalEditor').open=true;$('androidStudyGoalEditor').scrollIntoView({block:'start',behavior:'smooth'})};}
 const pdfTool=$('androidPdfTools')?.querySelector('button');if(pdfTool){setText(pdfTool,'AI ile çalış','Study with AI');pdfTool.onclick=()=>{navigate('coach');document.querySelector('[data-ai-mode="source"]')?.click();$('androidAiPdf')?.click()}}
 const libToDoc=$('libToDoc');if(libToDoc){setText(libToDoc,'AI ile çalış','Study with AI');libToDoc.onclick=()=>{if(!libSelected?.text?.trim())return;navigate('coach');document.querySelector('[data-ai-mode="source"]')?.click();const s=$('androidAiText');if(s){s.value=libSelected.text.slice(0,s.maxLength);s.dispatchEvent(new Event('input'))}}}
 const statsReport=$('stats').querySelector('.android-context-actions');if(statsReport?.textContent.includes('Rapor'))statsReport.remove();
 // Optical practice is a distinct child of practice exams, not an extra menu.
 const examHead=$('simulator').querySelector('.pagehead');const row=document.createElement('div');row.className='android-context-actions';
 const optical=document.createElement('button');optical.type='button';optical.className='btn';setText(optical,'Optik sınav provası','Paper exam practice');optical.onclick=()=>navigate('immersiveExam');row.append(optical);examHead.after(row);
 // Preserve old active written practice without exposing it on new installs.
 if(restoreLegacy().includes('viva')){const b=document.createElement('button');b.type='button';b.className='btn';setText(b,'Önceki açık sözlü provaya dön','Resume previous oral practice');b.onclick=()=>navigate('viva');$('vivaVoice').querySelector('.pagehead').after(b);}
 const catalog=()=>[...document.querySelectorAll('.view[data-android-route="public"],.view[data-android-recovery="true"]')].map(n=>n.id);
 globalThis.BilvionAndroidRoutes=Object.freeze({catalog,public:core.all,retired:Object.freeze(retiredIds),resolve:id=>core.resolve(id,restoreLegacy())});
})();
