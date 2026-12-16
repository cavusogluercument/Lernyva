'use strict';
(() => {
  const native = globalThis.Capacitor?.getPlatform?.() === 'android';
  const plugin = native ? globalThis.Capacitor?.Plugins?.LocalNotifications : null;
  const app = native ? globalThis.Capacitor?.Plugins?.App : null;
  let ready = false, active = true, catchingUp = false, saved = true, busy = false;
  const preference = 'bilvion-android-focus-v1';
  let enabled = false;
  try { enabled = localStorage.getItem(preference) === 'on'; } catch { /* default off */ }
  const label = (tr,en) => L5(tr,en);
  const panel = document.createElement('div');
  panel.className = 'android-focus-alert';
  const details = document.createElement('div');
  const name = document.createElement('strong');
  const status = document.createElement('small');
  status.id = 'androidFocusStatus';
  status.setAttribute('aria-live','polite');
  details.append(name,status);
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.id = 'androidFocusToggle';
  toggle.setAttribute('aria-describedby',status.id);
  const precision = document.createElement('button');
  precision.type = 'button'; precision.id = 'androidFocusExact';
  precision.className = 'android-focus-exact'; precision.hidden = true;
  panel.append(details,toggle,precision);
  // Use the existing timer settings dialog rather than displacing the main timer.
  const form = document.getElementById('settings');
  form.querySelector('.dialog')?.append(panel);
  if (!panel.isConnected) form.firstElementChild.append(panel);
  let current = {state:plugin?(enabled?'permission':'disabled'):'unavailable',exact:false,scheduled:false};
  function renderStatus(next = current) {
    current = next;
    name.textContent = label('Seans bildirimleri','Session notifications');
    const messages = {
      unavailable:label('Android bildirim hizmeti kullanılamıyor.','Android notification service unavailable.'),
      disabled:label('Kapalı · Ekran kilitliyken bitiş uyarısı almayı aç.','Off · Enable alerts when the screen is locked.'),
      permission:label('Bildirim izni gerekli. Android ayarlarını da kontrol et.','Notification permission required. Check Android settings.'),
      ready:next.exact?label(next.scheduled?'Tam zamanlı alarm planlandı.':'Tam zamanlı alarm izni açık.','Exact alarms enabled.'):
        label(next.scheduled?'Yaklaşık alarm planlandı; gecikebilir.':'Açık · Tam zamanlı izin yok; uyarı gecikebilir.','Enabled · Alerts may be delayed without exact alarm access.'),
      storage:label('Sayaç kaydedilemedi; alarm kurulmadı.','Timer could not be saved; alarm not scheduled.'),
      error:label('Alarm kurulamadı. Ayarları kontrol edip yeniden dene.','Alarm failed. Check settings and retry.')
    };
    status.textContent=messages[next.state];
    toggle.textContent=busy?label('Bekle…','Wait…'):enabled?label('Kapat','Turn off'):label('Aç','Enable');
    toggle.disabled=busy||!plugin;
    toggle.setAttribute('aria-pressed',String(enabled));
    precision.hidden=!(enabled&&next.state==='ready'&&!next.exact);
    precision.disabled=busy;
    precision.textContent=label('Tam zamanlı alarm izni','Exact alarm access');
  }
  const coordinator = BilvionFocusCore.create({plugin,snapshot:()=>({running,mode,end,saved}),enabled:()=>enabled,onStatus:renderStatus});
  const persistPreference = value => {
    try { localStorage.setItem(preference,value?'on':'off'); enabled=value; return true; }
    catch { toast(label('Tercih kaydedilemedi.','Preference could not be saved.')); return false; }
  };
  toggle.onclick = async () => {
    if (busy) return;
    busy=true; renderStatus();
    try {
      if (enabled) persistPreference(false);
      else {
        let result=await plugin.checkPermissions();
        if (result.display!=='granted') result=await plugin.requestPermissions();
        if (result.display==='granted') persistPreference(true);
        else { renderStatus({state:'permission',exact:false}); return; }
      }
      await coordinator.sync(true);
    } catch { renderStatus({state:'error',exact:false}); }
    finally { busy=false; renderStatus(); }
  };
  precision.onclick=async()=>{
    if (busy) return;
    busy=true; renderStatus();
    try { await plugin.changeExactNotificationSetting(); await coordinator.sync(true); }
    catch { renderStatus({state:'error',exact:false}); }
    finally { busy=false; renderStatus(); }
  };
  function resume() {
    if (!ready || !active || document.hidden) return;
    // Only the elapsed phase is credited on resume. Never invent additional sessions
    // or auto-start a break while the user was away.
    catchingUp=running&&end<=Date.now();
    try { tick(); persistTimer(); }
    finally { catchingUp=false; }
    coordinator.sync(true);
  }
  globalThis.BilvionFocusRuntime=Object.freeze({
    sync(ok) { saved=ok; if (ready) coordinator.sync(); },
    canTick:()=>ready&&active&&!document.hidden,
    suppressAuto:()=>catchingUp,
    onVisibilityChange() { if(document.hidden) persistTimer(); else resume(); },
    onAppStateChange(state) { active=!!state.isActive; if(active) resume(); else persistTimer(); }
  });
  // A native notification tap brings the user to the existing timer; its deadline
  // is reconciled by the timer, not by the notification payload.
  if (plugin?.addListener) Promise.resolve(plugin.addListener('localNotificationActionPerformed',event=>{
    if(event.notification?.id!==BilvionFocusCore.id) return;
    navigate('home'); resume();
  })).catch(()=>{});
  if (app?.getState) Promise.resolve(app.getState()).then(state=>{
    active=state.isActive; ready=true; resume();
  }).catch(()=>{ready=true;resume();});
  else { ready=true; resume(); }
  renderStatus();
  document.getElementById('timerSettings').addEventListener('click',()=>{renderStatus();coordinator.sync(true);});
})();
