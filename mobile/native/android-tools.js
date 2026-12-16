'use strict';
(() => {
  const core=globalThis.BilvionToolsCore;
  const native=globalThis.Capacitor?.getPlatform?.()==='android';
  const plugin=native?globalThis.Capacitor?.Plugins?.FocusTools:null;
  const label=(tr,en)=>L5(tr,en);
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  const button=(id,action)=>{const b=make('button','btn');b.type='button';b.id=id;b.addEventListener('click',action);return b};
  const prefsKey='bilvion-android-tools-v1';
  let prefs={widget:false,haptic:false};
  try {const saved=JSON.parse(localStorage.getItem(prefsKey)||'null');prefs={widget:saved?.widget===true,haptic:saved?.haptic===true};}catch{}
  function setPref(key,value){
    const next={...prefs,[key]:value};
    try{localStorage.setItem(prefsKey,JSON.stringify(next));prefs=next;return true;}
    catch{toast(label('Tercih kaydedilemedi.','Preference could not be saved.'));return false;}
  }
  const settings=document.getElementById('dashboardSettings');
  const card=make('section','card android-native-tools');card.id='androidNativeTools';
  const title=make('h2'), widgetRow=make('div','android-native-row'),widgetInfo=make('div'),widgetTitle=make('strong'),widgetStatus=make('p','android-dash-muted');
  widgetStatus.id='androidWidgetStatus';widgetStatus.setAttribute('aria-live','polite');
  const widgetToggle=button('androidWidgetToggle',()=>{if(setPref('widget',!prefs.widget)){widgetError=false;pinMessage='';refresh();publish();}});
  widgetToggle.setAttribute('aria-describedby',widgetStatus.id);
  const pin=button('androidWidgetPin',async()=>{
    pin.disabled=true;
    try{
      const answer=await plugin.requestWidgetPin();
      pinMessage=answer.requested?'requested':answer.supported?'notRequested':'unsupported';
    }catch{pinMessage='failed';}
    refresh();
  });
  widgetInfo.append(widgetTitle,widgetStatus);widgetRow.append(widgetInfo,widgetToggle);
  const feedbackRow=make('div','android-native-row'),feedbackInfo=make('div'),feedbackTitle=make('strong'),feedbackHint=make('p','android-dash-muted');
  feedbackInfo.append(feedbackTitle,feedbackHint);
  const hapticToggle=button('androidHapticToggle',()=>{if(setPref('haptic',!prefs.haptic)){refresh();if(prefs.haptic)feedback();}});
  feedbackRow.append(feedbackInfo,hapticToggle);card.append(title,widgetRow,pin,feedbackRow);
  const shortcuts=document.getElementById('androidShortcutSettings');if(shortcuts)shortcuts.after(card);else settings.append(card);
  let widgetError=false,pinMessage='',lastFeedback=0;
  function refresh(){
    title.textContent=label('Android araçları','Android tools');
    widgetTitle.textContent=label('Ana ekran widget’ı','Home screen widget');
    const descriptions={
      requested:label('Ana ekrandaki sistem onayını tamamla.','Complete the system confirmation on your home screen.'),
      notRequested:label('Ana ekrana uzun basıp Widget’lar menüsünden ekle.','Long-press the home screen and add it from Widgets.'),
      unsupported:label('Başlatıcından Widget’lar menüsünü açarak ekle.','Add from your launcher’s Widgets menu.'),
      failed:label('Widget isteği başarısız; başlatıcının Widget’lar menüsünü kullan.','Widget request failed; use the launcher’s Widgets menu.')
    };
    widgetStatus.textContent=!plugin?label('Yerel widget hizmeti bu ortamda kullanılamıyor.','Native widget service is unavailable here.'):
      widgetError?label('Widget güncellenemedi; uygulamayı yeniden açıp dene.','Widget update failed; reopen BILVION to retry.'):
      prefs.widget?(descriptions[pinMessage]||label('Yalnızca bugünkü süre, hedef ve seans sayısı paylaşılır.','Only today’s duration, goal and session count are shared.')):
        label('Kapalı · Ana ekrana çalışma istatistiklerini gösterme.','Off · Do not show study totals on the home screen.');
    widgetToggle.textContent=prefs.widget?label('Kapat','Turn off'):label('Aç','Enable');
    widgetToggle.disabled=!plugin;widgetToggle.setAttribute('aria-pressed',String(prefs.widget));
    pin.textContent=label('Ana ekrana ekle','Add to home screen');pin.hidden=!prefs.widget;pin.disabled=!plugin||!prefs.widget;
    feedbackTitle.textContent=label('Dokunsal geri bildirim','Touch feedback');
    feedbackHint.textContent=label('Odak ve menü düğmelerinde; Android titreşim ayarına uyar.','For focus and navigation buttons; respects Android touch settings.');
    hapticToggle.textContent=prefs.haptic?label('Kapat','Turn off'):label('Aç','Enable');
    hapticToggle.disabled=!plugin;hapticToggle.setAttribute('aria-pressed',String(prefs.haptic));
  }
  function feedback(){
    const now=Date.now();if(!plugin||!prefs.haptic||document.hidden||now-lastFeedback<80)return;
    lastFeedback=now;try{Promise.resolve(plugin.touchFeedback()).catch(()=>{});}catch{}
  }
  document.addEventListener('click',event=>{
    if(event.isTrusted&&!event.target.closest('button:disabled')&&event.target.closest('#start,#reset,#skip,[data-mode],.android-action,[data-dock27],#dockMore27,#atlasReaderMode,#atlasZoomMinus,#atlasZoomFit,#atlasZoomPlus'))feedback();
  },true);
  const channel=plugin?core.publisher(snapshot=>plugin.syncWidget(snapshot),ok=>{widgetError=!ok;refresh();}):null;
  function publish(){if(channel)channel.publish(core.widgetSnapshot(prefs.widget,data.sessions,data.settings.goal));}
  // Reuse the actual Atlas viewer (no duplicate PDF parser or fake renderer).
  const atlas=document.getElementById('atlas'),toolbar=atlas.querySelector('.atlas-toolbar18'),zoom=document.getElementById('atlasZoom18'),paper=document.getElementById('atlasPaper18');
  const row=make('div','android-reader-toolbar');
  let reading=false,scrollBefore=0;
  const readerMode=button('atlasReaderMode',()=>setReading(!reading));
  const zoomGroup=make('div','android-reader-zoom');
  const minus=button('atlasZoomMinus',()=>adjustZoom(-1)),fit=button('atlasZoomFit',()=>adjustZoom(0)),plus=button('atlasZoomPlus',()=>adjustZoom(1));
  const zoomValue=make('span','android-reader-zoom-value');zoomValue.id='atlasZoomValue';zoomValue.setAttribute('aria-live','polite');
  zoomGroup.append(minus,fit,plus,zoomValue);row.append(readerMode,zoomGroup);toolbar.before(row);
  function steps(){return [...zoom.options].map(o=>o.value)}
  function adjustZoom(delta){
    if(zoom.disabled)return;
    const next=core.zoomStep(steps(),zoom.value,delta);
    if(next===null)return;
    zoom.value=String(next);zoom.dispatchEvent(new Event('change',{bubbles:true}));refreshReader();
  }
  function setReading(on){
    if(on&&readerMode.disabled)return false;
    if(on===reading)return false;
    if(on)scrollBefore=window.scrollY;
    reading=on;document.body.classList.toggle('android-reader-mode',on);
    refreshReader();
    if(on)window.scrollTo({top:0,behavior:'instant'});
    else window.scrollTo({top:scrollBefore,behavior:'instant'});
    readerMode.focus();return true;
  }
  function refreshReader(){
    const active=atlas.classList.contains('active');
    if(!active&&reading){reading=false;document.body.classList.remove('android-reader-mode');}
    readerMode.disabled=!reading&&document.getElementById('atlasFocus18').disabled;
    readerMode.textContent=reading?label('Okuma modundan çık','Exit reading mode'):label('Odaklı oku','Focused reading');
    readerMode.setAttribute('aria-pressed',String(reading));
    minus.textContent='−';minus.setAttribute('aria-label',label('Uzaklaştır','Zoom out'));
    fit.textContent=label('Sığdır','Fit');plus.textContent='+';plus.setAttribute('aria-label',label('Yakınlaştır','Zoom in'));
    minus.disabled=zoom.disabled||Number(zoom.value)<=Math.min(...steps().map(Number));
    plus.disabled=zoom.disabled||Number(zoom.value)>=Math.max(...steps().map(Number));
    fit.disabled=zoom.disabled;
    zoomValue.textContent=zoom.disabled?'—':zoom.value+'%';
    zoomGroup.hidden=zoom.disabled;
  }
  zoom.addEventListener('change',refreshReader);
  const observer=new MutationObserver(refreshReader);
  observer.observe(atlas,{attributes:true,attributeFilter:['class']});
  observer.observe(zoom,{attributes:true,attributeFilter:['disabled']});
  observer.observe(document.getElementById('atlasFocus18'),{attributes:true,attributeFilter:['disabled']});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&reading)setReading(false);});
  globalThis.BilvionNativeRuntime=Object.freeze({exitReading:()=>reading?setReading(false):false,publish});
  const previousRender=render;
  render=function(){previousRender();publish();if(settings.classList.contains('active'))refresh();if(atlas.classList.contains('active'))refreshReader();};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)publish();});
  let dayKey=BilvionDashboardCore.dateKey(new Date());
  setInterval(()=>{if(!document.hidden){const current=BilvionDashboardCore.dateKey(new Date());if(current!==dayKey){dayKey=current;publish();}}},60000);
  refresh();refreshReader();publish();
})();
