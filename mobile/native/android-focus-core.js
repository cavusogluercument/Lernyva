'use strict';
// A single owned alarm. The UI supplies the latest durable timer state; native operations
// are serialised so a slow schedule cannot outlive a subsequent pause/reset.
globalThis.BilvionFocusCore = Object.freeze({
  id: 7610001,
  channel: 'bilvion-focus-timer',
  create({ plugin, snapshot, enabled, onStatus, now = Date.now }) {
    const id = 7610001, channel = 'bilvion-focus-timer';
    let queue = Promise.resolve(), applied = null, channelReady = false;
    const publish = (state, exact = false, scheduled = false) => onStatus({state, exact, scheduled});
    async function reconcile(refresh) {
      if (!plugin) return publish('unavailable');
      let wanted = enabled();
      let display = wanted ? (await plugin.checkPermissions()).display : 'denied';
      const exact = display === 'granted' && (await plugin.checkExactNotificationSetting()).exact_alarm === 'granted';
      wanted = enabled();
      const timer = snapshot();
      const valid = wanted && display === 'granted' && timer.saved && timer.running &&
        ['focus','short','long'].includes(timer.mode) && Number.isFinite(timer.end) && timer.end > now();
      const key = valid ? [timer.end,timer.mode,exact].join(':') : '';
      if (refresh || applied !== key) {
        if (valid && !channelReady) {
          await plugin.createChannel({id:channel,name:'Odak seansları',description:'Odak ve mola bitişleri',importance:4,visibility:0,vibration:true});
          channelReady = true;
        }
        // Cancel only our own identifier, never other features' notifications.
        applied = null;
        await plugin.cancel({notifications:[{id}]});
        if (valid && timer.end > now()) {
          const focus = timer.mode === 'focus';
          const result = await plugin.schedule({notifications:[{
            id, channelId:channel, title:'BILVION Focus',
            body:focus?'Odak seansın tamamlandı. Mola zamanı.':'Molan tamamlandı. Yeni bir odak seansına hazır mısın?',
            smallIcon:'ic_stat_focus',iconColor:'#72B9FF',
            isExactNotification:exact,isExactMandatory:false,
            schedule:{at:new Date(timer.end),allowWhileIdle:true},
            extra:{kind:'bilvion-focus',deadline:timer.end,mode:timer.mode}
          }]});
          if (!result.notifications?.some(n=>n.id===id)) throw Error('Alarm not scheduled');
          applied = key;
        } else applied = '';
      }
      publish(!wanted?'disabled':display!=='granted'?'permission':!timer.saved?'storage':'ready',exact,!!applied);
    }
    function sync(refresh = false) {
      queue = queue.then(()=>reconcile(refresh)).catch(()=>{
        applied = null;
        publish('error');
      });
      return queue;
    }
    return Object.freeze({ sync });
  }
});
