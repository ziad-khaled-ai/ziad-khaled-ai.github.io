const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');

// 1. Verify all internal anchors & local asset files exist
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
  assert(html.includes('id="' + id + '"'), 'Missing anchor target: #' + id);
}
for (const [, src] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  if (!src.startsWith('https://')) assert(fs.existsSync(src), 'Missing local asset: ' + src);
}

// 2. Minimal DOM harness to test ALL main.js interactive features
const makeEl = (tag = 'div', props = {}) => {
  const el = {
    tagName: tag.toUpperCase(),
    className: '',
    _tc: '',
    get textContent() { return this._tc; },
    set textContent(v) { this._tc = String(v); if (this._tc === '') this.children = []; },
    value: '',
    hidden: false,
    dataset: {},
    style: {},
    children: [],
    attrs: {},
    parentElement: { hidden: false },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k]; },
    removeAttribute(k) { delete this.attrs[k]; },
    append(...nodes) { this.children.push(...nodes); },
    addEventListener() {},
    showModal() {
      if (this.open) throw new Error('InvalidStateError: dialog already open');
      this.open = true;
    },
    close() { this.open = false; },
    focus() {}
  };
  Object.assign(el, props);
  return el;
};

const ctx = {
  clearRect() {}, beginPath() {}, stroke() {}, fill() {},
  moveTo(x, y) { assert(Number.isFinite(x) && Number.isFinite(y)); },
  lineTo(x, y) { assert(Number.isFinite(x) && Number.isFinite(y)); },
  arc(x, y, r) { assert(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(r)); }
};

const grid = makeEl('div');
const cellDetail = makeEl('div');
const pyOut = makeEl('output');
const sqlOut = makeEl('output');
const resOut = makeEl('p');
const sparkBadge = makeEl('span');
const sparkCustom = makeEl('input');
const maskSlider = makeEl('input', { value: '4' });
const maskVal = makeEl('strong');
const shapGlobal = makeEl('div');
const shapLocal = makeEl('div');
const shapSummary = makeEl('p');
const mizanSlider = makeEl('input', { value: '81' });
const mizanScoreVal = makeEl('strong');
const mizanChunks = makeEl('span');
const mizanGateLabel = makeEl('span');
const mizanOutTitle = makeEl('strong');
const mizanOutDesc = makeEl('span');
const mizanVerdict = makeEl('p');
const mizanBadge = makeEl('span');
const mizanStages = Array.from({ length: 6 }, () => makeEl('li'));
const palette = makeEl('dialog');
const cmdOpen = makeEl('button', { hidden: true });
const cmdClose = makeEl('button');
const cmdInput = makeEl('input');
const motion = makeEl('button', { hidden: true });
const stageHint = makeEl('span');
const canvas = makeEl('canvas', { getContext: () => ctx });

const tabBtns = ['spark', 'shap', 'mizan'].map(t => makeEl('button', { dataset: { tab: t } }));
const tabPanels = ['spark', 'shap', 'mizan'].map(t => makeEl('div', { id: 'panel-' + t, hidden: t !== 'spark' }));
const sparkBtns = ['missing', 'arabic', 'hamza', 'empty'].map(v => makeEl('button', { dataset: { value: v } }));
const dsBtns = ['fraud', 'network', 'healthcare'].map(d => makeEl('button', { dataset: { ds: d } }));
const mizanBtns = [
  makeEl('button', { dataset: { score: '0.81', complex: '0' } }),
  makeEl('button', { dataset: { score: '0.62', complex: '1' } }),
  makeEl('button', { dataset: { score: '0.14', complex: '0' } })
];
const filterBtns = ['all', 'ai', 'data', '3d', 'software'].map(f => makeEl('button', { dataset: { filter: f } }));
const projectCards = [...html.matchAll(/data-cats="([^"]+)"/g)].map(([, cats]) => makeEl('article', { dataset: { cats } }));
const cmdLinks = [
  makeEl('a', { textContent: 'Dual-Role TreeSHAP', dataset: { openTab: 'shap' } }),
  makeEl('a', { textContent: 'GitHub Profile', dataset: {} })
];

const singleMap = {
  '#grid': grid, '#cell-detail': cellDetail, '#py': pyOut, '#sql': sqlOut, '#result': resOut,
  '#spark-badge': sparkBadge, '#spark-custom': sparkCustom, '#mask-k': maskSlider, '#mask-k-val': maskVal,
  '#shap-global': shapGlobal, '#shap-local': shapLocal, '#shap-summary': shapSummary,
  '#mizan-score': mizanSlider, '#mizan-score-val': mizanScoreVal, '#mizan-chunks': mizanChunks,
  '#mizan-gate-label': mizanGateLabel, '#mizan-out-title': mizanOutTitle, '#mizan-out-desc': mizanOutDesc,
  '#mizan-verdict': mizanVerdict, '#mizan-badge': mizanBadge, '#palette': palette,
  '#cmd-open': cmdOpen, '#cmd-close': cmdClose, '#cmd-input': cmdInput,
  '#stage': canvas, '#stage-hint': stageHint, '#motion': motion
};

