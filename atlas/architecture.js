import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

function init(){
const canvas=document.createElement('canvas');
const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
if(!gl)return;
const debug=gl.getExtension('WEBGL_debug_renderer_info');
const software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
renderer.setClearColor(0,0);
renderer.shadowMap.enabled=true;
renderer.localClippingEnabled=true;
const section=new T.Plane(new T.Vector3(0,-1,0),200);
renderer.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,1,3000);
const studio=new RoomEnvironment(),baker=new T.PMREMGenerator(renderer);
scene.environment=baker.fromScene(studio,.035,1,100, {size:64}).texture;
scene.environmentIntensity=.38;
studio.dispose();baker.dispose();
const sun=new T.DirectionalLight(0xfff1dd,1.87);
sun.position.set(-340,500,320);
sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<680?1024:2048);
Object.assign(sun.shadow.camera,{left:-365,right:365,top:370,bottom:-360,near:30,far:1350});
sun.shadow.normalBias=.35;sun.shadow.bias=-.00014;
scene.add(sun,new T.HemisphereLight(0xfffbf2,0xbac0c6,.53));
const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,1,.045),cylinder=new T.CylinderGeometry(.5,.5,1,48),leaf=new T.IcosahedronGeometry(.5,1);
const white='#eeeae1',gray='#b3b8b5',black='#263539',orange='#ff531e',blue='#537982',chrome='#ccd0cd';
const mats=[new T.MeshStandardMaterial({roughness:.72}),new T.MeshStandardMaterial({metalness:.84,roughness:.28}),new T.MeshStandardMaterial({metalness:.46,roughness:.11,envMapIntensity:1.3}),new T.MeshStandardMaterial({roughness:.92,flatShading:true})];
const lights = [];
const sky = scene.children.find(o=>o.isHemisphereLight);
const rimLight = new T.DirectionalLight(0x8fe7ff,1);
rimLight.position.set(270,140,-400);scene.add(rimLight);
const pathLight=new T.MeshBasicMaterial();
mats.push(new T.MeshBasicMaterial(),pathLight);
const dome=new T.SphereGeometry(.5,32,12,0,Math.PI*2,0,Math.PI/2);
let seed=412;function rand(){return (seed=seed*16807%2147483647)/2147483647}
const stamp=document.createElement('canvas');stamp.width=stamp.height=128;
const brush=stamp.getContext('2d'),fade=brush.createRadialGradient(64,64,4,64,64,64);
fade.addColorStop(0,'#ffffff');fade.addColorStop(.44,'#ffffff9a');fade.addColorStop(1,'#ffffff00');brush.fillStyle=fade;brush.fillRect(0,0,128,128);
const shadeMap=new T.CanvasTexture(stamp),plane=new T.PlaneGeometry(1,1);
function shadow(parent,x,y,z,w,d,opacity){
 const mat=new T.MeshBasicMaterial({map:shadeMap,color:0x392e1c,transparent:true,opacity,depthWrite:false});
 const mesh=new T.Mesh(plane,mat);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.scale.set(w,d,1);parent.add(mesh);return mesh
}
function group(parent){let g=new T.Group();parent.add(g);return g}
function batch(parent,fn){
 const sets=new Map(),obj=new T.Object3D();
 function put(x,y,z,w,h,d,color=white,geo=cube,mat=0,ry=0,rz=0){
  let key=geo.id*10+mat;if(!sets.has(key))sets.set(key,{geo,mat,items:[]});
  obj.position.set(x,y+h/2,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz);obj.updateMatrix();
  sets.get(key).items.push([obj.matrix.clone(),new T.Color(color)])
 }
 fn(put);
 for(let {geo,mat,items} of sets.values()){
  const mesh=new T.InstancedMesh(geo,mats[mat],items.length);
  items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)});
  if(mat===4){lights.push(mesh);mesh.castShadow=false}
  else mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 }
}
function grove(b,x,z,h){
 b(x,0,z,1.1,h*.72,1.1,'#67523c',cylinder);
 for(let k=0;k<19;k++){
 let angle=k*2.4,r=rand()*h*.22,s=h*(.22+rand()*.24);
 b(x+r*Math.sin(angle),h*(.32+rand()*.37),z+r*Math.cos(angle),s,s*1.24,s,['#677553','#88936b','#a1aa81','#51664d'][k%4],leaf,3,angle)
 }}
