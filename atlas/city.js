const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const lots=[[-126,-82,120],[0,40,67],[126,-82,91],[-252,40,47],[252,40,68],[-126,162,53],[126,162,49]];
const ivory=['#fffcf3','#d3cfc3','#adafa8'], metal=['#e1e2dc','#9b9f99','#707975'],glass=['#acc1be','#607979','#314548'],ink=['#596467','#354244','#182729'],fire=['#ff8650','#ed4c22','#bd3715'];
let c;
function poly(points,color,edge){
 c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill();
 if(edge){c.strokeStyle=edge;c.lineWidth=.45;c.stroke()}
}
const P=(x,z,h)=>[(x-z)*.93,(x+z)*.45-h];
function box(x,z,h,w,d,t,p=ivory){
 const pt=(a,b,k)=>P(x+a*w/2,z+b*d/2,h+k*t);
 const a=pt(-1,1,1),b=pt(1,1,1),e=pt(1,-1,1);
 poly([a,b,pt(1,1,0),pt(-1,1,0)],p[1]);
 poly([b,e,pt(1,-1,0),pt(1,1,0)],p[2]);
 poly([a,b,e,pt(-1,-1,1)],p[0],'#ffffff50')
}
function drum(x,z,h,r,t,p=ivory){
 let [u,v]=P(x,z,h);
 let g=c.createLinearGradient(u-r,0,u+r,0);g.addColorStop(0,p[0]);g.addColorStop(.48,p[1]);g.addColorStop(1,p[2]);
 for(let i=0;i<2;i++){c.beginPath();c.ellipse(u,v-i*t,r,r*.484,0,0,7);c.fillStyle=i?p[0]:g;c.fill();if(!i)c.fillRect(u-r,v-t,2*r,t)}
}
function tree(x,z,h){
 box(x,z,1,1.7,1.7,h*.5,ink);
 let [u,v]=P(x,z,h*.76),r=h*.32;
 let g=c.createRadialGradient(u-r*.45,v-r*.6,0,u,v,r*1.35);
 g.addColorStop(0,'#cbd0ac');g.addColorStop(.53,'#8e9a7e');g.addColorStop(1,'#526253');
 c.beginPath();c.ellipse(u,v,r,h*.48,0,0,7);c.fillStyle=g;c.fill()
}
function base(i){
 box(0,0,-23,121,121,10,metal);box(0,0,-14,128,128,10);box(0,0,-4,130,130,4);
 for(let k=-52;k<58;k+=13){box(k,65,-10,1,1,6,metal);box(65,k,-10,1,1,6,metal)}
 for(let k=-60;k<=60;k+=20){
 poly([P(-64,k,0),P(64,k,0),P(64,k+.5,0),P(-64,k+.5,0)],'#bcb9ad66');
 poly([P(k,-64,0),P(k,64,0),P(k+.5,64,0),P(k+.5,-64,0)],'#bcb9ad66')
 }
 for(let j=0;j<5;j++)tree(-55,-43+j*21,13+(j*13+i)%12);
 poly([P(-45,-42,0),P(53,-52,0),P(62,25,0),P(39,43,0),P(-42,43,0)],'#49483742');
 box(0,0,0,92,86,4);
 for(let j=0;j<4;j++)box(0,49-j*2,0,33,3,j+1,metal);
}
function shell(i){
 if(i===0){
 for(let j=0;j<3;j++){
 let x=(j-1)*29,t=[72,116,87][j];
 box(x,0,4,25,70,t,glass);
 for(let k=-32;k<=32;k+=5)box(x+13,k,4,1.5,2,t,metal);
 for(let k=-11;k<13;k+=5)box(x+k,36,4,2,2,t);
 box(x,0,t+4,27,72,3);box(x,0,t+7,17,39,3,metal);
 for(let k=-12;k<=12;k+=12)drum(x,k,t+10,5,1,ink)
 }return}
 if(i===4){
 for(let t=4;t<53;t+=12){drum(0,0,t,48,10,glass);drum(0,0,t+10,51,3)}
 drum(0,0,53,51,5);drum(0,0,58,38,2,metal);drum(0,0,60,31,2,ink);drum(0,0,62,23,4);drum(0,0,66,8,2,fire);return}
 if(i===5){
 for(let j=0;j<6;j++){
 let x=(j%2)*40-20,z=Math.floor(j/2)*27-27,t=[45,62,35,49,27,37][j];
 box(x,z,4,35,22,t,ivory);for(let q=6;q<t;q+=6)box(x,z,q,36,23,2,glass)
 }return}
 let n=[0,3,5,2,0,0,2][i],h=4;
 for(let f=0;f<n;f++){
 let w=i===2?84-f*7:82,d=i===2?74-f*6:69;
 box(0,0,h,w,d,14,glass);
 for(let j=-.45;j<.5;j+=.09){box(j*w,d/2,h,i===1?3:1,2,14,ivory);box(w/2,j*d,h,2,1.5,14,metal)}
 h+=14;box(0,0,h,w+9,d+9,i===3?3:4,f===0&&i===3?fire:ivory);h+=4
 }
 if(i===1){
 for(let j=-40;j<=40;j+=10)box(j,39,4,3,4,h-4);
 }
}
function roof(){let h=58;
 box(0,0,h,96,85,4);box(0,0,h+4,62,51,2,metal);
 for(let j=-20;j<=20;j+=10)box(j,0,h+6,8,43,2,glass);
 box(36,31,h+4,1,1,26,ink);box(44,31,h+21,16,1,9,fire)
 }
