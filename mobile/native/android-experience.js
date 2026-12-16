'use strict';
// Android-only UX refinement. Original workspaces, forms and records remain intact.
(() => {
 const $id=id=>document.getElementById(id);
 const t=(tr,en)=>L5(tr,en);
 const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};
 const copy=(e,tr,en)=>{e.dataset.langTr=tr;e.dataset.langEn=en;e.textContent=t(tr,en);return e};
 const action=(tr,en,fn,cls='btn')=>{const b=copy(el('button',cls),tr,en);b.type='button';b.addEventListener('click',fn);return b};
 const go=(id)=>()=>navigate(id);
 // A running OR paused, started session keeps its control; untouched idle timers do not.
 const originalMini=syncMini15;
 syncMini15=function(){
   originalMini();
   const active=document.querySelector('.view.active')?.id;
   const started=running||phaseStarted>0||remaining<Math.max(1,Number(data.settings[mode])||25)*60;
   const show=!!active&&active!=='home'&&started;
   $id('miniFocus15').classList.toggle('show15',show);
   document.body.classList.toggle('has-mini15',show);
 };
 syncMini15();
 // Essential operations near the title, using the real existing form and field.
 function jump(id){return ()=>{const target=$id(id);if(!target)return;target.scrollIntoView({block:'center',behavior:'auto'});if(target.matches('input:not([type=file]),textarea,select'))target.focus({preventScroll:true});};}
 const quick=[
  ['tasks','+ Görev ekle','+ Add task',jump('fullTitle')],
  ['planner','+ Çalışma bloğu','+ Study block',jump('planTitle')],
  ['library','+ Kaynak ekle','+ Add resource',jump('libTitle')],
  ['cards','+ Kart oluştur','+ Create card',jump('cardQuestion')],
  ['simulator','+ Soru bankasına ekle','+ Add to question bank',jump('bankQuestion')],
  ['review','Kart oluştur','Create a card',()=>{navigate('cards');jump('cardQuestion')()}],
  ['mistakes','Deneme oluştur','Create an exam',go('simulator')],
  ['mastery','Deneme oluştur','Create an exam',go('simulator')]
 ];
 for(const [view,tr,en,fn] of quick){
   const head=$id(view)?.querySelector('.pagehead');if(!head)continue;
   const button=action(tr,en,fn,'btn android-page-action');button.dataset.androidPageAction=view;
   const bar=el('div','android-page-actions');bar.append(button);head.after(bar);
 }
 // Reuse the existing discovery disclosure, whose children have been relocated
 // by the web workspace layout manager. Retain the original module order controls.
 const discovery=document.querySelector('#home .android-discovery');
 if(discovery){
   discovery.id='androidWorkspaceMore';discovery.classList.add('android-workspace-more');
   const summary=discovery.querySelector('summary');
   if(summary)copy(summary,'Tüm çalışma merkezleri','All study workspaces');
 }
 // Daily home: keep the timer, quick actions, today's plan, tasks and real
 // analysis open. Secondary cards remain live in an expandable section.
 function disclosure(id,tr,en,nodes){
   const details=el('details','android-workspace-more android-home-extra');details.id=id;
   const summary=copy(el('summary'),tr,en),content=el('div','android-workspace-content');
   content.append(...nodes);details.append(summary,content);return details;
 }
 const dash=document.querySelector('#home .dashboard');
 if(dash){
   const ancillary=[...dash.querySelectorAll('.dashcol > .card:not(.timer-card):not(.task-card)')];
   const route=dash.querySelector('.orbit-route17');if(route)ancillary.unshift(route);
   if(ancillary.length)dash.append(disclosure('androidExtraTools','Diğer odak araçları ve haftalık ritim','More focus tools and weekly rhythm',ancillary));
 }
 // The existing reorder/hide settings continue to target their section nodes.
 for(const [key,id,tr,en] of [['plan','androidClassicPlan','Çalışma rotası','Study route'],['stats','androidClassicStats','Günlük istatistikler','Daily statistics']]){
   const node=sectionNodes7[key];if(!node||node.tagName==='DETAILS')continue;
   const details=disclosure(id,tr,en,[]);node.before(details);details.querySelector('.android-workspace-content').append(node);sectionNodes7[key]=details;
 }
 // A compact launchpad makes frequent tools reachable before the full 58-item catalog.
 const sidebar=$id('sidebar'),search=$id('navSearch6');
 const quickMenu=el('section','android-menu-launchpad');quickMenu.id='androidMenuLaunchpad';
 quickMenu.append(copy(el('h2'),'Çalışma masası','Study desk'));
 const menuGrid=el('div','android-menu-grid');
 for(const [id,symbol,tr,en] of [
  ['home','⌂','Bugün','Today'],['tasks','✓','Görevler','Tasks'],['library','▤','Kaynaklar','Library'],
  ['cards','◇','Kartlar','Cards'],['simulator','◎','Deneme','Exams'],['dashboardSettings','⚙','Ayarlar','Settings']
 ]){
  const b=el('button','android-menu-tile');b.type='button';b.dataset.androidLaunch=id;b.onclick=go(id);
  const icon=el('span','android-menu-symbol');icon.textContent=symbol;icon.setAttribute('aria-hidden','true');
  b.append(icon,copy(el('span'),tr,en));menuGrid.append(b);
 }
 quickMenu.append(menuGrid);search.parentNode.insertBefore(quickMenu,$id('nav15-workspace').previousElementSibling);
 const nativeNavApply=navApply15;
 navApply15=function(){nativeNavApply();quickMenu.hidden=!!search.value.trim();};
 search.oninput=navApply15;
 // Preserve existing explicit preferences. Only the first Android opening starts with the main group unfolded.
 try{
   if(!localStorage.getItem('bilvion-android-menu-v2')){
     for(const key of ['learning','exams','community'])if(!(key in groupPrefs15))groupPrefs15[key]=false;
     localStorage.setItem('bilvion-android-menu-v2','1');saveNav15();
   }
 }catch{}
 navApply15();
 // Explain genuinely unavailable services; offer a usable on-device alternative.
 function notice(view,trTitle,enTitle,trText,enText,links){
   const root=$id(view),head=root?.querySelector('.pagehead');if(!head)return null;
   const card=el('section','android-service-notice card');card.dataset.androidNotice=view;
   const h=copy(el('h2'),trTitle,enTitle),p=copy(el('p'),trText,enText);
   const row=el('div','android-notice-actions');
   links.forEach(([tr,en,id])=>row.append(action(tr,en,go(id))));
   card.append(h,p,row);head.after(card);return card;
 }
 const remote=[
  ['rooms','Canlı odalar henüz bağlı değil','Live rooms are not connected','Bu Android sürümünde çevrimiçi oda ve kamera paylaşımı kullanılamaz. Yerel çalışma stüdyon hazır.','Online rooms and camera sharing are unavailable in this Android build. Your local study studio is ready.',[['Çalışma stüdyosu','Study studio','studio'],['Sessiz kütüphane','Quiet library','immersiveLibrary']]],
  ['social','Arkadaşlar ve lig henüz bağlı değil','Friends and league are not connected','Kişisel ilerlemen cihazda kalır. İnternet hesabı ve arkadaş paylaşımı bu sürümde etkin değil.','Your progress stays on device. Account and friend sharing are not enabled in this build.',[['Kişisel ilerlemem','My progress','career'],['Odak analizi','Focus analysis','stats']]],
  ['groups','Çevrimiçi gruplar henüz bağlı değil','Online groups are not connected','Ortak grup hedefleri bu sürümde etkin değil. Kendi haftalık planını oluşturabilirsin.','Shared group goals are unavailable in this build. Create your own weekly plan.',[['Haftalık plan','Weekly plan','planner'],['Hedeflerim','My goals','voyager']]]
 ];
 for(const [view,trH,enH,trP,enP,links] of remote){
   notice(view,trH,enH,trP,enP,links);
   const p=$id(view).querySelector('.pagehead p');if(p)copy(p,'Çevrimiçi özellikler','Online features');
   for(const e of $id(view).children)if(!e.classList.contains('pagehead')&&!e.classList.contains('android-service-notice'))e.classList.add('android-unavailable-content');
 }
 // Move real local backup above account-only controls; do not delete them.
 const backup=$id('backup'),localBackup=$id('backupDownload')?.closest('.card'),cloudBackup=$id('backupUpload')?.closest('.card');
 if(localBackup&&cloudBackup){cloudBackup.before(localBackup);cloudBackup.classList.add('android-unavailable-content');}
 const backupSubtitle=backup.querySelector('.pagehead p');if(backupSubtitle)copy(backupSubtitle,'Çalışma kayıtlarını cihazında yedekle ve aktar.','Back up and transfer your study records locally.');
 notice('backup','Yerel yedekleme hazır','Local backup is ready','Hesap yedeği bağlı değil. Verini güvenli biçimde bir dosyaya aktarabilir, PDF kaynaklarını ayrıca dahil edebilirsin.','Account backup is not connected. Export a local file and optionally include original PDF resources.',[['Tam çalışma alanı aktarımı','Transfer full workspace','portable']]);
 notice('nexus','Hesap eşitlemesi bağlı değil','Account sync is not connected','Bu sürümde kayıtların yalnızca cihazında. Dosya ile aktarım ve yerel geri dönüş kopyalarını kullan.','This build keeps your records on device. Use file transfer and local rollback snapshots.',[['Yerel yedek','Local backup','backup'],['Dosya aktarımı','File transfer','portable']]);
 $id('nexusCompare20')?.closest('.nexus-hero20')?.classList.add('android-unavailable-content');
 $id('nexusHistoryRefresh20')?.closest('.card')?.classList.add('android-unavailable-content');
 $id('nexusPreview20')?.classList.add('android-unavailable-content');
 // Replace misleading web install/permissions messaging only in the APK.
 const install=notice('install','BILVION Focus Android kurulu','BILVION Focus Android is installed','Yerel çalışma araçların hazır. Bu bir web kısayolu değil, Android uygulamasıdır.','Your local study tools are ready. This is an installed Android app, not a browser shortcut.',[['Android araçları','Android tools','dashboardSettings'],['Uygulama sağlığı','App health','systemHealth']]);
 if(install){
   const head=$id('install').querySelector('.pagehead');
   copy(head.querySelector('h1'),'Cihaz ve uygulama','Device and app');
   const p=head.querySelector('p');if(p)copy(p,'Sürüm 1.5.0 · Yerel çalışma alanı','Version 1.5.0 · Local workspace');
   for(const child of $id('install').children)if(child!==head&&child!==install)child.classList.add('android-unavailable-content');
 }
 const browserPermission=$id('desktopEnable7');
 if(browserPermission){
   browserPermission.classList.add('android-unavailable-content');
   $id('desktopStatus7')?.classList.add('android-unavailable-content');
   const nativeSettings=action('Android seans bildirimleri','Android session notifications',()=>showSettings());
   nativeSettings.id='androidOpenNotificationSettings';browserPermission.after(nativeSettings);
   const explanation=copy(el('p','android-notice-copy'),'Seans bitiş bildirimlerini Android izinleriyle yönet. Diğer hatırlatmalar uygulama içinde görünür.','Manage session alerts using Android permissions. Other reminders appear inside the app.');
   nativeSettings.after(explanation);
 }
 // Android uses a package update, not the hosted PWA update workflow.
 $id('healthUpdate27')?.classList.add('android-unavailable-content');
 $id('healthReload27')?.classList.add('android-unavailable-content');
 const health=$id('systemHealth');
 notice('systemHealth','Android çalışma alanı','Android workspace','Güncellemeler APK veya mağaza üzerinden yapılır. Yerel varlık ve depolama kontrollerini buradan kullanabilirsin.','Updates are installed through APK or app store. Use local asset and storage checks here.',[['Verilerimi yedekle','Back up my data','backup']]);
 $id('labOffline31')?.closest('.card')?.classList.add('android-device-lab-card');
 // 1.5: Match native system bar icons to the real WebView theme.
 const systemTools=globalThis.Capacitor?.getPlatform?.()==='android'?globalThis.Capacitor?.Plugins?.FocusTools:null;
 let lastBarTheme=null;
 function syncSystemBars(force=false){
   if(typeof systemTools?.setSystemBarTheme!=='function')return;
   const theme=document.body.classList.contains('light')?'light':'dark';
   if(!force&&theme===lastBarTheme)return;
   lastBarTheme=theme;
   try{Promise.resolve(systemTools.setSystemBarTheme({theme})).catch(()=>{if(lastBarTheme===theme)lastBarTheme=null;});}catch{lastBarTheme=null;}
 }
 new MutationObserver(()=>syncSystemBars()).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncSystemBars(true);});
 syncSystemBars(true);

 // Native audit: remove remaining web/account-only affordances without altering their web counterparts.
 const management=$id('manage');
 const manageCopy=management.querySelector('.pagehead p');
 if(manageCopy)copy(manageCopy,'Cihazındaki çalışma verilerini, profilini ve yedeklerini yönet.','Manage study records, profile and backups on this device.');
 $id('manageRefresh')?.closest('.card')?.classList.add('android-unavailable-content');
 const updateBox=$id('healthUpdate27')?.closest('.card');
 if(updateBox){
   const heading=updateBox.querySelector('h3'),desc=updateBox.querySelector('p');
   if(heading)copy(heading,'Android paket sürümü','Android package version');
   if(desc)copy(desc,'BILVION Focus 1.5.0 · APK ile güncellenir. Yerel kayıtlarını güncellemeden önce yedekleyebilirsin.','BILVION Focus 1.5.0 · Updates use APK packages. Back up your local records before updating.');
   updateBox.querySelector('a[href="/cdn-cgi/access/logout"]')?.classList.add('android-unavailable-content');
   $id('healthUpdateStatus27')?.classList.add('android-unavailable-content');
   updateBox.querySelector('.rowflex')?.classList.add('android-unavailable-content');
 }
 const healthHelp=health.querySelector('.grid > .card:nth-child(2) .notice');
 if(healthHelp)copy(healthHelp,'Temel araçlar çevrimdışı çalışır. Uygulamayı kaldırmak veya Android ayarlarından verilerini silmek yerel kayıtları kaldırır. Düzenli dosya yedeği al.','Core tools work offline. Uninstalling or clearing app data in Android deletes local records. Make regular file backups.');
 const healthInstall=health.querySelector('[data-go="install"]');
 if(healthInstall)copy(healthInstall,'Cihaz bilgileri','Device information');
 const cache=$id('healthOffline7');
 if(cache)copy(cache,'Paket varlıklarını kontrol et','Check packaged assets');
 // Keep the actual local planner and AI prompt copy. Hosted AI detail is not configured in this APK.
 $id('aiCoach')?.classList.add('android-unavailable-content');
 const coachStatus=$id('aiStatus');
 if(coachStatus)copy(coachStatus,'Yerel planlayıcı etkin. Çevrimiçi AI hizmeti bu APK’ye bağlı değil.','Local planner is available. Online AI is not connected in this APK.');

 // Start action-oriented workspaces with a short, persistent category selector.
 // No form or panel is rebuilt: existing event handlers and records remain intact.
 function panelSelector(view,groups,articleCount){
   const root=$id(view),head=root?.querySelector('.pagehead'),layout=root?.querySelector('.ultra-layout29');
   const panels=[...(layout?.querySelectorAll('.ultra-panel29')||[])];
   const hero=root?.querySelector('.ultra-hero29'),controls=root?.querySelector('.ultra-controls29'),metrics=root?.querySelector('.ultra-metrics29');
   if(!head||panels.length!==articleCount||!hero||!controls||!metrics)return;
   const sections={hero,controls,metrics,...Object.fromEntries(panels.map((p,i)=>[i,p]))};
   const strip=el('div','android-workspace-switch');
   strip.setAttribute('role','group');strip.setAttribute('aria-label',t('Çalışma alanı bölümleri','Workspace sections'));
   strip.dataset.workspaceSwitch=view;
   let selected=0;
   const buttons=groups.map(([tr,en,keys],i)=>{
     const b=action(tr,en,()=>select(i,true),'android-workspace-tab');
     b.dataset.workspaceTab=String(i);strip.append(b);return b;
   });
   function select(i,scroll){
     selected=i;
     const keys=new Set(groups[i][2]);
     for(const [key,node] of Object.entries(sections))node.classList.toggle('android-panel-hidden',!keys.has(key));
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     strip.dataset.activeTab=String(i);
     if(scroll)strip.scrollIntoView({block:'nearest',behavior:'auto'});
   }
   head.after(strip);select(selected,false);
 }
 panelSelector('ultra',[
   ['Özet','Overview',['hero','metrics','0']],
   ['Plan','Plan',['controls','1','5']],
   ['Kaynaklar','Resources',['2','3']],
   ['Analiz','Analysis',['4','6']]
 ],7);
 panelSelector('apex',[
   ['Özet','Overview',['hero','metrics','0']],
   ['Deneme','Practice',['3','4']],
   ['Analiz','Analysis',['controls','1','2']],
   ['Rehber','Guide',['5']]
 ],6);
 panelSelector('deviceLab',[
   ['Durum','Status',['hero','metrics','0']],
   ['Model ve ses','Model & sound',['2','3','4']],
   ['Raporlar','Reports',['controls','1']],
   ['Yardım','Help',['5','6']]
 ],7);
 // Test progress and cancel must remain available when model/audio panels are selected.
 const labSwitch=$id('deviceLab').querySelector('.android-workspace-switch');
 const labCancel=$id('labCancel31'),labStatus=$id('labRunStatus31')||labCancel?.previousElementSibling;
 if(labSwitch&&labCancel){
   const statusRow=el('div','android-lab-status');
   if(labStatus?.getAttribute('role')==='status')statusRow.append(labStatus);
   statusRow.append(labCancel);labSwitch.after(statusRow);
 }
 // Helpful next actions on empty screens; genuine forms only.
 const emptyActions=[
  ['atlas','+ Kaynak ekle','+ Add resource',()=>{navigate('library');jump('libTitle')()}],
  ['tutor','Soru bankası aç','Open question bank',()=>{navigate('simulator');jump('bankQuestion')()}],
  ['recovery','Deneme oluştur','Create an exam',go('simulator')],
  ['bookletLab','PDF ekle','Add a PDF',go('booklet')]
 ];
 for(const [view,tr,en,fn] of emptyActions){
   const h=$id(view)?.querySelector('.pagehead');if(!h)continue;
   const row=el('div','android-page-actions');const b=action(tr,en,fn,'btn android-page-action');
   b.dataset.androidPageAction=view;row.append(b);h.after(row);
 }
 // Use meaningful titles for a native app without removing functional help text.
 const installNav=sidebar.querySelector('[data-view="install"]');
 if(installNav){const label=installNav.querySelector('span');if(label)copy(label,'Cihaz ve uygulama','Device and app');}
})();