function plaza(b,i){
 for(const a of [-70,70]){
 b(a,-11,0,1,1,137,'#61ddde',cube,4);
 b(0,-11,a,137,1,1,'#61ddde',cube,4)
 }
 for(const x of [-54,54])for(const z of [-54,54]){
 b(x,0,z,.8,11,.8,black);b(x,11,z,2,2,2,'#ffe7b4',cube,4)
 }
 b(0,-20,0,133,9,133,gray,round,1);b(0,-12,0,139,4,139,black);
 b(0,-9,0,144,8,144,white,round);b(0,-1.1,0,142,1,142,'#bbb9b2');
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)b(j*20.3,-.3,k*20.3,20.05,.3,20.05,['#e1dfd5','#eceae2','#e8e6dc'][Math.floor(rand()*3)]);
 for(let side of [-1,1]){
 for(let v of [-47,-25,29,51])grove(b,side*61,v,12+rand()*11);
 for(let n=0;n<4;n++)b(side*(26+n*5),0,58,1,4,1,black,cylinder,1);
 b(side*42,0,60,11,2,3,'#a47a53');
 }
 b(0,0,0,101,3,95,white,round);for(let j=0;j<4;j++)b(0,0,54-j*2,33,.8*(j+1),2,white);
 b(49,0,51,3,11,6,black);b(49,11,51,3,1,6,orange)
}
function facade(b,x,y,z,w,h,d,pitch=6){
 b(x,y,z,w,h,d,blue,cube,2);
 for(let floor=4;floor<h-2;floor+=5){
   for(let a=-w/2+pitch/2;a<w/2;a+=pitch)
    if(Math.sin(a*21+y+floor*7)>.23)b(x+a,y+floor,z+d/2+.15,pitch*.68,2.45,.2,a>0?'#ffe1a2':'#95f5ed',cube,4);
   for(let a=-d/2+pitch/2;a<d/2;a+=pitch)
    if(Math.cos(a*17+y+floor*4)>.16)b(x+w/2+.15,y+floor,z+a,.2,2.45,pitch*.7,floor%3?'#8ddde7':'#ffe4b8',cube,4)
 }
 for(let a=-w/2;a<=w/2;a+=pitch)b(x+a,y,z+d/2,.85,h,1.6,chrome,cube,1);
 for(let a=-d/2;a<=d/2;a+=pitch)b(x+w/2,y,z+a,1.6,h,.85,chrome,cube,1);
 for(let a=3;a<h;a+=5)b(x,y+a,z,w+.3,.38,d+.3,black);
}
function exterior(i,b){
 if(i===0){
 for(let j=-1;j<=1;j++){
 const h=[79,128,97][j+1],x=j*30;
 facade(b,x,3,0,26,h,77,4);
 for(let k=-36;k<=36;k+=4)b(x+14,3,k,3,h,1.25,white);
 for(let k=-12;k<=12;k+=4)b(x+k,3,39,1.2,h,3,chrome,cube,1);
 b(x,h+3,0,28,3,80,white);b(x,h+6,0,20,3,57,gray);
 for(let z of [-19,0,19]){b(x,h+9,z,15,1.5,15,black,cylinder);b(x,h+10.5,z,5,1,5,chrome,cylinder,1);for(let k=0;k<6;k++)b(x,h+10.6,z,14,.35,.5,gray,cube,1,k*Math.PI/6)}
 }return}
 if(i===4){
 for(let j=0;j<4;j++){
 let y=3+j*13;
  b(0,y+9,0,96,1.25,96,'#81fff3',cylinder,4);
 b(0,y,0,95,12,95,blue,cylinder,2);b(0,y+11,0,103,2,103,white,cylinder);
 for(let k=0;k<48;k++){let a=k*Math.PI/24;b(48*Math.sin(a),y,48*Math.cos(a),1.3,11,2,chrome,cube,1,a)}
 }return}
 if(i===5){
 for(let j=0;j<6;j++){
 let x=(j%2)*45-22,z=Math.floor(j/2)*28-28,h=[48,69,34,50,28,39][j];
 facade(b,x,3,z,39,h,23);
 for(let y=6;y<h;y+=6)b(x,y,z,42,2,25,white);
 b(x,h+3,z,42,3,25,white)
 }return}
 const floors=i===1?3:i===2?5:2;
 for(let j=0;j<floors;j++){
  let y=3+17*j,w=i===2?92-j*7:87,d=i===2?82-j*7:72;
  facade(b,0,y,0,w,15,d);
  b(0,y+14,0,w+8,3,d+9,(i===3&&!j)?orange:white,round);
 }
 if(i===1){for(let a=-43;a<=43;a+=8.6)b(a,3,41,2.8,51,5,white);b(0,3,38,18,14,4,black);b(0,17,43,24,1,10,orange)}
 if(i===3)car(b,0,0,60,orange);
}
function car(b,x,y,z,color){
 b(x,y+1.5,z,26,4.5,11,color,round);b(x,y+6,z,14,3.3,10,blue,round,2);b(x,y+9,z,11,.6,10,color);
 for(let a of [-8,8])for(let k of [-5,5]){b(x+a,y,z+k,5,5,2,black,round);b(x+a,y+1,z+k*1.16,3,3,.6,chrome,round,1)}
}
function roof(i,b){
 if(i===0){
   for(let x of [-8,8]){b(x,134,-32,1.15,15,1.15,chrome);b(x,149,-32,2,2,2,'#ff7d5c',cylinder,4)}
 }
 if(i===4){
   b(0,51,0,46,30,46,blue,dome,2);
   for(let k=0;k<6;k++){let radius=46*Math.sqrt(1-(k/6)**2);b(0,66+k*2.5,0,radius+.5,.65,radius+.5,'#64e6ff',cylinder,4)}
 }
 if(i===6){
   for(const x of [-28,0,28]){
    b(x,56,0,19,7,19,blue,cylinder,2);
    b(x,63,0,20,1.5,20,'#86fff1',cylinder,4);
    b(x,59.5,0,20,10,20,chrome,dome,1)
   }
 }
 if(i===2)for(let k=-3;k<=3;k++)b(k*6,93,0,5,1.4,30,chrome,cube,1,0,.18);

 if(i===1){b(0,54,0,101,4,91,white,round);b(0,58,0,70,1,52,gray);
 for(let k=-3;k<=3;k++)b(k*9,59,0,8,1.5,48,blue,cube,2);
 b(40,58,32,.9,25,.9,chrome,cylinder,1);b(48,75,32,16,8,.5,orange)}
 if(i===2){b(0,88,0,49,3,39,chrome);b(0,91,0,43,2,33,blue,cube,2)}
 if(i===3){for(let k=-4;k<=4;k++)b(9*k,37,0,7,1,65,chrome,cube,1)}
 if(i===4){for(let [r,y,h,col] of [[103,55,3,white],[83,58,2,chrome],[74,60,1,black],[57,61,3,white],[32,64,2,blue],[12,66,2,orange]])b(0,y,0,r,h,r,col,cylinder)}
 if(i===6)for(let j=-1;j<=1;j++){let x=j*28;b(x,37,0,23,16,23,chrome,cylinder,1);b(x,53,0,24,2,24,white,cylinder);b(x,55,0,16,1,16,black,cylinder);for(let n=-3;n<=3;n++)b(x+n*2,56,0,.6,.8,12,gray)}
}
function room(i,b){
 b(0,3,0,94,1,89,orange);b(0,4,0,91,1,86,'#657174');
 b(0,5,-42,92,31,2,white);b(-45,5,0,2,31,86,white);
 for(let z=-36;z<40;z+=10)b(-43,9,z,1,22,7,blue,cube,2);
 if(i===1){b(0,14,-40,54,18,1,black);for(let j=0;j<4;j++)b(-10,27-3*j,-39,26-j*4,.55,.4,white);
 b(14,16,-39,11,11,.3,orange);b(-25,5,-28,22,9,9,'#b28963');b(-25,14,-28,23,1,10,white)}
 for(let a=-1;a<=1;a++)for(let k=-1;k<=1;k++){
 const x=a*26,z=k*21+5;
 if(i===1){
 for(let u of [-7,7])for(let v of [-2,2])b(x+u,5,z+v,.7,8,.7,black);
 b(x,13,z,18,1.3,8,'#d9b586',round);b(x,14.3,z,6,.2,4,white);
 b(x,5,z+7,6,5,5,black);b(x,10,z+7,8,1,6,orange,round);b(x,10,z+10,8,6,1,orange,round)
 }else if(i===0){b(x,5,z,17,32,15,black);for(let n=0;n<9;n++){b(x,7+n*3,z+8,15,1.9,1,gray);b(x+5,7+n*3,z+8.7,1,1,1,orange)}}
 else if(i===2){b(x,5,z,22,26,9,'#ad8056');for(let y=0;y<3;y++)for(let n=-4;n<=4;n++)b(x+n*2,6+y*8,z+5,1.8,4+rand()*3,3,[orange,white,blue,gray][Math.abs(n+y)%4])}
 else if(i===3&&!k){b(x,5,0,12,4,55,gray);car(b,x,9,0,a?white:orange)}
 else if(i===4){let h=8+rand()*20;b(x,5,z,14,h,14,blue,cylinder,2);b(x,h+5,z,13,1,13,k===a?orange:white,cylinder)}
 else if(i===5){b(x,5,z,11,15,11,white,cylinder);b(x,20,z,9,3,9,orange,cylinder);b(x/2,10,z,Math.abs(x)+1,1,1,orange);b(x,10,z/2,1,1,Math.abs(z)+1,orange)}
 else if(i===6){b(x,5,z,20,10,13,white);b(x,15,z,13,9,13,blue,cylinder,2);b(x,24,z,11,2,11,orange,cylinder)}
 }}
