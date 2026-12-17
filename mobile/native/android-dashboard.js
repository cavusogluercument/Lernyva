'use strict';
(() => {
  const core=globalThis.BilvionDashboardCore;
  const root=document.querySelector('#home .dashboard'), actions=root?.querySelector('.android-actions');
  const settings=document.getElementById('dashboardSettings');
  if(!core||!root||!actions||!settings)return;
  const key='bilvion-android-dashboard-v1';
  let preference=core.prefs();
  try { preference=core.prefs(JSON.parse(localStorage.getItem(key)||'null')); } catch {}
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
  const local=(tr,en)=>L5(tr,en);
  const button=(cls,fn)=>{const b=make('button',cls);b.type='button';b.onclick=fn;return b};
  const duration=(m)=> {
    const n=Math.round(m);
    return n<60 ? n+local(' dk',' min') : Math.floor(n/60)+local(' sa',' h')+(n%60?' '+n%60+local(' dk',' min'):'');
  };
  function store(next) {
    preference=core.prefs(next);
    try {localStorage.setItem(key,JSON.stringify(preference));}
    catch {toast(local('Kısayollar kaydedilemedi; bu oturumda geçerli.','Preferences could not be saved; applied for this session.'));}
    refreshShortcuts();refreshPreferences();refreshInsights();
  }
  const actionTitle=actions.querySelector('h2'), grid=actions.querySelector('.android-action-grid');
  const actionHeader=make('div','android-dash-head');
  const customize=button('android-dash-link',()=>navigate('dashboardSettings'));
  customize.id='androidCustomizeShortcuts';
  actionTitle.before(actionHeader);actionHeader.append(actionTitle,customize);
  const prefCard=make('section','card android-shortcut-settings');
  prefCard.id='androidShortcutSettings';
  const prefHead=make('div','android-dash-head'), prefTitle=make('h2'), reset=button('android-dash-link',()=>store({...preference,shortcuts:core.prefs().shortcuts}));
  reset.id='androidResetShortcuts';prefHead.append(prefTitle,reset);
  const prefNote=make('p','android-dash-muted'), selects=make('div','android-shortcut-selects');
  const back=button('btn',()=>navigate('home'));back.id='androidShortcutDone';
  prefCard.append(prefHead,prefNote,selects,back);
  const settingsHead=settings.querySelector('.pagehead');
  if(settingsHead)settingsHead.after(prefCard);else settings.prepend(prefCard);
  function refreshShortcuts(){
    actionTitle.textContent=local('Hızlı erişim','Quick access');
    customize.textContent=local('Düzenle','Edit');customize.setAttribute('aria-label',local('Hızlı erişimi düzenle','Edit quick access'));
    grid.replaceChildren(...preference.shortcuts.map(id=>{
      const [view,symbol,tr,en,variant]=core.shortcuts.find(s=>s[0]===id);
      const b=button('android-action android-action-'+variant,()=>navigate(view));b.dataset.go=view;
      const icon=make('span','android-action-icon');icon.setAttribute('aria-hidden','true');const glyph=make('span');glyph.dataset.uiIcon=({tasks:'check',atlas:'pdf',simulator:'exam',notebook:'notes',vivaVoice:'mic',planner:'calendar',library:'library',synapse:'review',cards:'notes',stats:'review',booklet:'pdf'})[id]||'notes';icon.append(glyph);
      b.append(icon,make('span','android-action-label',local(tr,en)));return b;
    }));
  }
  function refreshPreferences(){
    prefTitle.textContent=local('Hızlı erişimi kişiselleştir','Customize quick access');
    reset.textContent=local('Sıfırla','Reset');prefNote.textContent=local('Dört kısayolunu seç. Aynı aracı seçersen yerleri değişir.','Pick four shortcuts. Selecting an existing tool swaps its position.');
    back.textContent=local('Ana ekrana dön','Return to home');
    selects.replaceChildren(...preference.shortcuts.map((id,i)=>{
      const label=make('label','android-shortcut-select');
      const select=make('select');select.id='androidShortcut'+i;
      label.htmlFor=select.id;label.append(make('span','',local('Kısayol ','Shortcut ')+(i+1)),select);
      for(const [value,,tr,en] of core.shortcuts){const option=make('option','',local(tr,en));option.value=value;select.append(option);}
      select.value=id;
      select.onchange=()=>{const chosen=select.value;store(core.selectShortcut(preference,i,chosen));document.getElementById('androidShortcut'+i)?.focus();};
      return label;
    }));
  }
  // Real, local study records only; no seeded/demo chart data.
  const insight=make('section','android-dash-insights card');insight.id='androidInsights';
  const head=make('div','android-dash-head'), title=make('h2'), range=make('div','android-dash-range');
  range.setAttribute('role','group');
  const options=[7,30].map(n=>{const b=button('',()=>store({...preference,period:n}));b.id='androidRange'+n;range.append(b);return b;});
  head.append(title,range);
  const top=make('div','android-insight-total'), totalValue=make('strong'), totalLabel=make('span'), trend=make('small','android-dash-muted');
  totalValue.id='androidInsightTotal';trend.id='androidInsightTrend';top.append(totalLabel,totalValue,trend);
  const chart=make('div','android-insight-chart');chart.id='androidInsightChart';chart.setAttribute('aria-hidden','true');
  const chartAxis=make('div','android-chart-axis');chartAxis.setAttribute('aria-hidden','true');
  const empty=make('p','android-insight-empty');empty.id='androidInsightEmpty';
  const metrics=make('div','android-insight-metrics');
  const metric=()=>{const item=make('div','android-insight-metric'),value=make('strong'),label=make('small');item.append(value,label);metrics.append(item);return {value,label}};
  const sessions=metric(),activeDays=metric(),streak=metric();
  sessions.value.id='androidInsightSessions';activeDays.value.id='androidInsightDays';streak.value.id='androidInsightStreak';
  const goal=make('div','android-insight-goal'), goalHead=make('div','android-dash-head'),goalLabel=make('strong'),goalValue=make('span');
  goalValue.id='androidInsightGoal';goalHead.append(goalLabel,goalValue);
  const progress=make('progress');progress.max=100;progress.id='androidGoalProgress';goal.append(goalHead,progress);
  const topTask=make('div','android-insight-task');topTask.id='androidInsightTopTask';
  const details=make('details','android-insight-details'),summary=make('summary'), rows=make('div','android-day-rows');
  details.append(summary,rows);
  insight.append(head,top,chart,chartAxis,empty,metrics,goal,topTask,details);
  const plan=make('section','android-dash-plan card');plan.id='androidTodayPlan';
  const planHead=make('div','android-dash-head'),planTitle=make('h2'),planButton=button('android-dash-link',()=>{selectPlanDay(day());navigate('planner');});
  planButton.id='androidOpenTodayPlan';planHead.append(planTitle,planButton);
  const planStats=make('p','android-dash-muted');planStats.id='androidPlanProgress';
  const nextBlock=make('div','android-plan-next');nextBlock.id='androidNextBlock';
  const nextAction=button('btn primary android-next-action',()=>actOnNext());nextAction.id='androidNextAction';
  const dailyCounts=make('div','android-today-counts');dailyCounts.id='androidTodayCounts';
  plan.append(planHead,planStats,nextBlock,nextAction,dailyCounts);
  function recommendation(){return core.nextAction({tasks:data.tasks,blocks:learning3.blocks,cards:data.cards,active:running||phaseStarted>0,selected,focusMinutes:data.settings.focus});}
  function actOnNext(){
    const current=recommendation();
    if(current.kind==='resume'){navigate('home');document.getElementById('start').scrollIntoView({block:'center',behavior:'smooth'});return;}
    if(current.kind==='review'){navigate('synapse');return;}
    if(current.kind==='empty'){navigate('tasks');document.getElementById('fullTitle').focus();return;}
    // Guard against changing an in-flight/paused timer; explicit button starts only a fresh focus.
    if(running||phaseStarted>0)return;
    let task;
    if(current.kind==='block'){
      const block=learning3.blocks.find(b=>b.id===current.id&&!b.done&&b.date===day());
      if(!block){refreshInsights();return;}
      task=data.tasks.find(t=>!t.done&&t.title===block.title&&t.category===(block.subject||''));
      if(!task)task=addTask(block.title,block.subject||'','Normal');
    }else task=data.tasks.find(t=>t.id===current.id&&!t.done);
    if(!task){refreshInsights();return;}
    setMode('focus');selected=task.id;render();persistTimer();navigate('home');startTimer();refreshInsights();
    document.getElementById('start').scrollIntoView({block:'center',behavior:'smooth'});
  }
  root.append(insight,plan);
  function refreshInsights(){
    const now=new Date(),n=preference.period,s=core.summarize(data.sessions,data.settings.goal,n,now),p=core.todayPlan(learning3.blocks,now);
    title.textContent=local('Odak analizi','Focus analysis');range.setAttribute('aria-label',local('Tarih aralığı','Date range'));
    options.forEach((b,i)=>{const days=[7,30][i];b.textContent=days+local(' gün',' days');b.setAttribute('aria-pressed',String(n===days));});
    totalLabel.textContent=local('Tamamlanan odak süresi','Completed focus time');totalValue.textContent=duration(s.total);
    const difference=Math.round(s.total-s.previous);
    trend.textContent=s.priorCount?local('Önceki '+n+' güne göre ','vs previous '+n+' days: ')+(difference>0?'+':difference<0?'−':'')+duration(Math.abs(difference)):
      local('Önceki dönemde kayıt yok','No records in previous period');
    const max=Math.max(1,...s.days.map(d=>d.minutes)), fmt=new Intl.DateTimeFormat(document.documentElement.lang==='en'?'en-US':'tr-TR',{day:'numeric',month:'short'});
    chart.style.setProperty('--android-chart-count',n);
    chart.replaceChildren(...s.days.map((d,i)=>{
      const column=make('div','android-chart-column'+(i===n-1?' today':''));
      const bar=make('span','android-chart-bar');bar.style.height=(d.minutes?Math.max(5,d.minutes/max*100):0)+'%';
      const amount=make('small','android-chart-amount',n===7&&d.minutes?Math.round(d.minutes):'');
      column.title=fmt.format(core.dateFromKey(d.date))+' · '+duration(d.minutes);column.append(amount,bar);return column;
    }));
    const ticks=n===7?s.days:[s.days[0],s.days[14],s.days.at(-1)];
    chartAxis.replaceChildren(...ticks.map(d=>make('span','',fmt.format(core.dateFromKey(d.date)))));
    chartAxis.classList.toggle('long',n===30);
    const noHistory=s.count===0&&s.priorCount===0;
    // Keep zero-state meaningful and compact; a blank 30-day chart is not data.
    for(const node of [top,chart,chartAxis,metrics,goal,details])node.hidden=noHistory;
    range.hidden=!data.sessions.length;
    empty.hidden=s.count>0;empty.textContent=local('İlk tamamlanan odak seansın burada görünecek.','Your first completed focus session will appear here.');
    sessions.value.textContent=s.count;sessions.label.textContent=local('Seans','Sessions');
    activeDays.value.textContent=s.activeDays+'/'+n;activeDays.label.textContent=local('Aktif gün','Active days');
    streak.value.textContent=s.streak;streak.label.textContent=local('Gün serisi','Day streak');
    goalLabel.textContent=local('Bugünkü hedef','Today’s goal');goalValue.textContent=duration(s.todayMinutes)+' / '+duration(s.goal);
    progress.value=s.goalPercent;progress.setAttribute('aria-label',local('Bugünkü hedefin yüzdesi','Today’s goal percentage'));
    topTask.replaceChildren();topTask.hidden=!s.topTask;
    if(s.topTask){topTask.append(make('small','android-dash-muted',local('En çok odaklanılan görev','Top focus task')),make('strong','',s.topTask.name),make('span','',duration(s.topTask.minutes)));}
    summary.textContent=local('Günlük süreler','Daily totals');rows.replaceChildren(...s.days.slice().reverse().map(d=>{
      const row=make('div','android-day-row');row.append(make('span','',fmt.format(core.dateFromKey(d.date))),make('b','',duration(d.minutes)),make('small','android-dash-muted',d.count+local(' seans',' sessions')));return row;
    }));
    planTitle.textContent=local('Sıradaki adım','Next step');planButton.textContent=local('Planı aç','Open plan');
    const r=recommendation();
    planStats.hidden=!p.count;planStats.textContent=p.done+'/'+p.count+local(' blok tamamlandı',' blocks completed');
    nextBlock.replaceChildren();
    const info=make('div','android-next-info');
    if(r.kind==='resume'){
      info.append(make('small','android-dash-muted',local('Açık sayaç oturumu','Open timer session')),make('b','',r.title||local('Serbest çalışma','Free study')));
      nextAction.textContent=local('Oturuma dön','Return to session');
    }else if(r.kind==='block'){
      nextBlock.append(make('strong','android-plan-time',r.time));
      info.append(make('small','android-dash-muted',local('Planlanan blok','Scheduled block')),make('b','',r.title),make('span','android-dash-muted',duration(r.duration)+local(' plan · ',' planned · ')+duration(data.settings.focus)+local(' odak',' focus')));
      nextAction.textContent=local('Bu görevle odaklan','Focus on this task');
    }else if(r.kind==='task'){
      info.append(make('small','android-dash-muted',r.priority?local('Yüksek öncelikli görev','High priority task'):local('Tamamlanmamış görev','Unfinished task')),make('b','',r.title),make('span','android-dash-muted',duration(r.duration)+local(' odak seansı',' focus session')));
      nextAction.textContent=local('Bu görevle odaklan','Focus on this task');
    }else if(r.kind==='review'){
      info.append(make('b','',r.due+local(' kart tekrar bekliyor',' cards due')),make('small','android-dash-muted',local('Bilgini tazele.','Refresh your memory.')));
      nextAction.textContent=local('Tekrara başla','Start review');
    }else{
      info.append(make('b','',local('Bugün ne öğrenmek istiyorsun?','What do you want to learn today?')),make('small','android-dash-muted',local('Bir hedef ekle ve ilk seansını başlat.','Add a goal and start your first session.')));
      nextAction.textContent=local('Görev ekle','Add a task');
    }
    nextBlock.append(info);nextAction.dataset.kind=r.kind;
    dailyCounts.replaceChildren(...[
      [r.planned,local('Plan bloğu','Plan blocks'),'planner'],
      [r.pending,local('Açık görev','Open tasks'),'tasks'],
      [r.due,local('Tekrar kartı','Due cards'),'synapse']
    ].map(([count,label,view])=>{const b=button('android-today-metric',()=>navigate(view));b.append(make('strong','',String(count)),make('span','',label));return b;}));
  }
  const oldRender=render;
  render=function(){oldRender();if(document.getElementById('home').classList.contains('active')){refreshInsights();if(actionTitle.textContent!==local('Hızlı erişim','Quick access'))refreshShortcuts();}if(settings.classList.contains('active'))refreshPreferences();};
  let lastState='';
  const updateNextIfChanged=()=>{if(!document.getElementById('home').classList.contains('active'))return;const state=JSON.stringify(recommendation());if(state!==lastState){lastState=state;refreshInsights();}};
  setInterval(updateNextIfChanged,1000);
  let lastDay=core.dateKey(new Date());
  setInterval(()=>{const current=core.dateKey(new Date());if(lastDay!==current){lastDay=current;refreshInsights();}},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshInsights();});
  refreshShortcuts();refreshPreferences();refreshInsights();
})();
