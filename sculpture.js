(() => {
  'use strict';
  const canvas = document.querySelector('#stage');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const motion = document.querySelector('#motion');
  const buttons = [...document.querySelectorAll('[data-shape]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, sqrt, hypot} = Math;
  const tau = 2 * PI;
  const compact = matchMedia('(max-width: 760px)').matches;
  const strands = compact ? 84 : 125, steps = compact ? 40 : 54;
  const count = strands * steps;
  let seed = 47;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const shapes = Array.from({length:4}, () => new Float32Array(count*3));
  const nodes = Array.from({length:41}, (_,i)=>{
    const a=i*2.39996, z=1-2*(i+.5)/41, r=sqrt(1-z*z);
    return [r*cos(a)*.81,r*sin(a)*.81,z*.81];
  });
  const neighbors = nodes.map(p=>nodes.map((q,i)=>({i,d:hypot(...p.map((v,k)=>v-q[k]))}))
    .sort((a,b)=>a.d-b.d).slice(1,10));
  const grid = compact ? 7 : 9;
  const heights = Array.from({length:grid*grid},(_,i)=>{
    const x=i%grid-(grid-1)/2,z=Math.floor(i/grid)-(grid-1)/2;
    return .09+(.40+random()*.69)*Math.exp(-.108*(x*x+z*z));
  });
  for(let s=0;s<strands;s++){
    const ribbon=s%9, strand=s/strands-.5, jitter=random()-.5;
    const origin=s%nodes.length, dest=neighbors[origin][Math.floor(s/nodes.length)*2].i;
    const tower=s%heights.length, spacing=1.18/grid;
    const bx=(tower%grid-(grid-1)/2)*spacing, bz=(Math.floor(tower/grid)-(grid-1)/2)*spacing;
    const phase=Math.floor(s/heights.length)*PI, radius=spacing*.38;
    for(let j=0;j<steps;j++){
      const t=j/(steps-1), n=(s*steps+j)*3;
      // Nine twisting bundles emerge from a single luminous synapse.
      const a=ribbon*tau/9+.95*sin(3.7*t+.47*ribbon)+1.36*t+
        strand*(.2+.78*sin(PI*t))+.065*jitter;
      const r=.04+t*(.78+.14*cos(ribbon*3)+.13*jitter);
      const z=.29*sin(5*t+ribbon*1.4)+strand*.38;
      shapes[0].set([r*cos(a),r*sin(a),z*Math.min(1,t*4)],n);
      for(let k=0;k<3;k++) shapes[1][n+k]=nodes[origin][k]*(1-t)+nodes[dest][k]*t;
      // Each pair of paths outlines a tower's walls and roof.
      const side=Math.min(3,Math.floor(t*4)), f=t*4-side;
      const angle=phase+(side===0?0:side===3?PI:(side-1+f)*PI/2);
      const h=side===0?f:side===3?1-f:1;
      const corner=radius/Math.max(Math.abs(cos(angle)),Math.abs(sin(angle)));
      shapes[2].set([bx+corner*cos(angle),.43-h*heights[tower],bz+corner*sin(angle)],n);
      const rung=s%4===0, u=rung?2*s/strands-1:2*t-1;
      const theta=u*2.55*PI, width=(.59-.28*u*u)*(rung?2*t-1:s%2?1:-1);
      const d=rung?0:.077;
      shapes[3].set([width*cos(theta)+d*cos(s*2.4),u*.85+d*sin(s*2.4),width*sin(theta)+d*cos(s)],n);
    }
  }
  const colors=['#B9FF43','#FFFDEE','#839174','#53614D'];
  const glows=colors.slice(0,2).map(color=>{
    const el=document.createElement('canvas');
    el.width=el.height=96;
    const c=el.getContext('2d'), g=c.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#fffef2'); g.addColorStop(.08,color);
    g.addColorStop(.21,color+'62'); g.addColorStop(.53,color+'17'); g.addColorStop(1,color+'00');
    c.fillStyle=g; c.fillRect(0,0,96,96);
    return el;
  });
  let yaw=.12,pitch=.12,mode=0,playing=!reduced.matches,visible=true;
  let last=0,frame=0,drag=null,elapsed=0,mix=1,hoverX=0,hoverY=0;
  let oldYaw=yaw,oldPitch=pitch,oldFiber=1,fiber=1;
  const current=shapes[0].slice(),source=current.slice();
  const tPhase=Array.from({length:steps},(_,j)=>j*3.75/steps);
  const px=new Float32Array(steps),py=new Float32Array(steps);
  function draw(now){
    frame=0;
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    if(playing&&!drag){if(mode!==0 && mix===1) yaw+=dt*.135; elapsed+=dt;}
    if(mix<1){
      mix=Math.min(1,mix+dt*1.08);
      const f=mix*mix*(3-2*mix);
      yaw=oldYaw+((mode===2?.72:.12)-oldYaw)*f;
      pitch=oldPitch+((mode===2?-.49:.12)-oldPitch)*f;
      fiber=oldFiber+((mode===0?1:0)-oldFiber)*f;
      for(let i=0;i<current.length;i++) current[i]=source[i]+(shapes[mode][i]-source[i])*f;
    }
    const w=canvas.width,h=canvas.height,scale=Math.min(w,h)*.478;
    const yAngle=yaw+hoverX+(fiber*.26*sin(elapsed*.39)), xAngle=pitch+hoverY;
    const cy=cos(yAngle),sy=sin(yAngle),cx=cos(xAngle),sx=sin(xAngle);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
    if(fiber>0){
      ctx.globalAlpha=.53*fiber;
      ctx.drawImage(glows[0],w/2-scale*.28,h/2-scale*.28,scale*.56,scale*.56);
    }
    for(let s=0;s<strands;s++){
      const hue=s%8===0?1:s%5<2?0:s%3?2:3;
      const phase=(elapsed*(.115+.015*(s%7))+s*.618034)%1;
      let depth=0;
      ctx.beginPath();
      for(let j=0;j<steps;j++){
        const n=(s*steps+j)*3,x=current[n],y=current[n+1],z=current[n+2];
        const rz=x*sy+z*cy;
        const d=rz*cx+y*sx, perspective=scale*4/(4-d);
        const twist=fiber?fiber*(.18*sin(elapsed*.7+tPhase[j]+s%9)+elapsed*.052):0;
        const a=(x*cy-z*sy)*perspective,b=(y*cx-rz*sx)*perspective;
        const ct=cos(twist),st=sin(twist);
        px[j]=w*.5+a*ct-b*st;
        py[j]=h*.5+a*st+b*ct;
        depth+=d;
        if(j===0) ctx.moveTo(px[j],py[j]); else ctx.lineTo(px[j],py[j]);
      }
      const light=.54+.46*depth/steps;
      ctx.strokeStyle=colors[hue];
      ctx.lineWidth=Math.max(.68,scale*(s%11===0?.0038:.0021));
      ctx.globalAlpha=(.17+.72*light)*(mode===1?.56:1);
      ctx.stroke();
      ctx.fillStyle=colors[hue];
      ctx.globalAlpha=.16+.48*light;
      const dot=Math.max(1,scale*.004);
      for(let j=0;j<steps;j+=6)ctx.fillRect(px[j],py[j],dot,dot);
      if(s%2===0 || mode===1){
        const j=mode===1&&s<41?0:Math.floor(phase*(steps-1));
        const r=scale*(mode===1&&s<41?.045:.026)*(.62+light);
        ctx.globalAlpha=Math.min(1,.32+light);
        ctx.drawImage(glows[hue===1?1:0],px[j]-r,py[j]-r,2*r,2*r);
      }
    }
    ctx.globalAlpha=1;
    if((playing&&!drag)||mix<1)schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function choose(index) {
    if (index!==mode && shapes[index]) {
      oldYaw=yaw%tau;oldPitch=pitch%tau;oldFiber=fiber;
      source.set(current); mode=index;
      mix=playing && !reduced.matches ? 0 : 1;
      if (mix===1) current.set(shapes[mode]);
      if (mix===1) { pitch=index===2?-.49:.12; yaw=index===2?.72:.12; fiber=index===0?1:0; }
    }
    buttons.forEach(b=>{
      const selected=Number(b.dataset.shape)===mode;
      b.classList.toggle('active',selected);
      b.setAttribute('aria-pressed',String(selected));
    });
    schedule();
  }
  buttons.forEach(b=>b.addEventListener('click',()=>choose(Number(b.dataset.shape))));
  function setPlaying(value) {
    playing=value;
    if (!playing && mix<1) { mix=1; current.set(shapes[mode]); fiber=mode===0?1:0; pitch=mode===2?-.49:.12; yaw=mode===2?.72:.12; }
    if (motion) { motion.hidden=false; motion.textContent=playing?'Pause':'Rotate'; }
    schedule();
  }
  motion?.addEventListener('click',()=>setPlaying(!playing));
  reduced.addEventListener('change',()=>setPlaying(!reduced.matches));
  canvas.addEventListener('pointerdown',e=>{
    canvas.setPointerCapture(e.pointerId); drag=e;
    const hint=document.querySelector('#stage-hint');
    if (hint) hint.hidden=true;
  });
  canvas.addEventListener('pointermove',e=>{
    if (!drag && playing && !reduced.matches && e.pointerType==='mouse') {
      hoverX=(e.offsetX/canvas.clientWidth-.5)*.46;
      hoverY=(e.offsetY/canvas.clientHeight-.5)*.4;
    }
    if (!drag || drag.pointerId!==e.pointerId) return;
    yaw+=(e.clientX-drag.clientX)*.009; pitch+=(e.clientY-drag.clientY)*.009;
    drag=e; schedule();
  });
  canvas.addEventListener('lostpointercapture',()=>{ drag=null; schedule(); });
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,compact?1.6:1.5);
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; schedule(); }).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  choose(0); setPlaying(playing);
})();