const multiMap = {
  '[role="tab"][data-tab]': tabBtns,
  '#lab [role="tabpanel"]': tabPanels,
  '[data-value]': sparkBtns,
  '[data-ds]': dsBtns,
  '#mizan-stages li': mizanStages,
  '[data-score]': mizanBtns,
  '[data-filter]': filterBtns,
  '#gallery .project-card': projectCards,
  '#cmd-list a': cmdLinks
};

const docListeners = {};
const document = {
  querySelector: s => singleMap[s] || null,
  querySelectorAll: s => multiMap[s] || [],
  createElement: tag => makeEl(tag),
  addEventListener(type, fn) { (docListeners[type] ||= []).push(fn); }
};

vm.runInNewContext(fs.readFileSync('main.js', 'utf8'), {
  document,
  matchMedia: () => ({ matches: true }),
  cancelAnimationFrame() {},
  requestAnimationFrame: () => 1
});

// Verify 59-cell interactive matrix (real Wave 3 UDF names)
assert.equal(grid.children.length, 59);
grid.children[0].onclick();
assert(cellDetail.children[0].textContent.includes('udf_01_strip_lower'));
grid.children[58].onclick();
assert(cellDetail.children[0].textContent.includes('udf_091_boundary_fstring'));

// Verify Lab tab keyboard navigation (roving tabindex + ArrowRight/End/Home)
assert.equal(tabBtns[0].tabIndex, 0);
assert.equal(tabBtns[1].tabIndex, -1);
tabBtns[0].onkeydown({ key: 'ArrowRight', preventDefault() {} });
assert.equal(tabPanels[1].hidden, false);
assert.equal(tabBtns[1].tabIndex, 0);
tabBtns[1].onkeydown({ key: 'End', preventDefault() {} });
assert.equal(tabPanels[2].hidden, false);
tabBtns[2].onkeydown({ key: 'Home', preventDefault() {} });
assert.equal(tabPanels[0].hidden, false);

// Verify SparkWeave 3VL Compiler presets + custom Arabic normalization
sparkBtns[0].onclick();
assert.equal(pyOut.textContent, '"[None]"');
assert.equal(sqlOut.textContent, 'NULL');
sparkBtns[1].onclick();
assert.equal(pyOut.textContent, '"[مرحبا بكم 123]"');
assert.equal(sqlOut.textContent, '"[مرحبا بكم 123]"');
sparkBtns[2].onclick();
assert.equal(pyOut.textContent, '"[اداره مدرسه امنه]"');
assert.equal(sqlOut.textContent, '"[اداره مدرسه امنه]"');
sparkCustom.value = 'أَهلًا ٢٠٢٦';
sparkCustom.oninput();
assert.equal(pyOut.textContent, '"[اهلا 2026]"');
assert.equal(sqlOut.textContent, '"[اهلا 2026]"');

// Verify TreeSHAP Explorer
assert.equal(shapGlobal.children.length, 6);
dsBtns[1].onclick();
maskSlider.value = '3';
maskSlider.oninput();
assert.equal(maskVal.textContent, '3 / 6 features kept');
assert(shapSummary.textContent.includes('NSL-KDD'));

// Verify MIZAN 0.24 Anti-Hallucination Gate
mizanBtns[2].onclick(); // 0.14 -> refused
assert.equal(mizanBadge.textContent, 'Safe Refusal');
assert.equal(mizanStages[5].className, 'refused');
mizanBtns[0].onclick(); // 0.81 -> pass
assert.equal(mizanBadge.textContent, 'Grounded Answer');
assert.equal(mizanStages[5].className, 'active');

// Verify 7-system domain gallery filter
assert.equal(projectCards.length, 7);
filterBtns[1].onclick(); // ai
assert.equal(projectCards.filter(c => !c.hidden).length, 3);
filterBtns[0].onclick(); // all
assert.equal(projectCards.filter(c => !c.hidden).length, 7);

