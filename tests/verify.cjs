const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert(html.includes('id="'+id+'"'));
const ctx={clearRect(){},beginPath(){},stroke(){},moveTo(){},lineTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y))}};
const buttons=['missing','arabic','empty'].map(value=>({dataset:{value},setAttribute(k,v){this.active=v==='true'},active:value==='missing'}));
let count=0;
const el={'#motion':{},'#grid':{append(){count++}},canvas:{getContext:()=>ctx},'#py':{},'#sql':{},'#result':{style:{}}};
const document={querySelector:s=>s==='[aria-pressed=true]'?buttons.find(b=>b.active):el[s],createElement:()=>({}),querySelectorAll:()=>buttons};
vm.runInNewContext(fs.readFileSync('main.js','utf8'),{document,matchMedia:()=>({matches:true}),cancelAnimationFrame(){},requestAnimationFrame(){return 1}});
assert.equal(count,59);
for(const [index,expected] of ['"[None]"','"[مرحبا]"','"[]"'].entries()){
 buttons[index].onclick();
 assert.equal(el['#py'].textContent,expected);
 assert.equal(el['#sql'].textContent,index?expected:'NULL');
}
assert.equal(buttons.filter(b=>b.active).length,1);
el['#motion'].onclick();assert.equal(el['#motion'].textContent,'Pause rotation');
el['#motion'].onclick();assert.equal(el['#motion'].textContent,'Start rotation');
console.log('Links, plot, geometry, motion controls and all input states passed.');
const rows = [...html.matchAll(/<li data-kind="(\w+)">(.+?)<\/li>/g)].map(([,kind,textContent])=>({dataset:{kind},textContent}));
assert.equal(rows.length,40);
const controls={records:{children:rows},find:{value:''},kind:{value:''},tools:{},total:{},expand:{setAttribute(){}}};
vm.runInNewContext(fs.readFileSync('library.js','utf8'),{document:{getElementById:id=>controls[id]}});
const visible=()=>rows.filter(r=>!r.hidden).length;
assert.equal(visible(),6);
controls.expand.onclick();assert.equal(visible(),40);
for (const [kind,n] of [['Course',20],['Project',18],['Track',2]]){
 controls.kind.value=kind;controls.kind.onchange();controls.expand.onclick();assert.equal(visible(),n);
}
controls.find.value='deep learning';controls.find.oninput();assert.equal(visible(),1);
controls.find.value='no such title';controls.find.oninput();assert.equal(visible(),0);
for(const [,src] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) if(!src.startsWith('https://')) assert(fs.existsSync(src),src);
console.log('Archive counts, filters, search, empty state and asset paths passed.');
