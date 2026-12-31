(() => {
  const page = document.createElement('dialog');
  page.id = 'city-page';
  page.setAttribute('aria-label','ATLAS interactive portfolio');
  document.body.append(page);
  const allowed = new Set(['city','index','classroom','byd','ontology','mizan','prova','simulation','sparkweave']);
  let baseTitle;
  let frame, origin, scrollYBefore;
  const card=document.querySelector('.city-entry');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const bridge=document.createElement('div');
  bridge.className='city-flight';
  const model=card.querySelector('img').cloneNode();
  model.loading='eager';
  bridge.append(model);
  let ready=false,slugNow='city',flight,waiting=false;
  function warm(){
    if(frame||location.protocol==='file:')return;
    frame=document.createElement('iframe');
    frame.title='ATLAS — 3D project city';
    frame.src='atlas/index.html'+(waiting?'?instant':'');
    page.append(frame,bridge);
    const rescue=document.createElement('a');
    rescue.className='atlas-rescue';rescue.href='atlas/index.html';rescue.textContent='Open standalone ↗';
    page.append(rescue);
    rescue.hidden=true;
    setTimeout(()=>{if(!ready)rescue.hidden=false},7000);
  }
  function send(action){
    if(location.origin==='null')return;
    frame?.contentWindow?.postMessage({cityRoute:action},location.origin)
  }
  function expose(){
    if(!ready||!page.open||!waiting)return;
    waiting=false;
    send(slugNow);
    const delay=motion.matches?0:Math.max(0,flightStart+340-performance.now());
    bridge.getAnimations().forEach(a=>a.cancel());
    bridge.animate([{opacity:1},{opacity:0}],{duration:motion.matches?0:410,delay,fill:'both'}).finished.then(()=>{
      if(page.open&&!waiting){bridge.hidden=true;frame.focus()}
    }).catch(()=>{});
  }
  let flightStart=0;
  function display(slug) {
    if (!allowed.has(slug)) return;
    if (page.open) {
      page.classList.remove('leaving');
      if (!waiting) bridge.hidden = true;
      slugNow = slug;
      send(slug);
      return;
    }
    baseTitle=document.title;
    scrollYBefore=window.scrollY;
    slugNow=slug;
    const rect=(origin?.querySelector('img')||card.querySelector('img')).getBoundingClientRect();
    waiting=true;
    warm();
    bridge.hidden=false;
    bridge.getAnimations().forEach(a=>a.cancel());
    page.showModal();
    document.title='ATLAS · Ziad Khaled';
    flightStart=performance.now();
    flight?.cancel();
    // Match the scale and center of the orthographic camera in the rendered preview.
    const mobile=innerWidth<740;
    const ratio=Math.min(innerWidth/(mobile?727:822),innerHeight/(mobile?780:721))*721/700;
    model.style.width=758*ratio+'px';
    model.style.top=(innerHeight*(mobile?.548:.568)-30.5*ratio)+'px';
    const dest=model.getBoundingClientRect();
    const start=rect&&rect.width&&rect.bottom>0&&rect.top<innerHeight?
      'translate('+(rect.left+rect.width/2-dest.left-dest.width/2)+'px,'+(rect.top+rect.height/2-dest.top-dest.height/2)+'px) scale('+rect.width/dest.width+')':'scale(.86)';
    flight=model.animate([{transform:start},{transform:'none'}],{duration:motion.matches?0:720,easing:'cubic-bezier(.18,.73,.18,1)',fill:'both'});
    expose();
  }
  if(!navigator.connection?.saveData&&location.protocol!=='file:'){
    const prepare=()=>{if(!frame&&!document.hidden)warm()};
    if(navigator.connection?.effectiveType!=='2g'){
      addEventListener('load',()=>{
        setTimeout(()=>{
          if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:3000});
          else prepare()
        },2600)
      },{once:true})
    }
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){io.disconnect();prepare()}
      },{rootMargin:'1100px 0px'});
      io.observe(card)
    }
    for(const a of document.querySelectorAll('a[href^="atlas/"],a[href="#projects"]')){
      a.addEventListener('pointerenter',prepare,{once:true});
      a.addEventListener('focus',prepare,{once:true})
    }
  }
  function hide() {
    if (!page.open) return;
    page.close();page.classList.remove('leaving');
    waiting=false;send('sleep');bridge.hidden=true;
    document.title = baseTitle;
    origin?.focus({preventScroll:true});
    window.scrollTo({top:scrollYBefore,behavior:'instant'});
  }
  function leave() {
    if(page.classList.contains('leaving'))return;
    if(motion.matches){finishLeave();return}
    page.classList.add('leaving');
    if(slugNow==='city'&&flight&&origin===card&&frame?.contentDocument?.body?.classList.contains('night')){
      bridge.hidden=false;
      bridge.getAnimations().forEach(a=>a.cancel());
      flight.playbackRate=-2.3;flight.play()
    }
    setTimeout(()=>{if(page.open&&page.classList.contains('leaving'))finishLeave()},330)
  }
  function finishLeave() {
    if (history.state?.fromCityEntry) history.back();
    else {
      const url=new URL(location.href);
      url.searchParams.delete('atlas');
      history.replaceState(null,'',url);
      hide();
      document.querySelector('#projects').scrollIntoView();
    }
  }
  function route() {
    if (location.protocol === 'file:') return;
    const slug=new URL(location.href).searchParams.get('atlas');
    if (allowed.has(slug)) display(slug);
    else hide();
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="atlas/index.html"]');
    if(!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || location.protocol==='file:')return;
    e.preventDefault();
    origin=a;
    const url=new URL(location.href);
    const slug=a.hash.slice(1)||'city';
    url.searchParams.set('atlas',slug);
    history.pushState({fromCityEntry:true},'',url);
    display(slug);
  });
  page.addEventListener('cancel',e=>{e.preventDefault();leave()});
  window.addEventListener('popstate',route);
  window.addEventListener('sky-pause-change',e=>{
    frame?.contentWindow?.postMessage({skyPaused:!!e.detail},location.origin)
  });
  window.addEventListener('message',e=>{
    if(!frame || location.origin==='null' || e.source!==frame.contentWindow || e.origin!==location.origin)return;
    if(typeof e.data?.skyPaused==='boolean'){
      window.dispatchEvent(new CustomEvent('sky-pause-sync',{detail:e.data.skyPaused}));
      return
    }
    const action=e.data?.atlas;
    if(action==='ready'){
      ready=true;page.querySelector('.atlas-rescue').hidden=true;
      frame.contentWindow.postMessage({skyPaused:document.body.classList.contains('sky-off')},location.origin);
      expose();return
    }
    if(!page.open||waiting)return;
    if(action==='close')return leave();
    const url=new URL(location.href);
    if(action==='go' && /^#(work|tree-shap|case\/(classroom|mizan|byd|ontology|prova))$/.test(e.data.hash)){
      url.searchParams.delete('atlas');
      hide();
      history.replaceState(null,'',url);
      location.hash=e.data.hash;
      document.getElementById(e.data.hash.slice(1))?.scrollIntoView();
    }else if(allowed.has(action)){
      slugNow=action;
      url.searchParams.set('atlas',action);
      history.replaceState(history.state,'',url);
    }
  });
  route();
})();
