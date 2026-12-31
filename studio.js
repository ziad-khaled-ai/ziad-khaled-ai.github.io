(() => {
  const get = selector => document.querySelector(selector);
  const link = get('#related');
  const connections = [
    ['TreeSHAP · Explain a prediction', '#lab', '#tab-shap'],
    ['MIZAN · Trace an answer', '#lab', '#tab-mizan'],
    ['Digital twin · Enter the classroom', '#projects', '[data-filter="3d"]'],
    ['SparkWeave · Compare results', '#work', null]
  ];
  const forms = [...document.querySelectorAll('[data-shape]')];
  const story = get('.story'), hero = get('.hero');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = [...document.querySelectorAll('.steps i')];
  let shape = 0, previous = 0;
  steps[0].classList.add('current');
  document.querySelectorAll('[data-shape]').forEach(button => {
    button.addEventListener('click', () => {
      shape = Number(button.dataset.shape);
      get('#plate-no').textContent = '0' + (shape + 1);
      link.textContent = connections[shape][0] + ' ↗';
      link.href = connections[shape][1];
      steps.forEach((step,i)=>step.classList.toggle('current',i===shape));
    });
  });
  link.addEventListener('click', () => {
    const target = connections[shape][2];
    if (target) get(target)?.click();
    if (shape === 2) get('#project-tab-0')?.click();
  });
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const progress = get('.progress');
  function sync() {
    const range = story.offsetHeight - hero.offsetHeight;
    if (range > 8 && !reduced.matches) {
      const progress = (get('.site-header').offsetHeight - story.getBoundingClientRect().top)/range;
      const next = Math.max(0, Math.min(3, Math.floor(progress * 3.5 + .36)));
      if (next !== previous && progress < 1.2) {
        if (next !== shape && get('#motion').textContent !== 'Rotate') forms[next].click();
        previous = next;
      }
    }
    const ratio = scrollY / Math.max(1,document.documentElement.scrollHeight-innerHeight);
    progress.style.transform = 'scaleX(' + Math.min(1,Math.max(0,ratio)) + ')';
    const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight*.36).pop();
    links.forEach(a => {
      if (current && a.hash === '#'+current.id) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  let pending = false;
  function queue() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; sync(); });
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  sync();
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('enter');
          reveal.unobserve(entry.target);
        }
      });
    },{rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('.section-intro-head,.section-head,.skills-grid article,.credentials-split article').forEach(el=>reveal.observe(el));
  }
})();