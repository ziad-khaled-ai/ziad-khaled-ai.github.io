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
  const stars=Array.from({length:620},()=>[random()-.5,random()-.5,random(),random()]);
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
  function paint(){
    const night=!city||document.body.classList.contains('night');
    const progress=city?Number(getComputedStyle(document.body).getPropertyValue('--story')):0;
    const scale=Math.min(w,h*1.5);
    const ox=w*(.5-(w>739?.23:0)*progress)+x*24;
    const oy=h*(city?.56:.53)+y*16;
    const tone=night?(city?'100,218,247':'124,207,185'):'44,81,84';
    const signal=night?'196,255,118':'189,58,20';
    const ink=(a,col=tone)=>'rgba('+col+','+a+')';
    const time=clock+travel*.95;
    c.clearRect(0,0,w,h);
    c.save();
    c.translate(ox,oy);
    const tilt=.09*sin(time*.13)+x*.045;
    c.rotate(tilt);
    // Perspective star field. Wrap at the near plane.
    for(const [sx,sy,z,phase] of stars){
      const depth=.25+((z+10-clock*.009-travel*.032)%1+1)%1;
      const px=(sx*w*1.42+x*19)/depth,py=(sy*h*1.48+y*13)/depth;
      const r=(.46+phase*.95)/depth;
      if(Math.abs(px)>w||Math.abs(py)>h)continue;
      c.fillStyle=ink((.22+.17*sin(phase*33+time*.72))*(night?1:.65),phase>.86?signal:tone);
      c.fillRect(px,py,r,r);
    }
    // Distant contour lines rise either side of a valley, then pass below the camera.
    const rows=w<680?31:49;
    const cols=w<680?62:98;
    const near=1.05,far=6.1;
    const phase=(clock*.32+travel*3)%1;
    const horizon=h*(city?-.11:-.16);
    const ridge=(u,z)=>.28*sin(u*3.7+z*1.35+time*.18)+.19*cos(u*7.1-z*.88)+.09*sin(u*13+z*2.1);
    for(let j=rows-1;j>=0;j--){
      const q=(j+1-phase)/rows,z=near+q*(far-near);
      const f=scale/z;
      const gain=Math.min(1,q*6,(1-q)*8);
      c.beginPath();
      for(let k=0;k<=cols;k++){
        const u=(k/cols-.5)*6.8+x*.01;
        const side=Math.min(1,Math.abs(u)*.97);
        const height=side*(.75+ridge(u,z))-.15;
        const px=u*f*(w<h?1.24:1.6);
        const py=horizon+(1.05-height)*f*(w<h?1.35:.86)+h*.075;
        c.lineTo(px,py);
        if((k+3*j)%19===0){
          c.fillStyle=ink(.64*gain,signal);
          c.fillRect(px-1,py-1,2,2);
        }
      }
      c.lineWidth=.65+(.6*(1-q));
      c.strokeStyle=ink(gain*(city?.35:.21)*(1-q*.53));
      c.stroke();
    }
    // Inclined elliptical tracks with moving registration marks.
    if(city){
      for(let i=0;i<3;i++){
        const radius=scale*(.45+i*.106)*(1+progress*.22);
        const a=time*(.105+i*.034)+i*2.2;
        const ry=radius*(.37+i*.033);
        c.save();c.rotate((i-1)*.19);
        c.beginPath();c.ellipse(0,0,radius,ry,0,0,PI*2);
        c.strokeStyle=ink(.20);c.lineWidth=.8;c.stroke();
        for(let n=0;n<2;n++){
          let p=a+n*PI;
          c.beginPath();c.ellipse(0,0,radius,ry,0,p-.23,p);
          c.strokeStyle=ink(.48,i===1?signal:tone);c.lineWidth=1.25;c.stroke();
          c.beginPath();c.arc(cos(p)*radius,sin(p)*ry,2.6,0,PI*2);
          c.fillStyle=ink(.96,i===1?signal:tone);c.fill()
        }
        c.restore();
      }
    }
    c.restore();
  }
  function tick(now){
    if(document.hidden||portal?.open||document.body.hasAttribute('data-sleep'))return;
    const still=paused||reduced.matches;
    if(still||now-last>=(w<680?40:32)){
      if(last&&!still)clock+=Math.min(80,now-last)*.001;
      last=now;
      x+=(dx-x)*.07;y+=(dy-y)*.07;travel+=(scroll-travel)*.09;
      paint();
    }
    if(!still)raf=requestAnimationFrame(tick);
  }
  function restart(){cancelAnimationFrame(raf);last=0;raf=requestAnimationFrame(tick)}
  function resize(){
    w=innerWidth;h=innerHeight;
    const ratio=Math.min(devicePixelRatio,1.3,1800/Math.max(w,h));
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