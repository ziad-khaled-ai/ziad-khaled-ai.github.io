let embedded=false;
if(parent!==window&&location.protocol!=='file:'&&location.origin!=='null'){
 try{embedded=parent.location.origin===location.origin}catch{}
}
const $=s=>document.querySelector(s),world=$('#world'),dir=$('#directory'),article=$('article'),current=$('#current'),mapBtn=$('#map'),listBtn=$('#list');
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const SVG_NS='http://www.w3.org/2000/svg';
function makeThemeIcon(kind){
 const svg=document.createElementNS(SVG_NS,'svg');
 svg.setAttribute('viewBox','0 0 20 20');
 svg.setAttribute('width',kind==='sun'?'18':'17');
 svg.setAttribute('height',kind==='sun'?'18':'17');
 svg.setAttribute('fill','none');
 svg.setAttribute('stroke','currentColor');
 svg.setAttribute('stroke-width','1.8');
 svg.setAttribute('stroke-linecap','round');
 if(kind==='moon')svg.setAttribute('stroke-linejoin','round');
 svg.setAttribute('aria-hidden','true');
 if(kind==='sun'){
  const c=document.createElementNS(SVG_NS,'circle');
  c.setAttribute('cx','10');c.setAttribute('cy','10');c.setAttribute('r','3.6');
  const p=document.createElementNS(SVG_NS,'path');
  p.setAttribute('d','M10 2.2v2.1M10 15.7v2.1M2.2 10h2.1M15.7 10h2.1M4.5 4.5l1.5 1.5M14 14l1.5 1.5M15.5 4.5 14 6M6 14l-1.5 1.5');
  svg.append(c,p);
 }else{
  const p=document.createElementNS(SVG_NS,'path');
  p.setAttribute('d','M15.4 12.6A6.5 6.5 0 0 1 7.4 4.6a6.5 6.5 0 1 0 8 8Z');
  svg.append(p);
 }
 return svg;
}
let blockUntil=0,active=1,t=0,frame=0,mode='city',down,origin='city',loaded;
const pins=projects.map(([name,place],i)=>{
 const pin=el('button','pin');pin.setAttribute('aria-label',name);
 pin.append(el('span','',num(i)),el('strong','',name));
 pin.onfocus=()=>select(i);pin.onclick=e=>{if(!e.detail||performance.now()>blockUntil)openCase(i)};$('#pins').append(pin);
 const row=el('button');
 row.append(el('small','',num(i)),document.createTextNode(name),el('em','',place),document.createTextNode('↗'));
 row.onclick=()=>openCase(i);dir.append(row);return pin
});
function render(){
 document.body.dataset.active=String(active);
 window.dispatchEvent(new CustomEvent('atlas-select',{detail:active}));
 draw(active,t);
 pins.forEach((p,i)=>{let [x,y,h]=lots[i];if(!window.atlas3D){p.style.left=ox+scale*x+'px';p.style.top=oy+scale*(y-h-13)+'px'}p.classList.toggle('chosen',active===i)});
 current.replaceChildren(el('small','',num(active)+' / 07'),document.createTextNode(projects[active][0]+(mode==='case'?'':' ↗')));
}
function select(i){if(mode==='city'&&i!==active){active=i;render()}}
function move(end){
 cancelAnimationFrame(frame);let from=t,start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.abs(end-t)*1240;
 let elapsed=0,previous=start;
 function step(now){elapsed+=Math.max(0,Math.min(108,now-previous));previous=now;let u=duration?Math.min(1,elapsed/duration):1;t=from+(end-from)*u*u*u*(10-15*u+6*u*u);
 draw(active,t);if(u<1)frame=requestAnimationFrame(step);else{render();world.inert=mode!=='city';document.body.classList.remove('moving')}}
 document.body.classList.add('moving');world.inert=true;step(start)
}
const slugs=['sparkweave','classroom','mizan','byd','simulation','ontology','prova'];
function view(v){
 if(embedded)parent.postMessage({atlas:v==='case'?slugs[active]:v==='list'?'index':'city'},location.origin);
 else if(location.protocol!=='file:'){
 const hash=v==='case'?'#'+slugs[active]:v==='list'?'#index':'';
 if(location.hash!==hash)history.replaceState(null,'',location.pathname+location.search+hash)
 }
 $('#finder').hidden=v!=='list';
 mode=v;document.body.dataset.view=v;dir.hidden=v!=='list';article.hidden=v!=='case';world.inert=v!=='city';
 mapBtn.setAttribute('aria-pressed',v==='city');listBtn.setAttribute('aria-pressed',v==='list');
 current.disabled=v==='case';document.title=(v==='case'?projects[active][0]+' — ':'')+'Ziad Khaled · ATLAS';
}
function openCase(i){
 document.body.classList.remove('exterior');
 if(mode!=='case')origin=mode;
 active=i;let [name,place,title,q,a,b,tech]=projects[i];
 view('case');
 const backBtn=el('button','back','← Back to '+(origin==='list'?'index':'city'));
 backBtn.onclick=back;
 const compare=el('button','inspect','Show exterior');
 compare.onclick=()=>{
  const update=()=>{
    const outside=document.body.classList.toggle('exterior');
    compare.textContent=outside?'Show interior':'Show exterior';
    render()
  };
  if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(update);
  else update()
 };
 const label=el('div','label');
 label.append(el('b'),document.createTextNode(num(i)+' / '+place.toUpperCase()));
 const link=el('a','detail-link',i===0||i===4?'Read the research in SYNAPSE ↗':'Read the full case study in SYNAPSE ↗');
 link.href='../index.html#'+(i===0?'work':i===4?'tree-shap':'case/'+slugs[i]);
 const copy=el('button','copy','Copy link');
 copy.onclick=async()=>{
  const url='https://ziad-khaled-ai.github.io/?atlas='+slugs[i];
  try{await navigator.clipboard.writeText(url);copy.textContent='Link copied'}
  catch{const field=el('input');field.value=url;field.readOnly=true;field.setAttribute('aria-label','Project link');copy.replaceWith(field);field.select()}
 };
 article.replaceChildren(backBtn,compare,label,el('h2','',name),el('em','',title),el('h3','',q),el('p','',a),el('p','',b),el('div','tech',tech),link,copy);
 article.scrollTop=0;article.focus({preventScroll:true});
 if(window.atlas3D){if(t===1)render();else move(1);return}
 if(!loaded)loaded=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src='buildings/interior.js';script.onload=resolve;script.onerror=()=>{loaded=null;reject(new Error('Failed to load interior.js'))};document.head.append(script)});
 loaded.then(()=>{if(mode!=='case'||active!==i)return;if(!tiles[i][3])tiles[i][3]=layer(interior,i);if(t===1){render()}else move(1)}).catch(()=>{if(mode!=='case'||active!==i)return;if(t===1)render();else move(1)})
}
function home(){view('city');move(0);mapBtn.focus()}
function indexView(){document.body.classList.remove("moving");view('list');cancelAnimationFrame(frame);t=0;render();filterProjects();query.focus({preventScroll:true})}
function back(){if(mode==='case'&&origin==='list')indexView();else home()}
function cycle(n){
 const i=(active+n+7)%7;
 if(mode!=='case')return select(i);
 if(t===1&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   document.startViewTransition(()=>openCase(i))
 }else openCase(i)
}
mapBtn.onclick=home;listBtn.onclick=indexView;
$('#prev').onclick=()=>cycle(-1);$('#next').onclick=()=>cycle(1);current.onclick=()=>openCase(active);
function hit(e){
 let p=e.target.closest('.pin');if(p)return pins.indexOf(p);
 if(window.atlas3D)return atlas3D.pick(e.clientX,e.clientY);
 let x=(e.clientX-ox)/scale,y=(e.clientY-oy)/scale;
 return [6,5,4,1,3,2,0].find(i=>{let [u,v,h]=lots[i];return Math.abs(x-u)/118+Math.max(0,y-v,v-h*.87-y)/58<1})
}
world.onpointermove=e=>{if(e.pointerType==='touch'||world.inert)return;
 if(down&&window.atlas3D&&Math.abs(e.clientX-down[0])>6){atlas3D.orbit(down[2]+(e.clientX-down[0])*.0014);render();return}
 let i=hit(e);world.style.cursor=i==null?'':'pointer';if(i!=null)select(i)};