function finish(i,h){if(i===6){for(let j=-25;j<=25;j+=25){drum(j,0,h,13,14,metal);drum(j,0,h+14,11,3);drum(j,0,h+17,6,2,ink)}}
 else if(i===3){for(let j=-30;j<=30;j+=10)box(j,0,h,6,60,2,metal);
 box(5,53,2,24,10,5,fire);box(5,53,7,13,9,4,glass);for(let j of [-3,12])drum(j,58,1,2,3,ink)}
 else {box(0,0,h,40,34,4,metal);box(0,0,h+4,34,27,1,glass)}
}
const bodyModel=shell;
function model(i){bodyModel(i);if([2,3,6].includes(i))finish(i,i===2?94:40)}
function front(i){
 for(let j=0;j<3;j++){tree(-46+j*9,54,13+j*3);tree(53,-40+j*12,16+j*2)}
 box(52,36,0,3,15,10,ink);box(52,36,10,3,15,2,fire);
 for(let j=0;j<3;j++){let x=26+j*5;drum(x,54,0,1.6,6,ink);drum(x,54,6,1.6,2,ivory)}
}
function layer(fn,i){
 let el=document.createElement('canvas'),r=innerWidth<700?1.75:3;
 el.width=260*r;el.height=290*r;c=el.getContext('2d');c.scale(r,r);c.translate(130,195);fn(i);return el
}
const tiles=lots.map((_,i)=>[base,model,front].map(fn=>layer(fn,i)));
const campusRoof=layer(roof,1);
let scale,ox,oy;
function draw(active,t){
 document.body.style.setProperty('--overview',Math.max(0,1-t*6));
 document.body.style.setProperty('--story',Math.max(0,(t-.82)/.18));
 window.__atlasCamera={active,t,spin:window.atlas3D?.spin||0,zoom:window.atlas3D?.zoomLevel||1};
 window.dispatchEvent(new CustomEvent('atlas-camera'));
 if(window.atlas3D)return atlas3D.draw(active,t);
 const night=document.body.classList.contains('night');
 const W=innerWidth,H=innerHeight,m=W<740&&!(W>H&&H<=540),r=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(W*r)||canvas.height!==Math.round(H*r)){canvas.width=Math.round(W*r);canvas.height=Math.round(H*r)}
 c=ctx;c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,W,H);
 let s=Math.min(W/(m?775:985),H/(m?830:865)),[ax,ay]=lots[active];
 scale=s+(Math.min(W/(m?330:545),H/(m?630:400))-s)*t;
 ox=W*.5+(W*(m?0:-.235)-ax*scale)*t;oy=H*(m?.525:.535)+(H*(m?-.23:0)-ay*scale+15)*t;
 c.translate(ox,oy);c.scale(scale,scale);
 c.save();c.globalAlpha=Math.max(0,1-t*2);let g=c.createRadialGradient(0,0,15,0,0,360);g.addColorStop(0,'#493e2f59');g.addColorStop(1,'#55483900');
 c.save();c.translate(12,199);c.scale(1,.32);c.fillStyle=g;c.fillRect(-360,-360,720,720);c.restore();
 const route=[[0,1],[1,2],[0,3],[2,4],[1,5],[1,6],[3,5],[4,6]];
 for(let [a,b] of route){c.beginPath();c.moveTo(...lots[a].slice(0,2));c.lineTo(...lots[b].slice(0,2));c.lineWidth=32;c.strokeStyle=night?'#162c3a':'#a29f93';c.stroke();c.lineWidth=26;c.strokeStyle=night?'#213b4b':'#fffdf6';c.stroke();c.lineWidth=4;c.strokeStyle=[a,b].includes(active)?(night?'#bafa55':'#ed4c22'):(night?'#37596b':'#c9c7bb');c.stroke()}
 c.restore();if(t>0){c.save();c.translate(ax,ay+79);c.scale(.43,.094);c.globalAlpha=t;c.fillStyle=g;c.fillRect(-360,-360,720,720);c.restore()}
 for(let i of [0,2,3,1,4,5,6]){
 let [x,y]=lots[i],selected=i===active,cut=selected?Math.max(0,(t-.35)/.65):0;
 c.save();c.translate(x,y);c.globalAlpha=selected?1:Math.max(0,1-t*1.65);
 let paint=(k,dy=0)=>c.drawImage(tiles[i][k],-130,-195+dy,260,290);
 paint(0);
 if(selected){c.beginPath();for(let [u,v] of [[-120,0],[0,58],[120,0],[0,-58]])c.lineTo(u,v);c.closePath();c.lineWidth=2.4;c.strokeStyle=night?'#bafa55':'#ed4c22';c.stroke()}
 if(cut&&tiles[i][3])paint(3);
 c.globalAlpha*=1-cut;paint(1,-38*cut);
 if(i===1)c.drawImage(campusRoof,-130,-195-105*(selected?Math.max(0,(t-.18)/.82):0),260,290);c.globalAlpha=selected?1:Math.max(0,1-t*1.65);paint(2);c.restore()
 }
}