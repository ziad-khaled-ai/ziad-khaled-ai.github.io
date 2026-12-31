(() => {
  const page = document.createElement('dialog');
  page.id = 'city-page';
  page.setAttribute('aria-label','ATLAS interactive portfolio');
  document.body.append(page);
  const allowed = new Set(['city','index','classroom','byd','ontology','mizan','prova','simulation','sparkweave']);
  let baseTitle;
  let frame, origin, scrollYBefore;
  function display(slug) {
    if (page.open || !allowed.has(slug)) return;
    baseTitle = document.title;
    scrollYBefore = window.scrollY;
    const rect = origin?.getBoundingClientRect();
    if (rect && rect.bottom>0 && rect.top<innerHeight) {
      page.style.setProperty('--cut',[rect.top,innerWidth-rect.right,innerHeight-rect.bottom,rect.left].map(n=>Math.max(0,n)+'px').join(' '));
    }
    frame = document.createElement('iframe');
    frame.title = 'ATLAS — 3D project city';
    frame.src = 'atlas/index.html' + (slug==='city'?'':'#'+slug);
    page.replaceChildren(frame);
    page.showModal();
    document.title = 'ATLAS · Ziad Khaled';
    frame.focus();
  }
  function hide() {
    if (!page.open) return;
    page.close();page.classList.remove('leaving');
    page.replaceChildren();
    frame = null;
    document.title = baseTitle;
    origin?.focus({preventScroll:true});
    window.scrollTo({top:scrollYBefore,behavior:'instant'});
  }
  function leave() {
    if(page.classList.contains('leaving'))return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){finishLeave();return}
    page.classList.add('leaving');
    setTimeout(()=>{if(page.open&&page.classList.contains('leaving'))finishLeave()},425)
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
  window.addEventListener('message',e=>{
    if(!frame || e.source!==frame.contentWindow || e.origin!==location.origin)return;
    const action=e.data?.atlas;
    if(action==='close')return leave();
    const url=new URL(location.href);
    if(action==='go' && /^#(work|tree-shap|case\/(classroom|mizan|byd|ontology|prova))$/.test(e.data.hash)){
      url.searchParams.delete('atlas');
      hide();
      history.replaceState(null,'',url);
      location.hash=e.data.hash;
      document.getElementById(e.data.hash.slice(1))?.scrollIntoView();
    }else if(allowed.has(action)){
      url.searchParams.set('atlas',action);
      history.replaceState(history.state,'',url);
    }
  });
  route();
})();
