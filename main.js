'use strict';
const $ = selector => document.querySelector(selector);
const samples = {missing:null, arabic:'مرحبا', empty:''};
function compare(x) {
  const python = JSON.stringify('[' + (x === null ? 'None' : x) + ']');
  const sql = x === null ? 'NULL' : JSON.stringify('[' + x + ']');
  return {python,sql};
}
for (const btn of document.querySelectorAll('[data-value]')) {
  btn.onclick = () => {
    $('[aria-pressed=true]').setAttribute('aria-pressed','false');
    btn.setAttribute('aria-pressed','true');
    const {python,sql} = compare(samples[btn.dataset.value]);
    $('#py').textContent = python;
    $('#sql').textContent = sql;
    $('#result').textContent = python === sql ? 'Match. Both rules preserve the text inside brackets.' : 'Different results. One output is a string. The other is missing.';
    $('#result').style.color = python === sql ? '#57e7da' : '#ffae83';
  };
}
for(let n=0;n<59;n++) $('#grid').append(document.createElement('b'));

// Project a tubular trefoil using a local orthonormal frame.
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const {sin,cos,PI,hypot} = Math;
function center(t){
  const r=2+.87*cos(3*t);
  return [r*cos(2*t),r*sin(2*t),1.17*sin(3*t)];
}
const unit = v => v.map(x=>x/hypot(...v));
const cross = ([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const rings=Array.from({length:180},(_,i)=>{
  const t=2*PI*i/180,p=center(t),q=center(t+.001);
  const tangent=unit(q.map((x,k)=>x-p[k]));
  const normal=unit(cross(tangent,[0,0,1])),binormal=cross(tangent,normal);
  return Array.from({length:32},(_,j)=>{
    const a=2*PI*j/32;
    return p.map((x,k)=>x+.44*(normal[k]*cos(a)+binormal[k]*sin(a)));
  });
});
function draw(a){
  ctx.clearRect(0,0,960,960);
  const lines=rings.map((ring,i)=>{
    const points=ring.map(([x,y,z])=>{
      const u=x*cos(a)-y*sin(a),v=x*sin(a)+y*cos(a);
      const depth=v*.48+z*.877;
      return [480+u*131,480+(v*.877-z*.48)*131,depth];
    });
    return {points,i,z:points[0][2]};
  });
  const order=lines.slice().sort((a,b)=>a.z-b.z);
  for(const {points,i,z} of order){
    const next=lines[(i+1)%lines.length].points;
    ctx.strokeStyle=i%15===0?'#e4ffff':z>0?'#57e7da':'#91afff';
    ctx.globalAlpha=.53+.16*z;
    ctx.lineWidth=1.6;
    ctx.beginPath();
    points.forEach(([x,y],j)=>{
      ctx.lineTo(x,y);
      if(j%2===0){ctx.lineTo(next[j][0],next[j][1]);ctx.moveTo(x,y);}
    });
    ctx.lineTo(points[0][0],points[0][1]);ctx.stroke();
  }
}
let angle=.25, last=0,frame;
const motion=$('#motion'), preference=matchMedia('(prefers-reduced-motion: reduce)');
function tick(time){
  if(time-last>40){angle+=Math.min(80,time-last)*.00012;last=time;draw(angle);}
  frame=requestAnimationFrame(tick);
}
function animate(active){
  cancelAnimationFrame(frame);
  motion.textContent=active?'Pause rotation':'Start rotation';
  frame=active?requestAnimationFrame(tick):0;
}
draw(angle);motion.hidden=false;
motion.onclick=()=>animate(!frame);
preference.onchange=()=>animate(!preference.matches);
animate(!preference.matches);