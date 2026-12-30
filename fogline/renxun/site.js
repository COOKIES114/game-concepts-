'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const landing = $('#landing'), viewer = $('#viewer'), frame = $('#prototype');
  const doc = document.documentElement, guide = $('#guide'), loading = $('#loading');
  const file = 'Fogline-Renxun.html';
  const routes = new Map([['bridge','Depot'],['map','Itinerary'],['loadout','Loadout'],['training','Range']]);
  const params = new URLSearchParams(location.search);
  const english = params.get('lang') === 'en';
  const lang = english ? 'en' : 'zh-CN';
  let level = 0, current = '', game, screen, observer;
  let savedY = 0, opener = null;

  function localize(){
    doc.lang = lang;
    if(english){
      all('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
      $('#language span').textContent = '中文';
      $('.mast .guide-open').setAttribute('aria-label','Controls');
      $('#language').setAttribute('aria-label','切换为中文');
      document.title = 'Renxun · FOGLINE | Interactive UI';
    }
    $('#language').addEventListener('click', () => {
      const url = new URL(location.href);
      if (english) url.searchParams.delete('lang');
      else url.searchParams.set('lang','en');
      location.assign(url);
    });
  }
  function setLevel(value){
    level = Math.min(2,Math.max(0,Number(value)||0));
    doc.dataset.threat = String(level);
    $('#tier').textContent = '0'+(level+1)+' / 03';
    all('[data-level]').forEach(el => el.setAttribute('aria-pressed',String(+el.dataset.level === level)));
  }
  function pageName(){
    if(!screen) return;
    const titles = {Depot:'Bridge',Itinerary:'Area maps',Range:'Training',Index:'Item catalog',LinePlan:'Operations',Warehouse:'Locker'};
    const label = screen.selectedOptions[0]?.textContent.split('　/　');
    $('#screen-label').textContent = (english ? titles[screen.value] || label?.[1] : label?.[0]) || 'FOGLINE';
    const selection = game.querySelector('.risk-pick.active');
    if(selection) setLevel(Array.from(game.querySelectorAll('.risk-pick')).indexOf(selection));
  }
  function openScene(){
    if(!game || !routes.has(current)) return;
    const desired = level;
    const select = name => {
      screen.value = name;
      screen.dispatchEvent(new Event('change', {bubbles:true}));
    };
    select('Depot');
    const risk = game.querySelector('[data-act="deck:level:'+desired+'"]');
    if(risk && risk.getAttribute('aria-pressed')!=='true')risk.click();
    if(routes.get(current) !== 'Depot')select(routes.get(current));
    if(!game.body.classList.contains('clean'))game.querySelector('#full').click();
    frame.contentWindow.dispatchEvent(new Event('resize'));
    pageName();
    loading.hidden = true;
    frame.contentWindow.focus();
  }
  function standaloneLink(){
    const link = document.createElement('a');
    link.href = file;
    link.textContent = english ? 'Open the standalone prototype ↗' : '打开独立原型 ↗';
    loading.replaceChildren(link);
    loading.hidden = false;
  }
  frame.addEventListener('load',() => {
    if(!frame.hasAttribute('src'))return;
    try {
      game = frame.contentDocument;
      screen = game.querySelector('#route');
      if(!screen?.options.length || !game.querySelector('#stage button'))throw Error('No interface');
      observer?.disconnect();
      observer = new MutationObserver(pageName);
      observer.observe(game.querySelector('#stage'),{childList:true});
      openScene();
    }catch{ standaloneLink(); }
  });
  function showRoute(){
    const target = location.hash.slice(1).toLowerCase();
    if(guide.open)guide.close();
    if(!routes.has(target)){
      if(!current)return;
      current = '';
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
      viewer.hidden = true;
      landing.hidden = false;
      window.scrollTo(0,savedY);
      opener?.focus({preventScroll:true});
      return;
    }
    if(location.protocol==='file:'){location.replace(file);return;}
    if(!current) savedY = window.scrollY;
    current = target;
    landing.hidden = true;
    viewer.hidden = false;
    window.scrollTo(0,0);
    if(!frame.hasAttribute('src')) frame.src = file;
    else if(game && screen)openScene();
  }
  function openGuide(){
    if(!guide.open)guide.showModal();
  }
  all('[data-guide]').forEach(el => el.addEventListener('click',openGuide));
  guide.addEventListener('click',event => {
    if(event.target!==guide)return;
    const r=guide.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)guide.close();
  });
  guide.addEventListener('close',()=>{if(current && game)frame.contentWindow.focus();});
  all('[data-level]').forEach(el => el.addEventListener('click',()=>setLevel(el.dataset.level)));
  all('[data-scene]').forEach(el => el.addEventListener('click',()=>{opener=el;}));
  $('#reset-ui').addEventListener('click',()=>{
    if(!game)return;
    game.querySelector('#reset').click();
    frame.contentWindow.focus();
  });
  $('#full').hidden = !document.fullscreenEnabled;
  $('#full').addEventListener('click',async ()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await viewer.requestFullscreen();
      frame.contentWindow.focus();
    }catch{ $('#full').hidden=true; }
  });
  window.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.repeat||guide.open)return;
    if(event.key==='F1'){event.preventDefault();openGuide();return;}
    if(current)return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      setLevel((level+(event.key==='ArrowLeft'?2:1))%3);
      if(event.target.closest('[data-level]'))all('[data-level]')[level].focus();
    }
  });
  window.addEventListener('hashchange',showRoute);
  localize();
  showRoute();
})();