world.onpointerdown=e=>{down=[e.clientX,e.clientY,window.atlas3D?.spin||0];if(e.pointerType==="mouse"&&!e.target.closest(".pin"))world.setPointerCapture(e.pointerId)};
world.onpointercancel=()=>down=null;
world.onpointerup=e=>{if(!down||world.inert)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];down=null;
 if(e.pointerType!=="mouse"&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)){blockUntil=performance.now()+480;e.preventDefault();cycle(dx<0?1:-1);return}
 if(Math.hypot(dx,dy)<12&&!e.target.closest('.pin')){let i=hit(e);if(i!=null)openCase(i)}};
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.target?.tagName==='INPUT'&&e.key!=='Escape')return;
 if(e.key==='/'){e.preventDefault();indexView();query.select();return}
 if(/^[1-7]$/.test(e.key)){openCase(Number(e.key)-1);return}
 if(e.key==='Escape'&&mode==='list'&&query.value){e.preventDefault();query.value='';filterProjects();return}
 if(e.key==='Escape'){e.preventDefault();if(mode==='city'&&embedded)parent.postMessage({atlas:'close'},location.origin);else back()}if(mode!=='list'&&['ArrowLeft','ArrowRight'].includes(e.key)){cycle(e.key==='ArrowLeft'?-1:1);if(mode==='city'&&!world.inert)pins[active].focus()}});
