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
  const rows = compact ? 168 : 288, cols = compact ? 24 : 32;
  const count = rows * cols;
  let seed = 47;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  const center = t => {
    const r = .61 + .235*cos(3*t);
    return [r*cos(2*t),r*sin(2*t),.365*sin(3*t)];
  };
  const unit = v => { const length = hypot(...v); return v.map(x => x/length); };
  const shapes = Array.from({length:4}, () => new Float32Array(count*3));
  const towers = Array.from({length:121}, (_,i) => {
    const x = (i%11-5)*.116, z = (Math.floor(i/11)-5)*.116;
    return [x,z,.08+(.16+.85*random())*Math.exp(-3.7*(x*x+z*z))];
  });
  for (let row=0; row<rows; row++) {
    const t = row*tau/rows, p = center(t);
    const tangent = unit(center(t+.001).map((a,k) => a-p[k]));
    const normal = unit(cross(tangent,[0,0,1])), side = cross(tangent,normal);
    for (let j=0; j<cols; j++) {
      const i = row*cols+j, offset = i*3;
      const a = tau*j/cols + t*4;
      const radius = .14+.023*cos(6*a-9*t);
      shapes[0].set(p.map((v,k)=>v+radius*(cos(a)*normal[k]+sin(a)*side[k])), offset);
      // Latitude bands and three inclined orbital tracks.
      const lat = PI*((j+.5)/(cols-3)-.5);
      const tilt = (j-cols+2)*.76+.28;
      shapes[1].set(j<cols-3
        ? [.735*cos(lat)*cos(t),.735*sin(lat),.735*cos(lat)*sin(t)]
        : [.98*cos(t),.98*sin(t)*sin(tilt),.98*sin(t)*cos(tilt)],offset);
      const [x,z,h] = towers[i%121];
      const s = Math.floor(i/121), edge = s%4;
      const dx = edge<2 ? -.044 : .044, dz = edge%2 ? -.044 : .044;
      const roof = s<8;
      shapes[2].set([x+(roof && s<4 ? random()*.088-.044 : dx),
        .39-h*(roof?1:random()),z+(roof && s>=4 ? random()*.088-.044 : dz)],offset);
      const rung = j<6;
      const u = (rung ? Math.round(row*33/(rows-1))/33 : row/(rows-1))*2-1;
      const angle = u*2.55*PI, r = (.64-.30*u*u)*(rung ? random()*2-1 : (j%2?1:-1));
      const d = rung ? 0 : .064;
      shapes[3].set([r*cos(angle)+d*cos(a),u*.84+d*sin(a),r*sin(angle)+d*sin(a*2)],offset);
    }
  }
  const colors = ['#91ffdf','#a9acff','#d8fffb','#ffca91'];
  const glows = colors.map(color => {
    const el = document.createElement('canvas');
    el.width = el.height = 48;
    const c = el.getContext('2d'), g = c.createRadialGradient(24,24,0,24,24,24);
    g.addColorStop(0,'white'); g.addColorStop(.12,color);
    g.addColorStop(.3,color+'58'); g.addColorStop(1,color+'00');
    c.fillStyle=g; c.fillRect(0,0,48,48);
    return el;
  });
  let yaw=.32, pitch=.25, mode=0, playing=!reduced.matches, visible=true;
  let last=0, frame=0, drag=null, elapsed=0, mix=1;
  const current=shapes[0].slice(), source=current.slice();
  function draw(now) {
    frame=0;
    const dt = Math.min(.05,(now-last)/1000);
    last=now;
    if (playing && !drag) { yaw+=dt*.16; elapsed+=dt; }
    if (mix<1) {
      mix = Math.min(1,mix+dt*.85);
      const f = mix*mix*(3-2*mix);
      for (let i=0;i<current.length;i++) current[i]=source[i]+(shapes[mode][i]-source[i])*f;
    }
    const w=canvas.width, h=canvas.height, scale=Math.min(w,h)*.444;
    const cy=cos(yaw), sy=sin(yaw), cx=cos(pitch), sx=sin(pitch);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<count;i++) {
      const n=i*3, x=current[n], y=current[n+1], z=current[n+2];
      const rz=x*sy+z*cy, depth=rz*cx+y*sx, perspective=4/(4-depth);
      const px=w*.5+(x*cy-z*sy)*scale*perspective;
      const py=h*.5+(y*cx-rz*sx)*scale*perspective;
      const light=(depth+1)*.5, hot=i%97===0;
      const shade=hot?3:i%13===0?2:(x+.5*y+.25*sin(i*.04)>0?0:1);
      const size=Math.max(1,scale*(compact?.0078:.006)*perspective*(.74+light));
      ctx.globalAlpha=Math.min(1,.16+.79*light*light+(i%7===0?.16:0));
      if(hot || i%23===0) {
        const r=size*(hot ? 5+1.5*sin(elapsed*2+i) : 3);
        ctx.drawImage(glows[shade],px-r,py-r,2*r,2*r);
      } else {
        ctx.fillStyle=colors[shade]; ctx.fillRect(px-size/2,py-size/2,size,size);
      }
    }
    ctx.globalAlpha=1;
    if ((playing && !drag) || mix<1) schedule();
  }
  function schedule() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function choose(index) {
    if (index!==mode && shapes[index]) {
      source.set(current); mode=index;
      mix=playing && !reduced.matches ? 0 : 1;
      if (mix===1) current.set(shapes[mode]);
      if (index===2) { pitch=-.49; yaw=.72; }
      else pitch=.25;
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
    if (!playing && mix<1) { mix=1; current.set(shapes[mode]); }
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
    if (!drag || drag.pointerId!==e.pointerId) return;
    yaw+=(e.clientX-drag.clientX)*.009; pitch+=(e.clientY-drag.clientY)*.009;
    drag=e; schedule();
  });
  canvas.addEventListener('lostpointercapture',()=>{ drag=null; schedule(); });
  new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    schedule();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; schedule(); }).observe(canvas);
  document.addEventListener('visibilitychange',schedule);
  choose(0); setPlaying(playing);
})();
