'use strict';
// Android-only UX refinement. Original workspaces, forms and records remain intact.
(() => {
 const $id=id=>document.getElementById(id);
 const t=(tr,en)=>L5(tr,en);
 const el=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e};
 const copy=(e,tr,en)=>{e.dataset.langTr=tr;e.dataset.langEn=en;e.textContent=t(tr,en);return e};
 const action=(tr,en,fn,cls='btn')=>{const b=copy(el('button',cls),tr,en);b.type='button';b.addEventListener('click',fn);return b};
 const go=(id)=>()=>navigate(id);
 const workspaceReveals=new Map();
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
 function jump(id){return ()=>{const target=$id(id);if(!target)return;workspaceReveals.get(target.closest('.view')?.id)?.(target);target.scrollIntoView({block:'center',behavior:'auto'});if(target.matches('input:not([type=file]),textarea,select'))target.focus({preventScroll:true});};}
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
   const sound=ancillary.find(node=>node.querySelector('.soundgrid')||/Ses manzaraları|Soundscapes/.test(node.textContent));
   for(const node of ancillary)if(node!==sound)node.classList.add('android-panel-hidden');
   dash.querySelector('.orbit-route17')?.classList.add('android-panel-hidden');
   if(sound)dash.append(disclosure('androidExtraTools','Odak sesleri','Focus sounds',[sound]));
 }
 // The existing reorder/hide settings continue to target their section nodes.
 for(const [key,id,tr,en] of [['plan','androidClassicPlan','Çalışma rotası','Study route'],['stats','androidClassicStats','Günlük istatistikler','Daily statistics']]){
   const node=sectionNodes7[key];if(!node||node.tagName==='DETAILS')continue;
   const details=disclosure(id,tr,en,[]);node.before(details);details.querySelector('.android-workspace-content').append(node);sectionNodes7[key]=details;
 }
 // 1.9: one flat, four-entry menu. Bottom destinations are not duplicated.
 // Keep hidden navigation nodes for the legacy record/search/navigation code;
 // the user-facing catalog is explicitly allowlisted rather than another hierarchy.
 const sidebar=$id('sidebar'),search=$id('navSearch6');
 const retiredNav=new Set(['rooms','social','groups','membership','nexus','install','about','ultra','apex','apexEvidence','deviceLab','momentum','journey','career','universe','manage','exams','adaptive','adaptiveExam','mastery','tutor','studio','insights']);
 const pageNames=[
  ['home','Bugün','Today','pomodoro sayaç timer odak'],
  ['planner','Plan','Plan','takvim haftalık program hedef'],
  ['library','Çalışma alanı','Study workspace','ders kitap dosya OCR fotoğraf tara defter kayıt'],
  ['synapse','Tekrar','Review','aralıklı öğrenme yanlış tekrar'],
  ['tasks','Görevler','Tasks','yapılacak ödev görev'],
  ['simulator','Denemeler','Practice exams','sınav test soru bankası'],
  ['immersiveExam','Sınav salonu','Exam hall','gerçekçi optik kitapçık süreli sınav salonu'],
  ['vivaVoice','Sözlü prova','Oral practice','ses mikrofon konuşma'],
  ['profile','Ayarlar','Settings','profil gizlilik tema dil izin'],
  ['coach','AI çalışma asistanı','AI study assistant','yapay zeka özet kart ai plan sohbet prova'],
  ['atlas','PDF okuyucu','PDF reader','pdf okuma'],
  ['booklet','Kitapçık','Booklet','kitapçık çalışma kağıdı'],
  ['notebook','Ders notları','Study notes','not defter'],
  ['cards','Hafıza kartları','Flashcards','kart ezber flashcard'],
  ['mistakes','Yanlışlar','Mistakes','hata yanlış soru'],
  ['stats','Öğrenme ilerlemesi','Learning progress','istatistik süre ilerleme'],
  ['backup','Yedekleme','Backup','veri aktar geri yükle']
 ];
 const publicPages=new Map(pageNames.map(([id,tr,en,keywords])=>[id,{tr,en,keywords}]));
 const allNav=new Map([...sidebar.querySelectorAll('.nav-group15 [data-view]')].map(b=>[b.dataset.view,b]));
 for(const [id,tr,en] of pageNames){
  const node=allNav.get(id)?.querySelector('span');if(node)copy(node,tr,en);
 }
 const legacyNav=search.parentElement;legacyNav.classList.add('android-panel-hidden');legacyNav.setAttribute('aria-hidden','true');
 search.value='';
 const menu=el('nav','android-menu-flat');menu.id='androidMenuFlat';menu.setAttribute('aria-label',t('Menü','Menu'));
 function destinationRow(id,symbol,tr,en,subTr,subEn,fn=go(id)){
  const button=el('button','android-destination-row');button.type='button';button.dataset.androidLaunch=id;button.onclick=fn;
  const icon=el('span','android-destination-icon');icon.textContent='';icon.setAttribute('aria-hidden','true');const glyph=el('span');glyph.dataset.uiIcon=({simulator:'exam',vivaVoice:'mic',profile:'settings',dashboardSettings:'theme',alerts:'bell',backup:'swap'})[id]||'notes';icon.append(glyph);
  const words=el('span','android-destination-text');words.append(copy(el('strong'),tr,en),copy(el('small'),subTr,subEn));
  const arrow=el('span','android-destination-arrow');arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
  button.append(icon,words,arrow);return button;
 }
 for(const entry of [
  ['simulator','◎','Denemeler','Practice exams','Soru bankası ve sonuçlar','Question bank and results'],
  ['stats','↗','İlerleme','Progress','Odak ve öğrenme özeti','Focus and learning summary'],
  ['profile','⚙','Ayarlar','Settings','Görünüm, bildirimler ve veriler','Appearance, alerts and data']
 ])menu.append(destinationRow(...entry));
 const footer=sidebar.querySelector('.side-bottom');
 sidebar.insertBefore(menu,footer);
 const brand=sidebar.querySelector('.brand'),close=el('button','android-menu-close');close.type='button';close.textContent='';const closeIcon=el('span');closeIcon.dataset.uiIcon='close';close.append(closeIcon);
 close.setAttribute('aria-label',t('Menüyü kapat','Close menu'));close.onclick=()=>$id('navShade17').click();brand.append(close);
 copy(brand.querySelector('small'),'Bilvion Technology','Bilvion Technology');
 const themeControl=footer.querySelector('.android-theme-button'); // moved to Settings below
 footer.querySelector('.levelbox')?.classList.add('android-panel-hidden');
 footer.querySelector('nav')?.classList.add('android-panel-hidden');
 copy(footer.querySelector(':scope > small'),'Bilvion Technology · 17.0.0-dev.4','Bilvion Technology · 17.0.0-dev.4');
 navApply15=function(){
  const active=document.querySelector('.view.active')?.id;
  for(const b of menu.children){const selected=b.dataset.androidLaunch===active;b.classList.toggle('android-menu-current',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
 };
 search.oninput=()=>{search.value='';navApply15()};
 revealGroup15=function(){navApply15()};
 new MutationObserver(()=>{if(sidebar.classList.contains('open')){sidebar.scrollTop=0;navApply15()}}).observe(sidebar,{attributes:true,attributeFilter:['class']});
 // Search is centralized in the top search button. All real user records
 // survive; only page hits are restricted to the canonical workspace list.
 const previousRecords=localRecords13;
 localRecords13=function(){
  const records=previousRecords(),seen=new Set();
  return records.filter(r=>{if(r.type!=='view')return true;if(!publicPages.has(r.id)||seen.has(r.id))return false;seen.add(r.id);return true})
   .map(r=>{const page=r.type==='view'?publicPages.get(r.id):null;return page?{...r,title:t(page.tr,page.en),text:page.keywords}:r});
 };
 for(const id of retiredNav)for(const b of document.querySelectorAll('[data-go="'+id+'"]'))b.classList.add('android-unavailable-content');
  const bannerA=document.querySelector('#home .v2hero'),bannerB=document.querySelector('#home .v6hero');
 if(bannerA?.querySelector('h2')&&bannerA.querySelector('p')){copy(bannerA.querySelector('h2'),'Ders çalışma araçları','Study tools');copy(bannerA.querySelector('p'),'Çalışma planını oluştur ve belgelerinden sorular çıkar.','Create a study plan and turn documents into questions.');}
 if(bannerB?.querySelector('h2')&&bannerB.querySelector('p')){copy(bannerB.querySelector('h2'),'Kişisel çalışma programın','Your study plan');copy(bannerB.querySelector('p'),'Zayıf konularına göre haftalık program oluştur ve ilerlemeni izle.','Plan your study week around weaker subjects and track progress.');}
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
 notice('backup','Yerel yedekleme hazır','Local backup is ready','Hesap yedeği bağlı değil. Verini güvenli biçimde bir dosyaya aktarabilir, PDF kaynaklarını ayrıca dahil edebilirsin.','Account backup is not connected. Export a local file and optionally include original PDF resources.',[['Tam çalışma alanı aktarımı','Transfer full workspace','portable'],['Yerel geri dönüş kopyaları','Local recovery snapshots','nexus']]);
 notice('nexus','Hesap eşitlemesi bağlı değil','Account sync is not connected','Bu sürümde kayıtların yalnızca cihazında. Dosya ile aktarım ve yerel geri dönüş kopyalarını kullan.','This build keeps your records on device. Use file transfer and local rollback snapshots.',[['Yerel yedek','Local backup','backup'],['Dosya aktarımı','File transfer','portable']]);
 $id('nexusCompare20')?.closest('.nexus-hero20')?.classList.add('android-unavailable-content');
 $id('nexusHistoryRefresh20')?.closest('.card')?.classList.add('android-unavailable-content');
 $id('nexusPreview20')?.classList.add('android-unavailable-content');
 // Replace misleading web install/permissions messaging only in the APK.
 const install=notice('install','BILVION Focus Android kurulu','BILVION Focus Android is installed','Yerel çalışma araçların hazır. Bu bir web kısayolu değil, Android uygulamasıdır.','Your local study tools are ready. This is an installed Android app, not a browser shortcut.',[['Android araçları','Android tools','dashboardSettings'],['Uygulama sağlığı','App health','systemHealth']]);
 if(install){
   const head=$id('install').querySelector('.pagehead');
   copy(head.querySelector('h1'),'Cihaz ve uygulama','Device and app');
   const p=head.querySelector('p');if(p)copy(p,'Sürüm 17.0.0-dev.4 · Yerel çalışma alanı','Version 17.0.0-dev.4 · Local workspace');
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
   if(desc)copy(desc,'BILVION Focus 17.0.0-dev.4 · APK ile güncellenir. Yerel kayıtlarını güncellemeden önce yedekleyebilirsin.','BILVION Focus 17.0.0-dev.4 · Updates use APK packages. Back up your local records before updating.');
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
 // Study workflows: preserve live form nodes and provide direct navigation.
 // Visibility belongs to this Android layer, not to the persisted web records.
 function studySections(view,groups,containers=[]){
   const root=$id(view),head=root?.querySelector('.pagehead');
   const all=[...new Set(groups.flatMap(g=>g[2]))].filter(Boolean);
   if(!head||groups.some(g=>g[2].some(n=>!n)))return null;
   const strip=el('div','android-workspace-switch android-study-switch');
   strip.style.setProperty('--study-tabs',groups.length);
   strip.dataset.workspaceSwitch=view;
   strip.setAttribute('role','group');strip.setAttribute('aria-label',t('Çalışma adımları','Study steps'));
   if(view==='booklet')strip.classList.add('booklet-control7');
   const buttons=groups.map(([tr,en],i)=>{
     const b=action(tr,en,()=>select(i,true),'android-workspace-tab');
     b.dataset.workspaceTab=String(i);strip.append(b);return b;
   });
   function select(i,scroll=false){
     const visible=new Set(groups[i][2]);
     for(const node of all)node.classList.toggle('android-panel-hidden',!visible.has(node));
     for(const container of containers)container.classList.toggle('android-panel-hidden',!all.some(n=>visible.has(n)&&container.contains(n)));
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
     strip.dataset.activeTab=String(i);
     if(scroll&&root.classList.contains('active'))window.scrollTo({top:0,behavior:'instant'});
   }
   workspaceReveals.set(view,target=>{
     if(!target.closest('.android-panel-hidden'))return;
     const i=groups.findIndex(g=>g[2].some(n=>n===target||n.contains(target)));
     if(i>=0)select(i,false);
   });
   // Keep the selector after the existing page action when present.
   const after=head.nextElementSibling?.classList.contains('android-page-actions')?head.nextElementSibling:head;
   after.after(strip);select(0);return select;
 }
 // Library: collection, import, and preview. Selecting a resource shows the actual preview.
 // Separate long workspaces by purpose; active exam/prova panels stay outside tabs.
 const planner=$id('planner'),planGrid=planner.querySelector(':scope > .grid'),planCards=[...planGrid.children],planBalance=planner.querySelector(':scope > .card');
 studySections('planner',[
  ['Hafta','Week',[planCards[0]]],['Blok ekle','Add block',[planCards[1]]],['Denge','Balance',[planBalance]]
 ],[planGrid]);
 const sim=$id('simulator'),simGrid=$id('simSetup'),simCards=[...simGrid.children];
 studySections('simulator',[
  ['Deneme','Exam',[simCards[0]]],['Soru bankası','Question bank',[simCards[1]]],['Geçmiş','History',[$id('simHistoryCard')]]
 ],[simGrid]);
 const viva=$id('vivaVoice'),vivaHero=viva.querySelector('.voice-card23'),vivaSetup=$id('voiceSetup23'),vivaConfig=$id('voiceConfig28'),vivaHistory=[...viva.children].find(n=>n.querySelector('#voiceHistoryTitle23'));
 // The practice form is the primary task; preserve motor status/configuration
 // while making advanced parameters optional rather than filling the first screen.
 vivaHero.classList.add('android-viva-compact');
 const vivaHead=viva.querySelector('.pagehead');copy(vivaHead.querySelector('h1'),'Sözlü prova','Oral practice');copy(vivaHead.querySelector('p'),'Kaynağından soru seç, sesli veya yazılı yanıtla.','Choose questions from your source and answer by voice or text.');
 vivaHead.querySelector('.eyebrow')?.classList.add('android-panel-hidden');
 const advanced=el('details','android-viva-advanced');advanced.id='androidVivaAdvanced';advanced.append(copy(el('summary'),'Prova seçenekleri','Practice options'));
 const voiceForm=$id('voiceSetupForm23'),voicePool=$id('voicePool23');
 for(const id of ['voiceStyle23','voiceFollow23','voiceEngine23']){const field=$id(id);advanced.append(field.closest('label'));}
 advanced.append($id('voiceRoute26'));voicePool.before(advanced);
 studySections('vivaVoice',[
  ['Prova','Practice',[vivaHero,vivaSetup,vivaConfig]],['Geçmiş','History',[vivaHistory]]
 ]);
 const lib=$id('library'),libGrid=lib.querySelector(':scope > .grid'),libCards=[...libGrid.children];
 const libPreview=$id('libPreview').closest('.card');
 const libSelect=studySections('library',[
   ['Kaynaklar','Resources',[libCards[0]]],
   ['Kaynak ekle','Add source',[libCards[1],$id('batchImport27')]],
   ['Önizleme','Preview',[libPreview]]
 ],[libGrid]);
 if(libSelect){
   // The individual file form is the primary import; bulk import is optional.
   libGrid.after($id('batchImport27'));
   const priorShow=showResource;
   showResource=function(r){
     priorShow(r);
     if(r&&lib.classList.contains('active'))libSelect(2,true);
   };
   const resourceTools=el('div','android-context-actions');resourceTools.id='androidResourceTools';
   for(const [id,label,en] of [['atlas','PDF oku','Read PDF'],['booklet','Kitapçık','Booklet'],['notebook','Notlar','Notes']]){
     const b=action(label,en,go(id));b.dataset.contextGo=id;resourceTools.append(b);
   }
   lib.querySelector('.android-study-switch').after(resourceTools);
 }
 // Atlas: opening a source takes the reader directly to the rendered page.
 const atlas=$id('atlas'),atlasSource=atlas.querySelector('.atlas-source18'),atlasLayout=atlas.querySelector('.atlas-layout18');
 const atlasReader=atlas.querySelector('.atlas-reader18'),atlasNotes=atlas.querySelector('.atlas-sidebar18');
 const atlasSelect=studySections('atlas',[
   ['Kaynak','Source',[atlasSource]],
   ['Oku','Read',[atlasReader]],
   ['Notlar / ara','Notes / search',[atlasNotes]]
 ],[atlasLayout]);
 if(atlasSelect){
   const status=$id('atlasStatus18');status.classList.add('android-atlas-status');
   atlasSource.after(status);
   const title=el('h2','android-atlas-reader-title');title.textContent=$id('atlasTitle18').textContent;
   atlasReader.prepend(title);
   new MutationObserver(()=>{title.textContent=$id('atlasTitle18').textContent}).observe($id('atlasTitle18'),{childList:true,characterData:true,subtree:true});
   const previousOpenReader=openReader18;
   openReader18=function(resource,...args){
     if(canRead18(resource))atlasSelect(1,true);
     return previousOpenReader(resource,...args);
   };
   const notes=action('Sayfa notu / ara','Page notes / search',()=>atlasSelect(2,true));
   notes.classList.add('android-atlas-notes-action');
   atlasReader.querySelector('.atlas-footer18').prepend(notes);
   atlasNotes.addEventListener('click',e=>{
     if(e.target.closest('.atlas-chip18:not(:disabled),.atlas-result18:not(:disabled)'))atlasSelect(1,true);
   });
 }
 // Booklet: source -> configuration -> useful result -> reusable archive.
 const book=$id('booklet'),bookGrid=book.querySelector(':scope > .grid');
 const [bookSource,bookSettings]=bookGrid.children;
 const bookOps=$id('bookletCreate7')&&$id('bookletSave8').closest('.card');
 const bookArchive=$id('savedBooklets8').closest('.card'),bookResult=$id('bookletResult7');
 const bookletSelect=studySections('booklet',[
   ['Kaynak','Source',[bookSource]],
   ['Oluştur','Generate',[bookSettings]],
   ['Sonuç','Result',[bookOps,bookResult]],
   ['Arşiv','Archive',[bookArchive]]
 ],[bookGrid]);
 if(bookletSelect){
   const fileLabel=$id('bookletFile7').closest('label'),titleLabel=$id('bookletTitle7').closest('label');
   fileLabel.before(titleLabel);
   const pageGrid=$id('bookletPageFrom8').closest('.plan-form-grid'),pageHint=pageGrid.nextElementSibling;
   const pageTools=disclosure('androidBookletPages','PDF sayfa aralığı ve inceleme','PDF page range and review',[]);
   const pageContent=pageTools.querySelector('.android-workspace-content');
   pageGrid.before(pageTools);
   pageContent.append(pageGrid,pageHint,$id('bookletReRead8'),bookSource.querySelector('[data-go="documentStudio"]'),$id('inspectPages9'));
   fileLabel.after($id('bookletFileState7'));
   const draftRow=el('div','android-study-actions');draftRow.append($id('draftSave13'),$id('draftRestore13'));
   bookSource.append(draftRow,action('Ayarlar ve oluştur →','Settings and generate →',()=>bookletSelect(1,true),'btn primary'));
   const localAi=$id('bookletAI10'),localAiStatus=$id('bookletAIStatus10');
   // The remote endpoint is not connected in the local Android package.
   localAi.classList.add('android-unavailable-content');localAiStatus.classList.add('android-unavailable-content');
   const options=bookOps.querySelector('.booklet-options7');
   const extra=disclosure('androidBookletExtra','Diğer işlemler ve aktarma','More actions and export',[]);
   const extraContent=extra.querySelector('.android-workspace-content');
   const topIds=new Set(['bookletDirectPDF8','bookletSave8','bookletPractice9','bookletEdit9']);
   for(const b of [...options.children])if(!topIds.has(b.id))extraContent.append(b);
   bookOps.append(extra);
   const previousBookletRender=renderBooklet8;
   let lastRendered=booklet7;
   renderBooklet8=function(){
     const next=booklet7,changed=next&&next!==lastRendered;
     previousBookletRender();
     lastRendered=next;
     if(changed&&book.classList.contains('active'))bookletSelect(2,true);
   };
   const previousBookletOpen=openBooklet7;
   openBooklet7=function(text,title){
     if(String(text||'').trim())bookletSelect(0);
     return previousBookletOpen(text,title);
   };
   $id('labPreview9')?.addEventListener('click',()=>booklet7&&bookletSelect(2,true));
 }
 // A quiet study room starts with the real timer rather than configuration.
 const room=$id('immersiveLibrary'),stage=$id('immersiveStage10'),ritual=room.querySelector('.sanctuary-ritual21');
 const roomSettings=room.querySelector(':scope > .grid.fullgrid:not(.sanctuary-below21)');
 const [roomAtmosphere,roomDuration]=roomSettings.children;
 const reflections=room.querySelector('.sanctuary-below21'),desk=$id('libraryDesk11');
 const roomDesk=el('div','card cardpad stack');
 roomDesk.append(copy(el('h2'),'Çalışma masam','My study desk'),$id('libraryDeskOpen11'),$id('atlasDesk18'),roomSettings.querySelector('[data-go="libraryJournal"]'));
 desk.before(roomDesk);
 const roomSelect=studySections('immersiveLibrary',[
   ['Oturum','Session',[stage,ritual]],
   ['Ortam','Atmosphere',[roomAtmosphere]],
   ['Süre','Duration',[roomDuration]],
   ['Masa / not','Desk / notes',[roomDesk,desk,reflections]]
 ],[roomSettings]);
 if(roomSelect){
   ritual.before(stage);
   copy(room.querySelector('.pagehead h1'),'Odak kütüphanesi','Focus library');
   // Settings remain directly reachable, and an open desk remains reachable when returning.
   const previousDesk=openDesk11;
   openDesk11=function(){roomSelect(3);return previousDesk()};
   $id('libraryDeskOpen11').onclick=openDesk11;deskBtn11.onclick=openDesk11;
   stage.querySelector('.library-actions10').append(action('Ortamı ayarla','Adjust atmosphere',()=>{
     if(stage.classList.contains('full10'))closeLibrary10();
     roomSelect(1,true);
   }));
   roomSettings.append(action('Oturuma dön','Return to session',()=>roomSelect(0,true),'btn primary'));
 }
 // Voyager: goals, syllabus and calendar are independent, shorter screens.
 const voyager=$id('voyager'),voyHero=voyager.querySelector('.voyager-hero22'),voyGrid=voyager.querySelector('.voyager-grid22');
 const [voyGoals,voyBulk]=voyGrid.children;
 const voyTopics=voyager.querySelector('.voyager-topics22'),voyPlan=$id('voyagerPlanForm22').closest('.card');
 const voySelect=studySections('voyager',[
   ['Hedefler','Goals',[voyHero,voyGoals]],
   ['Konular','Topics',[voyBulk,voyTopics]],
   ['Takvim','Calendar',[voyPlan]]
 ],[voyGrid]);
 if(voySelect){
   // Put the goal form before progress metrics so a new user can act immediately.
   voyHero.before(voyGrid);
   voyGoals.append(action('Konuları düzenle','Manage topics',()=>voySelect(1,true),'btn android-voyager-next'));
   voyTopics.append(action('Takvime rota çıkar','Plan study route',()=>voySelect(2,true),'btn android-voyager-next'));
   const cap=voyGoals.querySelector('.cardhead .pill');if(cap)copy(cap,'En çok 30','Up to 30');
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
 // 1.8 — a single daily workspace; old dashboards are retained for migration,
 // but are no longer presented as a second catalog or competing analytics panels.
 for(const id of ['androidWorkspaceMore','androidClassicPlan','androidClassicStats','dailyDigest7','resumeCard13']){
   $id(id)?.classList.add('android-panel-hidden');
 }
 // The retired layout options no longer make promises about hidden/reordered cards.
 const layoutPrefs=$id('layoutPrefs7')?.closest('.card');
 layoutPrefs?.classList.add('android-panel-hidden');
 const duplicateSettings=$id('dashboardSettings').querySelector(':scope > .grid');
 duplicateSettings?.classList.add('android-panel-hidden');
 const dashboardIntro=$id('dashboardSettings').querySelector('.pagehead p');
 if(dashboardIntro)copy(dashboardIntro,'Kısayollarını, widget ve dokunsal geri bildirim tercihlerini düzenle.','Customize shortcuts, the widget and touch feedback.');
 // Onboarding is optional and non-modal. It never delays the timer or
 // requests permissions. Existing users are not shown empty-workspace advice.
 const welcomeKey='bilvion-android-intro-dismissed-v1';
 let introDismissed=false;
 try{introDismissed=localStorage.getItem(welcomeKey)==='1'}catch{}
 const intro=el('section','card android-first-steps');intro.id='androidFirstSteps';
 const introHead=el('div','android-first-head');
 const introText=el('div');introText.append(copy(el('h2'),'İlk çalışma adımın','Your first study step'),
   copy(el('p'),'Bir görev belirle veya ders kaynağını ekle. Sayaç hazır.','Choose a task or add a study resource. Your timer is ready.'));
 const skipIntro=action('Kapat','Dismiss',()=>{
   introDismissed=true;try{localStorage.setItem(welcomeKey,'1')}catch{}
   refreshIntro();
 },'android-first-dismiss');skipIntro.id='androidDismissIntro';introHead.append(introText,skipIntro);
 const introActions=el('div','android-first-actions');
 introActions.append(action('+ Görev oluştur','+ Create task',()=>{navigate('tasks');jump('fullTitle')()},'btn primary'),
   action('+ Kaynak ekle','+ Add resource',()=>{navigate('library');jump('libTitle')()}));
 intro.append(introHead,introActions);dash.append(intro);
 function refreshIntro(){
   intro.hidden=introDismissed||!!(data.tasks.length||data.cards.length||data.sessions.length||String(data.notes||'').trim()||learning3.blocks.length||libRecords.length);
 }
 const oldIntroRender=render;
 render=function(){oldIntroRender();refreshIntro()};
 const previousLoadLibrary=loadLibrary;
 loadLibrary=async function(){const result=await previousLoadLibrary();refreshIntro();return result};
 refreshIntro();
 // Privacy is listed in the normal menu, not a hidden technical screen.
 const profile=$id('profile'),profileGrid=profile.querySelector(':scope > .grid');
 profileGrid.querySelector('.metric-row')?.classList.add('android-panel-hidden');
 profileGrid.querySelector('[data-go="career"]')?.classList.add('android-panel-hidden');
 const profileNote=profileGrid.querySelector('.notice');
 if(profileNote)copy(profileNote,'Profil oluşturmak zorunlu değil. Bilgilerin bu cihazda saklanır.','A profile is optional. Your details are stored on this device.');
 const profileTitle=profile.querySelector('.pagehead h1');copy(profileTitle,'Ayarlar','Settings');
 copy(profile.querySelector('.pagehead p'),'Çalışma ortamını, bildirimlerini ve verilerini yönet.','Manage your study environment, notifications and data.');
 const languageLabel=$id('profileLanguage')?.previousElementSibling;
 if(languageLabel)copy(languageLabel,'Uygulama dili','App language');
 $id('personalName').placeholder=t('Adın (isteğe bağlı)','Your name (optional)');
 const privacy=el('section','card android-privacy');privacy.id='androidPrivacy';
 privacy.append(copy(el('h2'),'Verilerin senin kontrolünde','Your data is in your control'));
 const facts=[
   ['Yerel çalışma alanı','Local workspace','Görevler, notlar, kaynaklar, kartlar ve odak kayıtları cihazda saklanır. Hesap, çevrimiçi eşitleme ve reklam hizmeti bu sürümde bulunmaz.','Tasks, notes, resources, cards and focus records are stored on your device. This build has no account, online sync or advertising service.'],
   ['İzinler ve ses','Permissions and voice','Seans bildirimleri ve mikrofon yalnızca ilgili özellikler için kullanılır. Ses tanıma seçilirse cihazın konuşma hizmeti kendi internet bağlantısını kullanabilir.','Notifications and microphone access support the related features. If you use speech recognition, your device’s speech service may use its own internet connection.'],
   ['Yedekleme ve silme','Backup and deletion','Yedek dosyanı istediğin yerde saklayabilirsin. Uygulamayı kaldırmak veya Android Ayarlar > Uygulamalar > BILVION Focus > Depolama > Verileri temizle işlemi yerel kayıtlarını siler. Önce yedek al. Dışa aktardığın dosyaları ayrıca silmen gerekir.','Keep backup files where you choose. Uninstalling or clearing storage in Android Settings > Apps > BILVION Focus > Storage deletes local records. Back up first. Delete exported files separately.']
 ];
 for(const [tr,en,descTr,descEn] of facts){
   const row=el('div','android-privacy-row');row.append(copy(el('h3'),tr,en),copy(el('p'),descTr,descEn));privacy.append(row);
 }
 const privacyActions=el('div','android-first-actions');
 privacyActions.append(action('Yedekle / geri yükle','Backup / restore',go('backup'),'btn primary'),
   action('Bildirim ayarları','Notification settings',()=>showSettings()));
 privacy.append(privacyActions);profileGrid.after(privacy);
 // Settings is the sole entry point for preferences; profile and data
 // explanations are expanded on demand rather than a mandatory long form.
 const settingsRows=el('div','android-settings-list');settingsRows.id='androidSettingsList';
 const settingsEntries=[
  ['dashboardSettings','◐','Görünüm ve kısayollar','Appearance & shortcuts','Tema, hızlı erişim ve widget','Theme, quick access and widget',go('dashboardSettings')],
  ['alerts','◷','Sayaç ve bildirimler','Timer & notifications','Seans, mola ve cihaz izinleri','Sessions, breaks and permissions',()=>showSettings()],
  ['backup','⇄','Yedekleme ve aktarım','Backup & transfer','Yerel kayıtları sakla veya geri al','Keep or restore local records',go('backup')]
 ];
 for(const row of settingsEntries)settingsRows.append(destinationRow(...row));
 const profileDetails=disclosure('androidProfileDetails','Profil ve dil','Profile & language',[profileGrid]);
 const privacyDetails=disclosure('androidPrivacyDetails','Gizlilik ve veri kontrolü','Privacy & data control',[privacy]);
 profile.append(settingsRows,profileDetails,privacyDetails);
 const prefsRoot=$id('dashboardSettings'),prefsHead=prefsRoot.querySelector('.pagehead');
 copy(prefsHead.querySelector('h1'),'Görünüm ve kısayollar','Appearance & shortcuts');
 if(themeControl){
  const themeCard=el('section','card android-theme-card');
  themeCard.append(copy(el('h2'),'Görünüm','Appearance'),themeControl);
  prefsHead.after(themeCard);
  function refreshThemeLabel(){copy(themeControl,document.body.classList.contains('light')?'Koyu temaya geç':'Açık temaya geç',document.body.classList.contains('light')?'Switch to dark theme':'Switch to light theme');}
  themeControl.addEventListener('click',refreshThemeLabel);
  new MutationObserver(refreshThemeLabel).observe(document.body,{attributes:true,attributeFilter:['class']});refreshThemeLabel();
 }
 const planTools=el('div','android-context-actions');planTools.id='androidPlanTools';
 planTools.append(action('Görevler','Tasks',go('tasks')),action('Hedef ve müfredat','Goals & syllabus',go('voyager')));
 $id('planner').querySelector('.android-page-actions').after(planTools);
 const noteTools=el('div','android-context-actions');noteTools.id='androidNoteTools';
 noteTools.append(action('Hızlı not defteri','Quick notepad',go('notes')),action('Zihin haritası','Mind map',go('mindmap')));
 $id('notebook').querySelector('.pagehead').after(noteTools);
 // Extra reader tools remain contextual, not an alternative PDF catalog.
 const pdfTools=el('div','android-context-actions');pdfTools.id='androidPdfTools';
 pdfTools.append(action('PDF çalışma araçları','PDF study tools',go('documentStudio')));
 atlasSource.append(pdfTools);
 const analysisTools=el('div','android-context-actions');analysisTools.id='androidAnalysisTools';
 analysisTools.append(action('Ayrıntılı odak geçmişi','Detailed focus history',go('stats')));
 $id('androidInsights').append(analysisTools);
 const reportTools=el('div','android-context-actions');
 reportTools.append(action('Rapor oluştur','Create report',go('reports')));
 $id('stats').querySelector('.pagehead').after(reportTools);
  // Label controls whose symbols alone are not spoken meaningfully by TalkBack.
 for(const [id,tr,en] of [['reset','Sayacı sıfırla','Reset timer'],['skip','Sonraki sayaç aşaması','Next timer phase'],['timerSettings','Sayaç ayarları','Timer settings'],['menuBtn','Menüyü aç','Open menu'],['dockMore27','AI çalışma asistanı','AI study assistant']]){
   $id(id)?.setAttribute('aria-label',t(tr,en));
 }
 // Keep the primary review screen factual rather than presenting artificial AI claims.
 const reviewHead=$id('synapse').querySelector('.pagehead');
 copy(reviewHead.querySelector('h1'),'Tekrar merkezi','Review center');
 copy(reviewHead.querySelector('p'),'Yanlışlarını, kartlarını ve çalışma kayıtlarını yeniden hatırla.','Recall mistakes, flashcards and study records.');
 // The Review destination is one of the five main tabs. An empty collection
 // should offer the first meaningful action instead of disabled charts and filters.
 const reviewRoot=$id('synapse'),reviewPanels=[reviewRoot.querySelector('.synapse-hero27'),$id('synapseQueueCard27'),reviewRoot.querySelector('.synapse-grid27')];
 const reviewEmpty=el('section','card android-review-empty');reviewEmpty.id='androidReviewEmpty';
 const reviewMark=el('span','android-review-empty-mark');reviewMark.textContent='↻';reviewMark.setAttribute('aria-hidden','true');
 reviewEmpty.append(reviewMark,copy(el('h2'),'İlk tekrarını oluştur','Create your first review'),
   copy(el('p'),'Bir kart ekle veya soru bankanda çalış. Tekrar zamanı gelen soruların burada birikecek.','Add a flashcard or study your question bank. Questions due for review will appear here.'));
 const reviewActions=el('div','android-first-actions');
 reviewActions.append(action('+ Kart oluştur','+ Create card',()=>{navigate('cards');jump('cardQuestion')()},'btn primary'),
   action('Soru bankası','Question bank',()=>{navigate('simulator');jump('bankQuestion')()}));
 reviewEmpty.append(reviewActions);reviewHead.after(reviewEmpty);
 const reviewTools=el('div','android-context-actions');reviewTools.id='androidReviewTools';
 for(const [id,tr,en] of [['cards','Kartlar','Flashcards'],['mistakes','Yanlışlar','Mistakes'],['simulator','Denemeler','Practice exams']]){const b=action(tr,en,go(id));b.dataset.contextGo=id;reviewTools.append(b);}
 reviewEmpty.after(reviewTools);
 function refreshReviewEmpty(){
   const empty=!synapseRows27.length&&!v27.active&&!v27.events.length;
   reviewEmpty.hidden=!empty;reviewTools.hidden=empty;
   for(const node of reviewPanels)node?.classList.toggle('android-panel-hidden',empty);
 }
 const previousReviewRender=renderSynapse27;
 renderSynapse27=function(){previousReviewRender();refreshReviewEmpty()};
 refreshReviewEmpty();
 const previousProfileRender=renderProfile5;
 renderProfile5=function(){previousProfileRender();if(!v5.profile.name)$id('profileDisplayName').textContent=t('Kişisel çalışma alanı','Personal workspace')};
 if(!v5.profile.name)$id('profileDisplayName').textContent=t('Kişisel çalışma alanı','Personal workspace');
 
  // Use meaningful titles for a native app without removing functional help text.
 const installNav=sidebar.querySelector('[data-view="install"]');
 if(installNav){const label=installNav.querySelector('span');if(label)copy(label,'Cihaz ve uygulama','Device and app');}
})();