const coords=[[-173,0],[0,0],[0,-173],[-173,173],[173,-173],[0,173],[173,0]];
const heights=[150,80,97,42,82,64,70];
const sites=coords.map(([x,z],i)=>{
 const root=group(scene);root.position.set(x,0,z);root.userData.index=i;
 const base=group(root),body=group(root),lid=group(root),inside=group(root),rim=group(root);
 batch(base,b=>plaza(b,i));batch(body,b=>exterior(i,b));batch(lid,b=>roof(i,b));
 body.children.forEach(mesh=>{
  mesh.material=mesh.material.clone();mesh.material.clippingPlanes=[section];mesh.material.clipShadows=true
 });
 batch(rim,b=>{for(let s of [-70,70]){b(s,.1,0,2.4,1,142,0xffffff,cube,5);b(0,.1,s,142,1,2.4,0xffffff,cube,5)}});
 const contact=shadow(base,0,.28,0,172,155,.58);
 const floating=shadow(root,14,-44,-6,286,292,.33);
 return {root,base,body,lid,inside,rim,contact,floating}
});
const bridges=[[0,1],[1,2],[0,3],[2,4],[1,5],[1,6],[3,5],[4,6]].map(([a,b])=>{
 const g=group(scene);g.position.lerpVectors(sites[a].root.position,sites[b].root.position,.5);
 if(coords[a][0]===coords[b][0])g.rotation.y=Math.PI/2;
 batch(g,put=>{put(0,-6,0,35,5,23,white);for(let z of [-11,11])put(0,-1,z,35,2,1,chrome,cube,1)});
 const stripe=group(g);batch(stripe,put=>put(0,-1,0,35,1,5,0xffffff,cube,5));return {a,b,g,stripe}
});
let spin=0,magnification=1;let last='',size='',lastShadow='';
const v=new T.Vector3(),ray=new T.Raycaster(),pointer=new T.Vector2();
function draw(i,t){
 const w=innerWidth,h=innerHeight,m=w<740&&!(w>h&&h<=540);
 const night=document.body.classList.contains('night');
 const outside=document.body.classList.contains('exterior')?t:0;
 const key=[w,h,i,t,spin,night,magnification,outside].join(':');if(key===last)return;last=key;
 scene.environmentIntensity=night?.13:.38;
 sun.color.setHex(night?0x99c2ff:0xfff1dd);sun.intensity=night?1.13:1.87;
 sky.intensity=night?.19:.53;rimLight.intensity=night?.82:0;
 pathLight.color.set(night?'#bafa55':orange);
 lights.forEach(mesh=>mesh.visible=night);
 const moving=t>0&&t<1;
 const ratio=moving?(software?(m?.86:.6):Math.min(devicePixelRatio,1.25)):Math.min(Math.max(devicePixelRatio,m?1.7:1.3),m?2:1.65);
 const dims=[w,h,ratio].join(':');
 if(size!==dims){size=dims;renderer.setDrawingBufferSize(w,h,ratio)}
 const reveal=t-outside,u=T.MathUtils.smoothstep(reveal,.21,.76),zoom=T.MathUtils.lerp(Math.min(w/(m?727:822),h/(m?780:721)),Math.min(w/(m?254:438),h/(m?548:340)),t);
 const sweep=Math.sin(Math.PI*t);
 const direction=coords[i][0]>coords[i][1]?1:-1;
 const angle=Math.PI/4-.33*t+spin*(1-t)+direction*.21*sweep;
 const tilt=(m?.59:.514)+(m?.12:.195)*t+.12*sweep;
 const offsetX=-w*(m?0:.239)*t,offsetY=h*((m?.548:.568)-.5-(m?.24:.04)*t);
 camera.zoom=1-.105*sweep+(magnification-1)*(1-t)-outside*(i===0?.34:.18);
 camera.left=(-w/2-offsetX)/zoom;camera.right=(w/2-offsetX)/zoom;
 camera.top=(h/2+offsetY)/zoom;camera.bottom=(-h/2+offsetY)/zoom;
 const target=sites[i].root.position.clone().multiplyScalar(t);target.y=outside*heights[i]*.31;
 camera.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(1100).add(target);
 camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 section.constant=T.MathUtils.lerp(150,2,u);
 sites.forEach(({root,body,lid,inside,rim,floating},j)=>{
 const chosen=i===j,shrink=chosen?1:1-T.MathUtils.smoothstep(t,.04,.68);
 root.visible=shrink>.005;root.scale.setScalar(Math.max(.001,shrink));
 root.position.y=chosen?0:-80*(1-shrink);
 rim.visible=chosen;
 if(chosen&&t>0&&!inside.children.length){
 batch(inside,b=>room(i,b));
 for(let x of [-26,0,26])for(let z of [-16,5,26])shadow(inside,x,5.1,z+1,31,24,.53)
 }
 inside.visible=chosen&&reveal>.12;
 const cut=chosen?u:0;
 body.visible=cut<.995;
 lid.position.y=chosen?T.MathUtils.smoothstep(reveal,.06,.82)*105:0;
 lid.scale.setScalar(chosen?1-T.MathUtils.smoothstep(reveal,.49,.83):1);lid.visible=lid.scale.x>.005;
 floating.material.opacity=.32*shrink
 });
 bridges.forEach(({a,b,g,stripe})=>{g.visible=t<.38;g.scale.z=Math.max(.001,1-t/.38);stripe.visible=a===i||b===i});
 renderer.shadowMap.autoUpdate=false;
 const sk=night+':'+outside+':'+(t===0?'city':i+':'+Math.round(t*12));
 renderer.shadowMap.needsUpdate=sk!==lastShadow&&(!moving||!software);
 if(renderer.shadowMap.needsUpdate)lastShadow=sk;
 renderer.render(scene,camera);
 if(t===0)sites.forEach(({root},j)=>{
 v.copy(root.position);v.y=heights[j];v.project(camera);
 let el=document.querySelectorAll('.pin')[j];
 el.style.left=(v.x+1)*w/2+'px';el.style.top=(1-v.y)*h/2-6+'px'
 })
}
const bounds=[...coords,...coords].map(([x,z],j)=>{
 let r=j<7?47:72;return new T.Box3(new T.Vector3(x-r,-17,z-r),new T.Vector3(x+r,j<7?heights[j]:1,z+r))
});
function pick(x,y){
 pointer.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(pointer,camera);
 let result,nearest=Infinity;
 for(const [i,box] of bounds.entries()){
 if(ray.ray.intersectBox(box,v)){
 const d=v.distanceToSquared(camera.position);if(d<nearest){nearest=d;result=i%7}
 }}
 return result
}
canvas.setAttribute('aria-hidden','true');canvas.id='city3d';
const backup=document.querySelector('#world canvas');backup.after(canvas);backup.hidden=true;
canvas.addEventListener('webglcontextlost',()=>{window.atlas3D=null;canvas.hidden=true;backup.hidden=false;window.dispatchEvent(new Event('resize'))});
function wLimit(){return innerWidth<740?1.05:1.24}
window.atlas3D={draw,pick,zoom(step){magnification=step?T.MathUtils.clamp(magnification+step,.76,Math.min(1.24,wLimit())):1},orbit(value){spin=T.MathUtils.clamp(value,-.26,.26)},get spin(){return spin},get zoomLevel(){return magnification}};
window.dispatchEvent(new Event('resize'));
}
try{init()}catch(err){console.warn('Using the illustrated city',err)}