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
})();
