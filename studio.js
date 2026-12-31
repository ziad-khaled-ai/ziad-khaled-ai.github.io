(() => {
  const get = selector => document.querySelector(selector);
  const link = get('#related');
  const connections = [
    ['Explore model explanations', '#lab', '#tab-shap'],
    ['Explore Arabic retrieval', '#lab', '#tab-mizan'],
    ['Explore digital twins', '#projects', '[data-filter="3d"]'],
    ['Inspect the compiler benchmark', '#work', null]
  ];
  let shape = 0;
  document.querySelectorAll('[data-shape]').forEach(button => {
    button.addEventListener('click', () => {
      shape = Number(button.dataset.shape);
      get('#plate-no').textContent = '0' + (shape + 1);
      link.textContent = connections[shape][0] + ' ↗';
      link.href = connections[shape][1];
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