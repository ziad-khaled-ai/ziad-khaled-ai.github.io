// Project a common landscape through the camera on both sides of the portal.
(() => {
  const city = !!document.getElementById('world');
  const layer = document.createElement('canvas');
  layer.id='landscape';
  layer.setAttribute('aria-hidden','true');
  document.body.prepend(layer);
  const c=layer.getContext('2d',{alpha:true});
  if(!c)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI}=Math;
  let seed=241;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const stars=Array.from({length:440},()=>[random()-.5,random()-.5,random(),random()]);
  let w,h,last=0,clock=0,raf,paused=false,dx=0,dy=0,x=0,y=0,travel=0,scroll=0;
  const portal=document.querySelector('#city-page');
  const toggle=document.createElement('button');
  toggle.className='sky-switch';
  toggle.type='button';
  function label(){
    toggle.textContent=paused?'▷':'Ⅱ';
    toggle.title=paused?'Resume background motion':'Pause background motion';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.hidden=reduced.matches;
  }
  if(city) document.querySelector('#light').before(toggle);
  else document.body.append(toggle);
  toggle.onclick=()=>{paused=!paused;document.body.classList.toggle('sky-off',paused);label();restart()};
  label();
  // The ribbons share cubic control points. Depth shifts their phase and perspective.
  function ribbons(time,night,focus){
    const count=w<680?19:25;
    const span=w*1.32, rise=Math.min(h*.34,w*.35);
    const swell=sin(time*.34),drift=cos(time*.22);
    const baseline=h*(city?.605:.625)-focus*h*.08;
    const accent=night?(city?'#baff6d':'#d6ff82'):'#b4311e';
    const thread=night?(city?'#71eafa':'#96f6d3'):'#306e79';
    for(let row=0;row<count;row++){
      const f=row/(count-1),depth=f-.5;
      const angle=f*3.8+time*.24;
      const z=1/(1.18-f*.34);
      const top=baseline+depth*rise*.71+y*38*z;
      const k=rise*z;
      const offset=x*48*z+drift*14;
      const left=offset-w*.16;
      const a=top+k*(.56*cos(angle)-.22),b=top+k*(.38*sin(angle)-.42);
      const mid=top+k*(.31+.13*sin(angle+time*.16));
      const cx=w*.48+offset+span*.045*swell;
      const end=left+span;
      c.beginPath();
      c.moveTo(left,a);
      c.bezierCurveTo(left+span*.25,top-k*(1.15+.52*sin(angle)),cx-span*.26,mid+k*(.52*cos(angle)),cx,mid);
      c.bezierCurveTo(cx+span*.26,mid-k*(.52*cos(angle)),end-span*.23,top-k*(1.07+.47*cos(angle)),end,b);
      c.lineWidth=.62+.55*f;
      c.globalAlpha=(city?.27:.31)*(.48+.52*sin(f*PI));
      c.strokeStyle=row%9===0?accent:thread;c.stroke();
      if(row%5===1){
        // One short data pulse travels along each highlighted strand.
        const distance=(time*28+row*137)%(span*1.7);
        c.setLineDash([2,5,18,span*1.72]);c.lineDashOffset=-distance;
        c.strokeStyle=accent;c.globalAlpha=.85;c.lineWidth=1.65;c.stroke();
        c.setLineDash([]);
      }
    }
    c.globalAlpha=1;
  }
  let selected=1,highlight=1;
  function orbits(ox,oy,scale,time,night,focus){
    c.save();c.translate(ox,oy);
    c.rotate(-.095+.028*sin(time*.15)+x*.05);
    const radius=scale*(.442+.05*focus);
    const ry=radius*(.408+.036*cos(time*.23)+y*.04);
    const line=night?'#83e9fb':'#23667c';
    const accent=night?'#bbff60':'#e13f1a';
    for(let i=0;i<3;i++){
      const rx=radius*(1+i*.052),rz=ry*(1+i*.082);
      c.beginPath();c.ellipse(0,0,rx,rz,0,0,PI*2);
      c.strokeStyle=line;c.lineWidth=i===1?1.6:.85;c.globalAlpha=i===1?.42:.25;
      if(i===1){c.setLineDash([1,8]);c.lineDashOffset=-time*3}
      c.stroke();c.setLineDash([]);
    }
    for(let i=0;i<7;i++){
      const angle=i*PI*2/7+time*.028-.45;
      const sx=radius*cos(angle),sy=ry*sin(angle);
      c.fillStyle=i===selected?accent:line;c.globalAlpha=.93;
      c.beginPath();c.arc(sx,sy,i===selected?3.5:2,0,2*PI);c.fill();
    }
    const angle=highlight*PI*2/7+time*.028-.45;
    c.strokeStyle=accent;c.globalAlpha=.86;c.lineWidth=1.6;
    c.beginPath();c.ellipse(0,0,radius,ry,0,angle-.20,angle+.055);c.stroke();
    c.beginPath();c.arc(radius*cos(angle),ry*sin(angle),8+sin(time*2),0,2*PI);c.stroke();
    c.restore()
  }
  function paint(){
    const night=!city||document.body.classList.contains('night');
    const progress=city?(paused||reduced.matches?Number(document.body.dataset.view==='case'):Number(document.body.style.getPropertyValue('--story'))):0;
    const scale=Math.min(w,h*1.5);
    const ox=w*(.5-(w>739?.23:0)*progress)+x*16;
    const oy=h*((city?.56:.53)-(w<740?.24:.03)*progress)+y*10;
    const time=clock+travel*.87;
    c.clearRect(0,0,w,h);
    c.fillStyle=night?'#bcecf9':'#396573';
    for(let i=0;i<stars.length;i++){
      const [sx,sy,z,phase]=stars[i];
      const depth=.38+((z+10-clock*.006-travel*.021)%1+1)%1;
      const px=w*.5+(sx*w*1.5+x*18)/depth,py=h*.5+(sy*h*1.5+y*13)/depth;
      if(px<0||px>w||py<0||py>h)continue;
      const r=(.44+phase*.99)/depth;
      c.globalAlpha=(.34+.19*sin(phase*31+time*.62))*Math.min(1,(depth-.38)*6,(1.38-depth)*6);
      c.fillRect(px,py,r,r);
      if(i%17===0){
        c.fillRect(px-r*1.5,py+r*.3,r*4,.6);
        c.fillRect(px+r*.3,py-r*1.5,.6,r*4)
      }
    }
    c.globalAlpha=1;
    ribbons(time,night,progress);
    if(city)orbits(ox,oy,scale,time,night,progress);
  }
  function tick(now){
    if(document.hidden||portal?.open||document.body.hasAttribute('data-sleep'))return;
    const still=paused||reduced.matches;
    const dt=last?Math.min(64,now-last):16;
    last=now;
    if(!still)clock+=dt*.001;
    const damp=still?1:1-Math.exp(-dt/170);
    x+=(dx-x)*damp;y+=(dy-y)*damp;travel+=(scroll-travel)*damp;
    highlight+=((selected-highlight+10.5)%7-3.5)*damp;
    highlight=(highlight+7)%7;
    paint();
    if(!still)raf=requestAnimationFrame(tick)
  }
  addEventListener('atlas-select',e=>{
    selected=e.detail;
    if(paused||reduced.matches)restart()
  });
  function restart(){cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(tick)}
  function resize(){
    w=innerWidth;h=innerHeight;
    const ratio=Math.min(devicePixelRatio,1.25,Math.sqrt(970000/(w*h)));
    layer.width=w*ratio;layer.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);
    restart()
  }
  addEventListener('pointermove',e=>{
    if(paused||reduced.matches||e.pointerType==='touch')return;
    dx=e.clientX/w-.5;dy=e.clientY/h-.5
  },{passive:true});
  addEventListener('scroll',()=>{if(!paused&&!reduced.matches)scroll=scrollY/Math.max(h,1)},{passive:true});
  reduced.addEventListener('change',()=>{label();restart()});
  document.addEventListener('visibilitychange',restart);
  if(portal)new MutationObserver(restart).observe(portal,{attributes:true,attributeFilter:['open']});
  const study=document.querySelector('#case-view');
  if(study){
    function place(){
      const host=study.open?study:document.body;
      if(layer.parentNode!==host){host.prepend(layer);host.append(toggle);restart()}
    }
    new MutationObserver(place).observe(study,{attributes:true,attributeFilter:['open'],childList:true});
    place()
  }
  if(city)new MutationObserver(restart).observe(document.body,{attributes:true,attributeFilter:['class','data-view','data-sleep']});
  addEventListener('resize',resize);resize();
})();