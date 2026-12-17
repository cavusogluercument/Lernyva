'use strict';
// Runs only in the bundled Android build, after the existing study modules initialise.
(() => {
  const home = document.getElementById('home');
  const dashboard = document.querySelector('#home .dashboard');
  const sidebar = document.getElementById('sidebar');
  const dock = document.getElementById('mobileDock27');
  const search = document.getElementById('navSearch6');
  if (!home || !dashboard || !sidebar || !dock || !search) {
    console.error('BILVION Android: expected workspace structure is missing');
    return;
  }

  const make = (tag, classname, content) => {
    const element = document.createElement(tag);
    if (classname) element.className = classname;
    if (content) element.textContent = content;
    return element;
  };
  const glyph = name => {const e=make('span');e.dataset.uiIcon=name;e.setAttribute('aria-hidden','true');return e;};
  const markButton=(button,name)=>{if(!button)return;const badge=button.querySelector('.notify-count7');button.replaceChildren(glyph(name));if(badge)button.append(badge);};
  const language = (element, tr, en) => {
    element.dataset.langTr = tr;
    element.dataset.langEn = en;
    element.textContent = L5(tr, en);
    return element;
  };

  // Keep the real timer, task form, progress, and all event handlers intact.
  // Only their presentation and initial order change on the native bundle.
  try {
    if (!localStorage.getItem('bilvion-focus-v7')) {
      v7.order = ['timer', 'plan', 'stats', 'discovery'];
    }
  } catch { /* Preferences remain usable without persistent storage. */ }

  const discovery = sectionNodes7.discovery;
  if (discovery && !discovery.closest('details')) {
    const details = make('details', 'android-discovery');
    details.append(language(make('summary'), 'Diğer çalışma araçları', 'More study tools'));
    details.append(discovery);
    sectionNodes7.discovery = details;
  }
  layoutHome7();
  renderLayout7();
  document.getElementById('layoutReset7').onclick = () => {
    v7.order = ['timer', 'plan', 'stats', 'discovery'];
    v7.hidden = [];
    save7();
    layoutHome7();
    renderLayout7();
  };

  const actions = make('div', 'android-actions');
  actions.setAttribute('aria-label', L5('Hızlı çalışma araçları', 'Quick study tools'));
  const title = language(make('h2', 'android-section-title'), 'Hızlı erişim', 'Quick access');
  const grid = make('div', 'android-action-grid');
  const destinations = [
    ['documentStudio', 'PDF', 'PDF çalışma', 'PDF study', 'pdf'],
    ['vivaVoice', '◉', 'Sözlü prova', 'Oral practice', 'voice'],
    ['simulator', '✓', 'Deneme çöz', 'Practice exam', 'exam'],
    ['notes', '≡', 'Notlarım', 'My notes', 'notes']
  ];
  for (const [view, symbol, tr, en, variant] of destinations) {
    const button = make('button', 'android-action android-action-' + variant);
    button.type = 'button';
    button.dataset.go = view;
    const icon = make('span', 'android-action-icon', symbol);
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon, language(make('span', 'android-action-label'), tr, en));
    button.addEventListener('click', () => navigate(view));
    grid.append(button);
  }
  actions.append(title, grid);
  dashboard.append(actions);
  const route = home.querySelector('.orbit-route17');
  if (route) dashboard.append(route);

  // Five primary destinations with AI in the center. Menu stays at the top left.
  const dockEntries = [
    ['home', 'home', 'Bugün', 'Today'],
    ['planner', 'calendar', 'Plan', 'Plan'],
    ['library', 'library', 'Çalışma', 'Study'],
    ['synapse', 'review', 'Tekrar', 'Review']
  ];
  const dockButtons = [...dock.querySelectorAll('[data-dock27]')];
  dockButtons.forEach((button, i) => {
    const [view, symbol, tr, en] = dockEntries[i];
    button.dataset.dock27 = view;
    const icon = button.querySelector('i');
    icon.textContent = '';icon.dataset.uiIcon=symbol;
    icon.setAttribute('aria-hidden', 'true');
    language(button.querySelector('span'), tr, en);
  });
  const more = dock.querySelector('#dockMore27');
  const menuButton=document.getElementById('menuBtn');
  menuButton.setAttribute('aria-controls','sidebar');
  menuButton.setAttribute('aria-expanded','false');
  more.dataset.dock27='coach';
  more.removeAttribute('aria-controls');
  more.removeAttribute('aria-expanded');
  more.querySelector('i').textContent='';more.querySelector('i').dataset.uiIcon='spark';
  more.querySelector('i').setAttribute('aria-hidden','true');
  language(more.querySelector('span'),'Asistan','Assistant');
  more.setAttribute('aria-label','Bilvion AI');
  dock.insertBefore(more,dockButtons[2]);
  more.onclick=()=>navigate('coach');
  dockButtons.splice(2,0,more);

  // Original control glyphs, with the same handlers and accessible names.
  for(const [id,name] of [['menuBtn','menu'],['globalSearch13','search'],['alertTop7','bell'],['timerSettings','settings'],['reset','reset'],['skip','skip']])markButton(document.getElementById(id),name);
  const backButton=make('button','iconbtn android-back-btn');backButton.id='androidBack';backButton.type='button';backButton.hidden=true;
  backButton.append(glyph('back'));backButton.onclick=()=>backAction(false);
  menuButton.after(backButton);
  const deep=document.getElementById('orbitDeep17'),timerHead=document.querySelector('#home .timer-card .cardhead'),timerSettings=document.getElementById('timerSettings');
  if(deep&&timerHead&&timerSettings){
    const old=deep.parentElement,toolGroup=make('div','android-timer-tools');
    deep.className='iconbtn android-deep-btn';markButton(deep,'focus');toolGroup.append(deep,timerSettings);timerHead.append(toolGroup);
    old.hidden=true;
  }
  dock.setAttribute('aria-label',L5('Ana gezinme','Main navigation'));

  const toolsMenu = sidebar.querySelector('nav:not(.nav-group15)');
  const theme = language(make('button', 'android-theme-button'), 'Temayı değiştir', 'Toggle theme');
  theme.type = 'button';
  theme.onclick = () => document.getElementById('themeBtn').click();
  if (toolsMenu) toolsMenu.append(theme);

  const brand = make('div', 'android-brand');
  const logo = make('img');
  logo.src = '/icon-192.png';
  logo.alt = '';
  logo.width = 30;
  logo.height = 30;
  const wordmark = make('span');
  wordmark.append(make('strong', '', 'Bilvion Focus'), make('small', 'android-brand-company', 'Bilvion Technology'));
  brand.append(logo, wordmark);
  document.querySelector('.topbar .rowflex').append(brand);

  // Reuse the original accordion preferences; make search tolerant of Turkish
  // diacritics and everyday terms rather than requiring exact module names.
  const normalize = text => text.toLocaleLowerCase('tr-TR').normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/ı/g, 'i');
  const aliases = {
    home: 'pomodoro sayaç timer odak bugün', planner: 'takvim program haftalık plan',
    tasks: 'yapılacak ödev görev', library: 'pdf kaynak kitap dosya',
    atlas: 'pdf okuyucu okuma', documentStudio: 'pdf belge yükle dosya',
    documents: 'pdf belge yapay zeka', synapse: 'tekrar flashcard aralıklı öğrenme',
    cards: 'flashcard ezber kart', vivaVoice: 'mikrofon ses sözlü sınav',
    viva: 'sözlü sınav prova', simulator: 'deneme soru test sınav',
    notes: 'not yaz notlar', notebook: 'defter not', backup: 'yedek aktar dışa aktar',
    settings: 'ayar', deviceLab: 'test cihaz android',
    systemHealth: 'teknik durum çevrimdışı offline', profile: 'ayar profil dil tema'
  };
  search.placeholder = L5('Ara: PDF, sınav, not…', 'Search: PDF, exam, notes…');
  search.setAttribute('type', 'search');
  search.setAttribute('autocomplete', 'off');
  const result = make('p', 'android-search-result');
  result.setAttribute('aria-live', 'polite');
  result.hidden = true;
  search.after(result);
  navApply15 = function () {
    const query = normalize(search.value.trim());
    let count = 0;
    for (const button of groupButtons15) {
      const group = button.dataset.group15;
      const nav = document.getElementById('nav15-' + group);
      let matches = 0;
      for (const item of nav.querySelectorAll('[data-view]')) {
        const haystack = normalize(item.textContent + ' ' + (aliases[item.dataset.view] || '') + ' ' + (item.dataset.androidKeywords || ''));
        const visible = query ? query.split(/\s+/).every(word => haystack.includes(word)) : item.dataset.androidSearchOnly !== 'true';
        item.classList.toggle('nav-filtered6', !visible);
        if (visible) matches++;
      }
      count += matches;
      const expanded = !!query || groupPrefs15[group] !== false;
      nav.classList.toggle('collapsed15', !expanded || (!matches && !!query));
      button.classList.toggle('nav-filtered6', !matches && !!query);
      button.setAttribute('aria-expanded', String(expanded && !!matches));
    }
    result.hidden = !query;
    result.textContent = query
      ? count ? L5(count + ' çalışma alanı bulundu', count + ' study areas found')
        : L5('Sonuç bulunamadı. Başka bir kelime dene.', 'No results. Try another word.')
      : '';
  };
  search.oninput = navApply15;

  const parentView=Object.freeze({
    tasks:'planner',voyager:'planner',atlas:'library',booklet:'library',notebook:'library',notes:'library',documentStudio:'library',documents:'library',mindmap:'library',bookletLab:'library',bookletStudy:'library',
    cards:'synapse',review:'synapse',mistakes:'synapse',stats:'home',reports:'home',
    dashboardSettings:'profile',backup:'profile',portable:'backup',alerts:'profile',systemHealth:'profile'
  });
  const dockOwner=id=>{const resolved=parentView[id]||id;return parentView[resolved]||resolved;};
  let lastView=document.querySelector('.view.active')?.id||'home';
  let enteredFrom=null,wasOpened=false;
  const syncShell = () => {
    const active = document.querySelector('.view.active')?.id || 'home';
    if(lastView!==active){enteredFrom=lastView;lastView=active;}
    document.body.dataset.androidView = active;
    const selectedOwner=dockOwner(active);
    const opened = sidebar.classList.contains('open');
    menuButton.setAttribute('aria-expanded',String(opened));
    backButton.hidden=dockButtons.some(b=>b.dataset.dock27===active);
    backButton.setAttribute('aria-label',L5('Önceki çalışma alanına dön','Return to previous workspace'));
    backButton.title=L5('Geri','Back');
    if(deep){deep.setAttribute('aria-label',L5('Tam ekran odak','Full-screen focus'));deep.title=L5('Tam ekran odak','Full-screen focus');}
    sidebar.inert=!opened;sidebar.setAttribute('aria-hidden',String(!opened));
    if(opened){sidebar.setAttribute('role','dialog');sidebar.setAttribute('aria-modal','true');sidebar.setAttribute('aria-label',L5('Uygulama menüsü','Application menu'));}
    else{sidebar.removeAttribute('role');sidebar.removeAttribute('aria-modal');}
    if(opened&&!wasOpened)requestAnimationFrame(()=>sidebar.querySelector('.android-menu-close')?.focus({preventScroll:true}));
    if(!opened&&wasOpened&&sidebar.contains(document.activeElement))menuButton.focus({preventScroll:true});
    wasOpened=opened;

    if (!opened && search.value) {
      search.value = '';
      navApply15();
    }
    menuButton.classList.toggle('android-secondary-active',!dockButtons.some(b=>b.dataset.dock27===selectedOwner));
    // aria-current is also updated by existing navigation during later transitions.
    for (const button of dockButtons) {
      const selected = button.dataset.dock27 === selectedOwner;
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  };
  const observer = new MutationObserver(syncShell);
  observer.observe(sidebar, { attributes: true, attributeFilter: ['class'] });
  document.querySelectorAll('.view').forEach(view =>
    observer.observe(view, { attributes: true, attributeFilter: ['class'] }));
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  sidebar.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||!sidebar.classList.contains('open'))return;
    const focusable=[...sidebar.querySelectorAll('button,input,select,textarea,a[href]')].filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');
    if(!focusable.length)return;
    if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1).focus();}
    else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0].focus();}
  });
  navApply15();
  syncShell();

  // The device Back action closes transient UI first, then returns to Today.
  // At the root, minimise rather than kill a running focus session.
  const app = globalThis.Capacitor?.Plugins?.App;
  function backAction(minimize){
      if (sidebar.classList.contains('open')) {
        document.getElementById('navShade17').click();
        return;
      }
      if (document.getElementById('searchModal13').classList.contains('open')) { closeSearch13(); return; }
      if (document.getElementById('bookletHallModal12').classList.contains('open')) { document.getElementById('bookletHallCancel12').click(); return; }
      if (document.getElementById('preflight11').classList.contains('open')) { resetPreflight11(); return; }
      if (globalThis.BilvionNativeRuntime?.exitReading()) return;
      if (document.getElementById('focusOverlay').classList.contains('open')) { closeFocus(); return; }
      if (document.getElementById('examExperience10').classList.contains('open')) { document.getElementById('hallClose10').click(); return; }
      if (document.getElementById('immersiveStage10').classList.contains('full10')) { closeLibrary10(); return; }
      if (document.querySelector('.modal.show')) {
        document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true}));
        return;
      }
      if (document.body.dataset.androidView !== 'home') {
        const view=document.body.dataset.androidView;
        // Direct shortcut from Today returns to Today. A contextual child
        // otherwise returns to its owning parent, never to a stale page.
        const destination=view==='coach'&&['home','planner','library','atlas','synapse','vivaVoice'].includes(enteredFrom)?enteredFrom:enteredFrom==='home'?'home':parentView[view]||'home';
        navigate(destination);return;
      }
      if(minimize&&app?.minimizeApp){tick();persistTimer();Promise.resolve(app.minimizeApp()).catch(console.error);}
  }
  if (app?.addListener && globalThis.Capacitor?.getPlatform?.() === 'android') {
    Promise.resolve(app.addListener('appStateChange', state => globalThis.BilvionFocusRuntime?.onAppStateChange(state))).catch(console.error);
    Promise.resolve(app.addListener('backButton',()=>backAction(true))).catch(console.error);
  }
})();