const query=$('#query');
 function filterProjects(){
   let count=0;
   const words=query.value.toLowerCase().trim().split(/\s+/);
   projects.forEach((project,i)=>{
     const text=project.join(' ').toLowerCase();
     const match=words.every(word=>text.includes(word));
     dir.children[i].hidden=!match;if(match)count++
   });
   $('#matches').textContent=count?count+' / 7':'No matches';
   dir.scrollTop=0
 }
 query.oninput=filterProjects;
 query.onkeydown=e=>{
   const first=dir.querySelector('button:not([hidden])');
   if(e.key==='Enter')first?.click();
   if(e.key==='ArrowDown'){e.preventDefault();first?.focus()}
 };
 $('#lens').onclick=e=>{
   const action=e.target.dataset.move,cam=window.atlas3D;
   if(!action||!cam)return;
   if(action==='reset'){cam.orbit(0);cam.zoom(0)}
   else if(action==='left'||action==='right')cam.orbit(cam.spin+(action==='left'?-.11:.11));
   else cam.zoom(action==='in'?.09:-.09);
   render()
 };
 world.addEventListener('wheel',e=>{
   const cam=window.atlas3D;
   if(mode!=='city'||!cam||world.inert)return;
   e.preventDefault();
   cam.zoom(e.deltaY<0?.06:-.06);
   render()
 },{passive:false});
 function route(){
 const i=slugs.indexOf(location.hash.slice(1));
 if(i>=0){active=i;render();openCase(i)}
 else if(location.hash==='#index')indexView();
 else {view('city');t=0;render()}
}
$('#light').onclick=()=>{
 const night=document.body.classList.toggle('night');
 const label=night?'Switch to daylight':'Switch to night';
 $('#light').replaceChildren(makeThemeIcon(night?'sun':'moon'));$('#light').title=label;$('#light').setAttribute('aria-label',label);
 document.querySelector('meta[name=theme-color]').content=night?'#08131c':'#e9e5dc';render()
};
if(embedded){
 document.body.classList.add('integrated');
 $('.synapse').textContent='← Back';
 document.addEventListener('click',e=>{
 const link=e.target.closest('a');if(!link)return;
 e.preventDefault();
 if(link.matches('.brand'))home();
 else parent.postMessage({atlas:link.matches('.detail-link')?'go':'close',hash:link.hash},location.origin)
 })
}
if(embedded){
 document.body.setAttribute('data-sleep','');
 window.addEventListener('message',e=>{
   if(location.origin==='null'||e.source!==parent||e.origin!==location.origin)return;
   const route=e.data?.cityRoute;
   if(route==='sleep'){document.body.setAttribute('data-sleep','');return}
   document.body.removeAttribute('data-sleep');
   if(mode==='city'&&route==='city'&&!t)return;
   cancelAnimationFrame(frame);document.body.classList.remove('moving');
   t=0;view('city');render();
   if(route==='index')indexView();
   const i=slugs.indexOf(route);
   if(i>=0)openCase(i);
 });
 window.addEventListener('load',()=>requestAnimationFrame(()=>parent.postMessage({atlas:'ready'},location.origin)))
}
window.onresize=render;window.addEventListener('hashchange',route);route()