// Check that every sculpture control has a corresponding form.
assert.deepEqual(Array.from(html.matchAll(/data-shape="(\d)"/g), m => m[1]), ['0','1','2','3']);
{
  const handlers = {};
  const control = id => ({
    dataset:{shape:String(id)}, classList:{toggle(){}},
    addEventListener(type,callback){handlers[id+type]=callback},
    setAttribute(key,value){this[key]=value}
  });
  const switches = [0,1,2,3].map(control);
  const rotate = control('motion');
  let dots = 0, scheduled, lines = 0;
  const ctx = {createRadialGradient:()=>({addColorStop(){}}),clearRect(){},
    beginPath(){},moveTo(){},lineTo(x,y){assert(Number.isFinite(x+y));lines++},stroke(){},drawImage(){},fillRect(x,y){assert(Number.isFinite(x+y)); dots++}};
  const stage = {getContext:()=>ctx,addEventListener(){},width:400,height:400};
  const fake = {querySelector:id=>id==='#stage'?stage:rotate,
    querySelectorAll:()=>switches,createElement:()=>stage,addEventListener(){}};
  class Observer {observe(){}}
  vm.runInNewContext(fs.readFileSync('sculpture.js','utf8'),{
    document:fake,matchMedia:()=>({matches:true,addEventListener(){}}),
    requestAnimationFrame:fn=>{scheduled=fn;return 1},
    ResizeObserver:Observer,IntersectionObserver:Observer
  });
  assert.equal(rotate.textContent,'Rotate');
  switches.forEach((button,i)=>{
    handlers[i+'click'](); dots=lines=0;scheduled(100+i);
    assert(dots>=500 && lines>3200);assert.equal(button['aria-pressed'],'true');
  });
  handlers.motionclick();assert.equal(rotate.textContent,'Pause');
  handlers.motionclick();assert.equal(rotate.textContent,'Rotate');
}
cmdOpen.onclick();
assert.equal(palette.open, true);
// Ctrl+K while already open must toggle closed instead of throwing InvalidStateError
docListeners.keydown.forEach(fn => fn({ ctrlKey: true, key: 'k', preventDefault() {} }));
assert.equal(palette.open, false);
docListeners.keydown.forEach(fn => fn({ ctrlKey: true, key: 'k', preventDefault() {} }));
assert.equal(palette.open, true);
let escPrevented = false;
docListeners.keydown.forEach(fn => fn({ key: 'Escape', preventDefault() { escPrevented = true; } }));
assert.equal(palette.open, false);
assert.equal(escPrevented, true, 'Escape in palette must call preventDefault to avoid closing stacked dialogs');
cmdOpen.onclick();
assert.equal(palette.open, true);
cmdLinks[0].onclick();
assert.equal(palette.open, false);
assert.equal(tabPanels[1].hidden, false);

// Security, accuracy & hygiene invariants
const atlasHtml = fs.readFileSync('atlas/index.html', 'utf8');
assert(atlasHtml.includes('Content-Security-Policy'), 'atlas/index.html missing CSP');
assert(!atlasHtml.includes('AI & Data'), 'atlas/index.html has unescaped ampersand');
assert(!html.includes('765-entry'), 'stale 765-entry manifest count in index.html');
assert(html.includes('469-entry'), 'missing 469-entry manifest count in index.html');
assert(html.includes('٠١٢٣٤٥٦٧٨٩'), 'displayed Spark SQL missing Arabic-Indic digit translation');
assert(!html.includes('role="listbox"'), 'invalid ARIA listbox role on link list');
assert(!fs.readFileSync('atlas/app.js', 'utf8').includes('innerHTML'), 'innerHTML found in atlas/app.js');
assert(!fs.readFileSync('main.js', 'utf8').includes('innerHTML'), 'innerHTML found in main.js');
for (const req of ['LICENSE', '404.html', 'robots.txt', 'sitemap.xml', '.nojekyll']) {
  assert(fs.existsSync(req), 'Missing hygiene file: ' + req);
}

console.log('Workbench (SparkWeave, TreeSHAP, MIZAN), 59-cell matrix, 3D controls, 7-system filter, security invariants, and Ctrl+K palette passed.');

// 3. Verify 40-record learning archive (library.js)
const rows = [...html.matchAll(/<li data-kind="(\w+)">(.+?)<\/li>/g)].map(([, kind, textContent]) => ({ dataset: { kind }, textContent }));
assert.equal(rows.length, 40);
const controls = { records: { children: rows }, find: { value: '' }, kind: { value: '' }, tools: {}, total: {}, expand: { setAttribute() {} } };
vm.runInNewContext(fs.readFileSync('library.js', 'utf8'), { document: { getElementById: id => controls[id] } });
const visible = () => rows.filter(r => !r.hidden).length;
assert.equal(visible(), 6);
controls.expand.onclick();
assert.equal(visible(), 40);
for (const [kind, n] of [['Course', 20], ['Project', 18], ['Track', 2]]) {
  controls.kind.value = kind; controls.kind.onchange(); controls.expand.onclick();
  assert.equal(visible(), n);
}
controls.kind.value = ''; controls.kind.onchange();
controls.find.value = 'project'; controls.find.oninput();
assert.equal(visible(), 0, 'badge text <small>Project</small> should not match title search');
controls.find.value = 'deep learning'; controls.find.oninput(); assert(visible() >= 1);
controls.find.value = 'no such title'; controls.find.oninput(); assert.equal(visible(), 0);
console.log('Archive counts, filters, search, empty state and asset paths passed.');
