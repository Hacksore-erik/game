import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x89949c);scene.fog=new THREE.Fog(0x89949c,85,310);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,650);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdce9ff,0x35312c,2.1));
const sun=new THREE.DirectionalLight(0xfff0d7,3);sun.position.set(-35,65,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-80;sun.shadow.camera.right=80;sun.shadow.camera.top=100;sun.shadow.camera.bottom=-100;scene.add(sun);
const fill=new THREE.DirectionalLight(0x9fcaff,1.3);fill.position.set(45,28,-45);scene.add(fill);
const mat=(color,rough=.65,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const asphalt=mat(0x25292d,.94),lineMat=mat(0xe4e1d6,.75),grass=mat(0x46584b,1),concrete=mat(0x7d817f,.9),glass=new THREE.MeshPhysicalMaterial({color:0x101923,roughness:.13,metalness:.45,clearcoat:1,clearcoatRoughness:.08}),rubber=mat(0x101113,.85),black=mat(0x090b0d,.42,.3),alloy=mat(0x9da5ad,.25,.82),red= new THREE.MeshStandardMaterial({color:0xff1e16,emissive:0xa30905,emissiveIntensity:2});
const world=new THREE.Group();scene.add(world);
function box(parent,w,h,d,material,x,y,z){const g=new THREE.BoxGeometry(w,h,d);const m=new THREE.Mesh(g,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function cyl(parent,r1,r2,h,material,x,y,z,segments=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);m.castShadow=true;return m;}
function roadSegment(x,z,w,d,rotation=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;world.add(g);box(g,w,.16,d,asphalt,0,-.08,0);for(let t=-d/2+5;t<d/2;t+=10)box(g,.13,.025,3,lineMat,0,.012,t);box(g,.22,.07,d,concrete,-w/2-.25,.02,0);box(g,.22,.07,d,concrete,w/2+.25,.02,0);return g;}
roadSegment(0,0,18,520);roadSegment(-130,0,520,16,Math.PI/2);roadSegment(130,-60,420,15,Math.PI/2);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.2;ground.receiveShadow=true;world.add(ground);
function building(x,z,w,d,h,seed){const group=new THREE.Group();group.position.set(x,0,z);world.add(group);box(group,w,h,d,mat(seed%2?0x777d82:0xbbb7ad,.84),0,h/2,0);box(group,w*.9,.4,d*.9,mat(0x434a50),0,h+.2,0);const rows=Math.floor(h/2.5),cols=Math.max(2,Math.floor(w/2.1));for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const win=box(group,.75,.9,.045,new THREE.MeshStandardMaterial({color:0x273b4a,emissive:0x152635,emissiveIntensity:.3,roughness:.22}),-w/2+1.25+c*(w-2.5)/Math.max(1,cols-1),1.5+r*2.35,d/2+.025);if(seed%3===0)win.material.emissive.setHex(0x332711);}}
let seed=1;for(let z=-250;z<260;z+=32){building(-25,z,12,17,14+(seed*13%35),seed++);building(25,z+13,13,16,12+(seed*9%42),seed++);}
for(let z=-240;z<250;z+=23){for(const x of [-13,13]){cyl(world,.2,.26,2,mat(0x594532),x,1,z,8);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.7,1),mat(0x284432));crown.position.set(x,3,z);crown.castShadow=true;world.add(crown);}}
function lamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);cyl(g,.09,.13,6,black,0,3,0,10);box(g,.8,.13,.25,black,0,6,0);const light=new THREE.PointLight(0xffe6b3,3,19);light.position.set(0,5.7,0);g.add(light);}
for(let z=-235;z<245;z+=38){lamp(-11,z);lamp(11,z+18);}
function makeHuracan(){const car=new THREE.Group();car.position.set(0,0,8);world.add(car);
const yellow=new THREE.MeshPhysicalMaterial({color:0xffbd08,metalness:.72,roughness:.22,clearcoat:1,clearcoatRoughness:.08});
const darkCarbon=new THREE.MeshStandardMaterial({color:0x101316,metalness:.72,roughness:.3});
const body=new THREE.Group();car.add(body);box(body,2.25,.42,4.55,yellow,0,.75,0);
const hood=new THREE.Mesh(new THREE.BoxGeometry(2.12,.22,1.65),yellow);hood.position.set(0,.99,-1.45);hood.rotation.x=-.04;body.add(hood);box(body,2.22,.3,1.12,yellow,0,.83,1.58);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.68,1.9),yellow);cabin.position.set(0,1.25,.05);cabin.rotation.x=-.12;body.add(cabin);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.55,.13,.95),yellow);roof.position.set(0,1.68,.17);roof.rotation.x=-.1;body.add(roof);
const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.62,.65,.055),glass);windshield.position.set(0,1.37,-.69);windshield.rotation.x=-.31;body.add(windshield);
const rearGlass=new THREE.Mesh(new THREE.BoxGeometry(1.55,.58,.055),glass);rearGlass.position.set(0,1.35,.86);rearGlass.rotation.x=.4;body.add(rearGlass);
for(const s of [-1,1]){const sideWin=new THREE.Mesh(new THREE.BoxGeometry(.045,.48,1.36),glass);sideWin.position.set(s*.87,1.35,.02);sideWin.rotation.x=-.08;body.add(sideWin);box(body,.16,.2,3.55,darkCarbon,s*1.12,.56,.05);box(body,.28,.14,.42,yellow,s*1.12,1.35,-.52);
const fender=new THREE.Mesh(new THREE.BoxGeometry(.28,.5,1.32),yellow);fender.position.set(s*1.08,.82,-1.18);body.add(fender);box(body,.12,.43,.75,darkCarbon,s*1.105,.87,.91);
for(const z of [-1.52,1.45]){const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.29,32),rubber);tire.rotation.z=Math.PI/2;tire.position.set(s*1.12,.49,z);tire.castShadow=true;car.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.305,32),alloy);rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);car.add(rim);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.32,16),mat(0x99190f,.35,.7));hub.rotation.z=Math.PI/2;hub.position.copy(tire.position);car.add(hub);for(let k=0;k<10;k++){const spoke=box(car,.035,.035,.29,alloy,s*1.12,.49,z);spoke.rotation.x=k*Math.PI/5;}}}
const frontLamp=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xbadfff,emissiveIntensity:3});for(const s of [-1,1]){const l=box(body,.45,.12,.07,frontLamp,s*.76,.82,-2.27);l.rotation.y=s*.08;const glow=new THREE.SpotLight(0xd9edff,28,58,.38,.55,1.4);glow.position.set(s*.65,.82,-2.15);glow.target.position.set(s*.8,.2,-35);body.add(glow,glow.target);box(body,.55,.09,.06,red,s*.7,.86,2.28);}
box(body,1.2,.12,.34,darkCarbon,0,.65,2.1);box(body,2.42,.12,.48,darkCarbon,0,.47,1.95);box(body,1.7,.08,.42,darkCarbon,0,1.48,2.08);for(const s of [-1,1])box(body,.08,.36,.1,darkCarbon,s*.58,1.29,1.95);
const shadow=new THREE.Mesh(new THREE.CircleGeometry(1.65,32),new THREE.MeshBasicMaterial({color:0x08090a,transparent:true,opacity:.4}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,1.8,1);shadow.position.y=.03;car.add(shadow);car.userData.body=body;return car;}
const player=makeHuracan();
function trafficCar(x,z,color){const g=new THREE.Group();world.add(g);g.position.set(x,0,z);const m=mat(color,.35,.25);box(g,1.75,.52,3.45,m,0,.65,0);box(g,1.42,.48,1.55,glass,0,1.08,-.05);for(const s of [-1,1])for(const p of [-1.1,1.1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,16),rubber);w.rotation.z=Math.PI/2;w.position.set(s*.88,.36,p);g.add(w);}return g;}
const traffic=[];for(let i=0;i<17;i++){const lane=(i%2?1:-1)*2.65;const c=trafficCar(lane,-230+i*27,[0xd5d9dd,0x202a35,0x7e3230,0x9c9b95,0x273d32][i%5]);traffic.push({mesh:c,speed:13+(i%6)*1.5});}
function guardrail(x,z,len){box(world,.25,.65,len,mat(0x8c9497,.36,.72),x,.45,z);for(let p=z-len/2;p<z+len/2;p+=8)box(world,.32,.8,.3,concrete,x,.4,p);}
guardrail(-9.5,0,500);guardrail(9.5,0,500);
const state={speed:0,velocity:0,steer:0,gas:false,brake:false,left:false,right:false,paused:false,distance:0,camAngle:0,camZoom:0};
const ui={speed:document.querySelector('#speed'),rpm:document.querySelector('#rpm'),distance:document.querySelector('#distance'),gear:document.querySelector('#gear'),speedbar:document.querySelector('#speedbar'),pause:document.querySelector('#pause-screen'),message:document.querySelector('#message')};
function press(id,key){const el=document.getElementById(id);const down=e=>{e.preventDefault();state[key]=true;ui.message.classList.add('hide');};const up=e=>{e.preventDefault();state[key]=false;};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,up));}
press('gas','gas');press('brake','brake');press('left','left');press('right','right');
document.querySelector('#pause').onclick=()=>{state.paused=true;ui.pause.classList.remove('hidden');};
document.querySelector('#resume').onclick=()=>{state.paused=false;ui.pause.classList.add('hidden');};
document.querySelector('#reset').onclick=()=>location.reload();
let pointer=null;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')pointer={x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointermove',e=>{if(pointer){state.camAngle+=(e.clientX-pointer.x)*.004;state.camZoom=THREE.MathUtils.clamp(state.camZoom+(e.clientY-pointer.y)*.035,-5,7);pointer={x:e.clientX,y:e.clientY};}});
window.addEventListener('pointerup',()=>pointer=null);
let last=performance.now();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!state.paused){
const acceleration=state.gas?27:0,braking=state.brake?52:0;state.velocity+=(acceleration-braking-state.velocity*(state.speed>0?1.1:.35))*dt;state.velocity=Math.max(0,Math.min(83,state.velocity));state.speed=state.velocity*1.18;
const steering=(state.left?-1:0)+(state.right?1:0);state.steer=THREE.MathUtils.damp(state.steer,steering,.09,dt);player.position.x=THREE.MathUtils.clamp(player.position.x+state.steer*(2+state.speed*.028)*dt,-5.7,5.7);
player.position.z-=state.velocity*dt;state.distance+=state.velocity*dt/1000;player.rotation.y=THREE.MathUtils.damp(player.rotation.y,-state.steer*.13,.09,dt);player.userData.body.rotation.z=THREE.MathUtils.damp(player.userData.body.rotation.z,-state.steer*.055,.1,dt);
for(const v of traffic){v.mesh.position.z+=v.speed*dt;if(v.mesh.position.z>player.position.z+35)v.mesh.position.z=player.position.z-260-Math.random()*100;}
}
const target=new THREE.Vector3(player.position.x*.32,3.25+state.camZoom*.18,player.position.z+8.8);const angle=state.camAngle;const desired=new THREE.Vector3(target.x+Math.sin(angle)*2.7,target.y+1,target.z+8.8+Math.cos(angle)*1.7);camera.position.lerp(desired,.075);camera.lookAt(player.position.x*.15,1.05,player.position.z-7.5);camera.fov=THREE.MathUtils.damp(camera.fov,65+state.speed*.10,.7,dt);camera.updateProjectionMatrix();
ui.speed.textContent=String(Math.round(state.speed)).padStart(3,'0');ui.rpm.textContent=Math.round(1100+state.velocity*105+(state.gas?700:0)).toLocaleString('en-US');ui.distance.innerHTML=state.distance.toFixed(2)+' <em>KM</em>';ui.speedbar.style.width=Math.min(100,state.speed/300*100)+'%';ui.gear.textContent=state.speed<5?'1':state.speed<65?'2':state.speed<110?'3':state.speed<160?'4':state.speed<220?'5':'6';renderer.render(scene,camera);}
requestAnimationFrame(animate);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));}
window.addEventListener('resize',resize);
let touchA=null;renderer.domElement.addEventListener('touchstart',e=>{if(e.touches.length===2)touchA={d:Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY),zoom:state.camZoom};},{passive:true});
renderer.domElement.addEventListener('touchmove',e=>{if(e.touches.length===2&&touchA){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);state.camZoom=THREE.MathUtils.clamp(touchA.zoom+(touchA.d-d)*.035,-5,9);}}, {passive:true});
