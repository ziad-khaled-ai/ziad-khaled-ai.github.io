(() => {
  const gallery = document.getElementById('gallery');
  if (!gallery || gallery.classList.contains('explorer')) return;
  const cards = [...gallery.querySelectorAll('.project-card')];
  const names = ['Classroom', 'Prova', 'MIZAN', 'BYD EV', 'Ontology', 'ERP', 'Edge AI + Java'];
  if (!cards.length) return;
  const rail = document.createElement('div');
  rail.className = 'system-index';
  rail.setAttribute('role','tablist');
  rail.setAttribute('aria-label','Select engineering project');
  const tabs = cards.map((card,i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = 'project-tab-' + i;
    card.id ||= 'system-panel-' + i;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',card.id);
    const number = document.createElement('span');
    number.textContent = String(i+1).padStart(2,'0');
    tab.append(number,names[i] || card.querySelector('h3').textContent);
    card.setAttribute('role','tabpanel');
    card.setAttribute('aria-labelledby',tab.id);
    card.tabIndex = 0;
    tab.onclick = () => select(i);
    rail.append(tab);
    return tab;
  });

  function select(i) {
    tabs.forEach((tab,j) => {
      tab.hidden = cards[j].hidden;
      tab.tabIndex = j === i ? 0 : -1;
      tab.setAttribute('aria-selected', String(j === i));
      cards[j].classList.toggle('is-current', j === i);
    });
    const tab = tabs[i];
    if (!tab) return;
    const delta = tab.getBoundingClientRect().left - rail.getBoundingClientRect().left;
    if (delta < 0 || delta + tab.offsetWidth > rail.clientWidth)
      rail.scrollLeft += delta - (rail.clientWidth - tab.offsetWidth)/2;
  }
  rail.addEventListener('keydown', e => {
    const visible = tabs.filter(t => !t.hidden);
    const index = visible.indexOf(e.target);
    if (index < 0) return;
    const next = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:visible.length-1}[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = visible[(next+visible.length)%visible.length];
    select(tabs.indexOf(tab));
    tab.focus({preventScroll:true});
  });
  gallery.prepend(rail);
  gallery.classList.add('explorer');
  function sync() {
    const current = cards.findIndex(c => !c.hidden && c.classList.contains('is-current'));
    select(current < 0 ? cards.findIndex(c => !c.hidden) : current);
  }
  const observer = new MutationObserver(sync);
  cards.forEach(card => observer.observe(card,{attributes:true, attributeFilter:['hidden']}));
  sync();

  const studies = [
    ['classroom', 'What happens when the classroom goes offline?',
      'An attendance check starts with a card and a face match. If the network drops, the device uses LittleFS to retain records for later synchronization. The classroom twin displays activity while SHAP explains the separate student risk model. Neither the visualization nor the risk score decides who passed an identity check.'],
    ['prova', 'Can a reviewer check an experiment independently?',
      'A reviewer can inspect receipts in the Arabic dashboard and verify the ledger in the browser. The Python service and TypeScript client share 200 test vectors to check agreement across runtimes. The ledger checks whether the recorded evidence has changed. The statistical analysis answers a different question about the experiment itself.'],
    ['mizan', 'When should a legal assistant decline to answer?',
      'A simple query takes four passages into consideration, while a more complex query gets ten. Lexical search can surface an exact statutory phrase that a semantic search might rank lower. After combining both rankings, the system checks the evidence score before generating a response. Below 0.24 it declines to answer.'],
    ['byd', 'How do customers and workshop staff share a booking?',
      'The customer interface pairs a procedural vehicle model with booking lookup by phone. Staff update booking status through a separate authenticated portal. Both interfaces use the same Express service, keeping workshop operations separate from rendering the car in Arabic and English layouts.'],
    ['ontology', 'Which facts can a reasoner infer?',
      'Five of the 21 classes have formal definitions. A reasoner can use those definitions to classify individuals from their properties. Description Logic queries explore the resulting classifications, while SPARQL queries examine relationships in the graph. Consistency checks establish that the modeled rules can coexist.'],
    ['erp', 'What changes when equipment changes hands?',
      'Registration identifies an asset. Assignment tracks who has it, while maintenance tracks its operational state. The TypeScript client and Python service exchange these changes through an API so the interface can present each stage without directly accessing the relational store.'],
    ['edge', 'Two studies in software constraints',
      'The Java tracker explores how four roles work with the same issue records through different dashboards. A separate Edge AI presentation looks at another constraint, inference latency. It compares changing numerical precision, removing model structure and training a smaller model from a teacher.']
  ];
  const view = document.createElement('dialog');
  if (!view.showModal || cards.length !== studies.length) return;
  view.id = 'case-view';
  view.setAttribute('aria-labelledby','case-title');
  document.body.append(view);
  const baseTitle = document.title;
  let returnY, returnHash, returning = false, opener, active = -1, requested = -1, pending;
  const element = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
  };
  function back() {
    returning = true;
    if (history.state?.fromExplorer && opener) {
      history.back();
    }
    else {
      history.replaceState(null,'','#projects');
      route();
    }
  }
  view.addEventListener('cancel', e => {e.preventDefault(); back()});
  function render(i) {
    if (i < 0) {
      view.close();
      document.title = baseTitle;
      const keepProjects = returning || !location.hash || location.hash === '#projects'
        || (returnY != null && location.hash === returnHash);
      returning = false;
      if (keepProjects) {
        if (returnY != null) window.scrollTo({top:returnY,behavior:'instant'});
        if (opener?.isConnected) opener.focus({preventScroll:true});
        else {
          gallery.scrollIntoView({behavior:'instant'});
          tabs[active]?.focus({preventScroll:true});
        }
      }
      returnY = null;
      returnHash = null;
      opener = null;
      return;
    }
    const card = cards[i];
    if (!card.hidden) select(i);
    const title = card.querySelector('h3').textContent;
    document.title = title + ' · Ziad Khaled';
    const page = element('article','case-page','');
    const nav = element('div','case-nav','');
    const close = element('button','case-back','← All systems');
    close.onclick = back;
    nav.append(close,element('span','','CASE STUDY  /  0' + (i+1)));
    const heading = element('h1','',''+title);
    heading.id = 'case-title';
    const image = card.querySelector('.blueprint').cloneNode();
    image.loading = 'eager';
    const copy = element('div','case-copy','');
    copy.append(element('h2','',studies[i][1]),element('p','',studies[i][2]));
    const notes = card.querySelector('.dossier-body').cloneNode(true);
    notes.prepend(element('h2','',card.querySelector('summary').textContent));
    page.append(nav,heading,image,copy,notes,card.querySelector('.stack').cloneNode(true));
    if(i<5){
      const city=element('a','to-atlas','Explore this system in ATLAS ↗');
      city.href='atlas/index.html#'+studies[i][0];
      page.append(city);
    }
    page.tabIndex = -1;
    view.replaceChildren(page);
    if (!view.open) view.showModal();
    view.scrollTop = 0;
    page.focus({preventScroll:true});
  }
  function route() {
    const i = studies.findIndex(([slug]) => location.hash === '#case/'+slug);
    if (i === requested) return;
    requested = i;
    pending?.skipTransition();
    if (i === active) return;
    const update = () => {
      if (location.hash !== hash) return;
      render(i);
      active = i;
    };
    const hash = location.hash;
    if (i >= 0 && history.state?.fromExplorer && !opener) opener = cards[i].querySelector('.case-open');
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches && (opener || view.open))
      pending = document.startViewTransition(update);
    else update();
  }
  cards.forEach((card,i) => {
    const img = card.querySelector('.blueprint');
    const link = element('a','case-open','Read case study ↗');
    link.href = '#case/'+studies[i][0];
    link.setAttribute('aria-haspopup','dialog');
    link.setAttribute('aria-label','Read case study for '+names[i]);
    const thumb = link.cloneNode(false);
    thumb.className = 'case-thumb';
    thumb.tabIndex = -1;
    thumb.setAttribute('aria-hidden','true');
    img.replaceWith(thumb);
    thumb.append(img);
    card.querySelector('.dossier').before(link);
    for (const a of [link,thumb]) a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      returnY = window.scrollY;
      returnHash = location.hash;
      opener = link;
      history.pushState({fromExplorer:true},'',link.hash);
      route();
    };
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);
  route();
})();
