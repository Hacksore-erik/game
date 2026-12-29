import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const isMobile = matchMedia('(max-width: 700px)').matches;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aaeb0);
scene.fog = new THREE.Fog(0x9aaeb0, 115, 310);
const camera = new THREE.PerspectiveCamera(39, innerWidth / innerHeight, .1, 600);
const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance', alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile ? 1.45 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const canvas = renderer.domElement;
scene.add(new THREE.HemisphereLight(0xdce9ec, 0x45544c, 1.55));
const ambient = new THREE.AmbientLight(0xc3d7de, .28); scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffe6c6, 2.1);
sun.position.set(-75, 110, 50); sun.castShadow = !isMobile;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -120; sun.shadow.camera.right = 120; sun.shadow.camera.top = 120; sun.shadow.camera.bottom = -120;
scene.add(sun);

const COLORS = { road:0x293238, roadEdge:0x3b474a, concrete:0x9ea9a3, curb:0xc2c4ba, lane:0xd9ded8, grass:0x4d6854, glass:0x365660, metal:0x29383c };
const mats = {};
function mat(color, roughness=.8, metalness=0, extra={}) { const k = color+'|'+roughness+'|'+metalness; return mats[k] || (mats[k]=new THREE.MeshStandardMaterial({color,roughness,metalness,...extra})); }
function box(parent,w,h,d,material,x,y,z,cast=false,receive=true) {
 const o = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); o.position.set(x,y,z); o.castShadow=cast; o.receiveShadow=receive; parent.add(o); return o;
}
function cyl(parent,r1,r2,h,material,x,y,z,n=10) { const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),material);o.position.set(x,y,z);parent.add(o);return o; }
function makeTextSprite(text,color='#dce8e7') {
 const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='rgba(8,17,22,.86)';ctx.fillRect(0,0,256,64);ctx.strokeStyle='rgba(105,227,176,.4)';ctx.strokeRect(1,1,254,62);ctx.font='bold 22px Arial';ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,33);const tex=new THREE.CanvasTexture(c);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sprite.scale.set(9,2.25,1);return sprite;
}
const city = new THREE.Group(); scene.add(city);
const trafficLayer = new THREE.Group(); scene.add(trafficLayer);
const fxLayer = new THREE.Group(); scene.add(fxLayer);

function buildRoad(x1,z1,x2,z2,width=14) {
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
 const road=box(city,width,.22,len,mat(COLORS.road,.96), (x1+x2)/2,.02,(z1+z2)/2);
 road.rotation.y=angle;
 for(const side of [-1,1]) {
  const edge=box(city,.55,.3,len,mat(COLORS.roadEdge), (x1+x2)/2+Math.cos(angle)*side*(width/2+.24),.03,(z1+z2)/2-Math.sin(angle)*side*(width/2+.24));edge.rotation.y=angle;
 }
 // broken lane dividers
 for(let p=-len/2+5;p<len/2-3;p+=8) {
  const stripe=box(city,.11,.025,3.3,mat(COLORS.lane),0,.15,p,false);stripe.rotation.y=angle;stripe.position.x=(x1+x2)/2+Math.sin(angle)*p;stripe.position.z=(z1+z2)/2+Math.cos(angle)*p;
 }
}
function createBuilding(x,z,w,d,h,seed=1) {
 const g=new THREE.Group();g.position.set(x,0,z);city.add(g);
 const palette=[0x687d7a,0x89938c,0x9b9d91,0x5d7076,0xb0a995,0x68747a,0x948e83];
 const base=mat(palette[seed%palette.length],.82),glass=mat(0x294650,.25,.25),frame=mat(0x36454a,.4,.35);
 box(g,w,h,d,base,0,h/2,0,true);
 box(g,w+.35,.5,d+.35,mat(0x3a4948),0,h+.25,0);
 // Facade window strips on all faces, grouped by floor, restrained emissive window inserts.
 const winMaterials=[new THREE.MeshStandardMaterial({color:0x6f9297,roughness:.25,metalness:.2}),new THREE.MeshStandardMaterial({color:0xffd69a,emissive:0xffa74a,emissiveIntensity:.13,roughness:.3}),new THREE.MeshStandardMaterial({color:0xb4d9dd,emissive:0x447f90,emissiveIntensity:.08,roughness:.22})];
 const cols=Math.max(2,Math.floor(w/2.5)),rows=Math.max(2,Math.floor(h/3.2));
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const ww=Math.min(1.05,w/(cols+1)*.52),yy=2+row*3.1,xx=-w/2+(col+1)*w/(cols+1);
  const wm=winMaterials[(seed+row*3+col*7)%12===0?1:((seed+row+col)%5===0?2:0)];
  box(g,ww,1.35,.055,wm,xx,yy,d/2+.035);box(g,ww,1.35,.055,wm,xx,yy,-d/2-.035);
 }
 const sideCols=Math.max(2,Math.floor(d/2.6));
 for(let row=0;row<rows;row++)for(let col=0;col<sideCols;col++){
  const ww=Math.min(1.05,d/(sideCols+1)*.55),yy=2+row*3.1,zz=-d/2+(col+1)*d/(sideCols+1),wm=winMaterials[(seed+row*5+col*11)%10===0?1:0];
  box(g,.055,1.35,ww,w/2+.035,yy,zz,wm);box(g,.055,1.35,ww,-w/2-.035,yy,zz,wm);
 }
 // rooftop HVAC and crown
 for(let i=0;i<Math.max(1,Math.floor(w/7));i++){box(g,1.5,.85,1.4,mat(0x586365,.7,.25),-w*.32+i*2.7,h+.85,0);box(g,1.6,.1,1.5,frame,-w*.32+i*2.7,h+1.32,0);}
 const sign=makeTextSprite(['HOTEL','OFFICE','RESIDENCE','BANK','MARKET'][seed%5], '#c4e7de');sign.position.set(0,h-2,d/2+.4);sign.scale.set(Math.min(7,w*.7),1.6,1);g.add(sign);
 return g;
}
function createTree(x,z,scale=1) {
 const g=new THREE.Group();g.position.set(x,0,z);city.add(g);
 cyl(g,.14,.22,1.6,mat(0x604c3a),0,.8,0,8);
 for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.0-i*.13,2),mat([0x345642,0x426b4b,0x527957][i]));crown.position.set((i-1)*.24,1.8+i*.25,0);crown.scale.setScalar(scale*(1-i*.1));crown.castShadow=true;g.add(crown);}
}
function createStreetLamp(x,z) {
 const g=new THREE.Group();g.position.set(x,0,z);city.add(g);
 cyl(g,.09,.14,4.6,mat(0x26373a,.45,.6),0,2.3,0);
 const arm=box(g,.12,.12,1.5,mat(0x26373a,.45,.6),0,4.45,.65);arm.rotation.x=.1;
 const bulb=new THREE.Mesh(new THREE.BoxGeometry(.8,.13,.45),new THREE.MeshStandardMaterial({color:0xffdfa1,emissive:0xffc66c,emissiveIntensity:.2}));bulb.position.set(0,4.35,1.25);g.add(bulb);
 const light=new THREE.PointLight(0xffdca0,0,18,2);light.position.set(0,4.25,1.25);g.add(light);nightLights.push(light);
}
const nightLights=[],trafficLights=[],junctions=[];
function createSignal(x,z,axis,owner) {
 const g=new THREE.Group();g.position.set(x,0,z);city.add(g);
 cyl(g,.11,.14,4.3,mat(0x283437,.4,.7),0,2.15,0);
 box(g,.38,.16,1.45,mat(0x283437),0,4.15,owner==='north'?.25:-.25);
 const housing=box(g,.63,1.75,.48,mat(0x111b1e,.5,.35),0,4.9,0,true);
 const bulbs=[];
 [0xff5d61,0xf2bd62,0x65e7a9].forEach((c,i)=>{
  const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.03,roughness:.3});
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.19,16,12),m);bulb.position.set(0,5.48-i*.57,.28);g.add(bulb);bulbs.push(bulb);
 });
 const glow=new THREE.PointLight(0x65e7a9,0,8,2);glow.position.set(0,5.1,.55);g.add(glow);
 const data={group:g,axis,bulbs,glow};trafficLights.push(data);if(owner)junctions.find(j=>j.id===owner)?.signals.push(data);return data;
}

// Build a four-district, linked road grid with one major central arterial and four independently controlled nodes.
const blocks=[[-47,-48,24,24,34],[-12,-50,21,25,48],[28,-49,26,25,38],[66,-46,24,27,28],[-50,-12,25,22,29],[-12,-12,23,23,55],[28,-12,24,24,42],[66,-12,23,22,35],[-50,29,25,24,33],[-12,29,23,23,44],[28,29,24,24,57],[66,29,24,24,31],[-47,66,25,23,27],[-12,66,23,23,39],[28,66,23,25,33],[66,66,24,23,26]];
// Road grid lines around the central four-junction network.
const gridLines=[-82,-30,10,50,91];
for(const z of gridLines)buildRoad(-100,z,100,z, z===10||z===-30?17:13);
for(const x of gridLines)buildRoad(x,-100,x,100,x===10||x===-30?17:13);
// Buildings fit into the blocks and leave broad junction aprons.
blocks.forEach((b,i)=>createBuilding(...b,i+1));
for(let x=-90;x<=90;x+=13)for(const z of [-90,-70,-42,-20,0,22,42,70,90]){if(Math.abs(x)<20&&Math.abs(z)<20)continue;if(Math.random()>.3)createTree(x+(Math.random()-.5)*2,z+(Math.random()-.5)*2,.65+Math.random()*.35);}
for(const x of [-23,23,-63,63])for(const z of [-23,23,-63,63])createStreetLamp(x,z);
// Plazas and pedestrian spaces around junctions
for(const x of [-30,10,50])for(const z of [-30,10,50]) {
 box(city,7,.16,7,mat(0x59665b),x,.05,z);
 for(let k=0;k<4;k++)box(city,.18,.025,5,mat(0xc3c5b9),x-2.1+k*1.4,.15,z+12,false);
}
// four traffic intersections positioned in a square and connected by the arterial.
const NODE_POS=[{id:'central',name:'Площадь Центральная',x:10,z:10,volume:1.25},{id:'north',name:'Садовое кольцо',x:10,z:-30,volume:1.05},{id:'west',name:'Проспект Мира',x:-30,z:10,volume:.9},{id:'east',name:'Деловой квартал',x:50,z:10,volume:1.15}];
for(const cfg of NODE_POS){
 const j={...cfg,phases:{ns:true,ew:false},auto:true,phaseElapsed:0,clearance:0,nextPhase:null,queue:{ns:0,ew:0},signals:[],selected:false,incident:null};
 junctions.push(j);
 // stop lines, zebra stripes and four signal heads
 const cx=j.x,cz=j.z;
 for(let k=-2;k<=2;k++){
  box(city,.8,.025,4.2,mat(0xe4e3d8),cx+k*1.45,.18,cz-10,false);
  box(city,.8,.025,4.2,mat(0xe4e3d8),cx+k*1.45,.18,cz+10,false);
  box(city,4.2,.025,.8,mat(0xe4e3d8),cx-10,.18,cz+k*1.45,false);
  box(city,4.2,.025,.8,mat(0xe4e3d8),cx+10,.18,cz+k*1.45,false);
 }
 for(const [dx,dz,axis] of [[-8,-8,'ns'],[8,8,'ns'],[-8,8,'ew'],[8,-8,'ew']])createSignal(cx+dx,cz+dz,axis,j.id);
 const label=makeTextSprite(cfg.name.toUpperCase(),'#bfe9d9');label.position.set(cx,8,cz-17);label.scale.set(12,2.3,1);city.add(label);
 // selected node marker ring
 const ring=new THREE.Mesh(new THREE.RingGeometry(12.8,13.15,64),new THREE.MeshBasicMaterial({color:0x69e3b0,transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(cx,.22,cz);ring.visible=false;city.add(ring);j.ring=ring;
}

// Ambient skyline and water/park detail
const ground=box(city,250,.9,250,mat(0x48554d),0,-.75,0);ground.receiveShadow=true;
const roadGridMaterial=mat(0x303a3e);
function setSignalVisual(j){for(const s of j.signals){const green=s.axis==='ns'?j.phases.ns:j.phases.ew;s.bulbs.forEach((b,i)=>{const active=i===(green?2:0);b.material.emissiveIntensity=active?(nightMode?2.9:1.8):.025;b.material.color.set(active?(green?0x65e7a9:0xff5d61):0x333b3d);});s.glow.color.set(green?0x65e7a9:0xff5d61);s.glow.intensity=nightMode&&green?1.7:0;}}
let nightMode=false,weatherMode=0,flowLayer=false;
function setNight(value){nightMode=value;scene.background.set(value?0x09131f:0x9aaeb0);scene.fog.color.copy(scene.background);sun.intensity=value?.2:2.1;ambient.intensity=value?.12:.28;nightLights.forEach(l=>l.intensity=value?2.5:0);for(const j of junctions)setSignalVisual(j);for(const v of vehicles)updateHeadlights(v);}
const vehicleAssets={car:{length:4.15,width:1.85,height:1.18,speed:14,accel:7,color:[0xd8d9d3,0x253a4a,0x9b3d3b,0x9a8b71,0x25302f,0x78979a,0xe2e4de]},taxi:{length:4.3,width:1.9,height:1.25,speed:13,accel:6.5,color:[0xe6bf51]},truck:{length:7.4,width:2.35,height:2.1,speed:9,accel:3.4,color:[0x80969b,0xc0b8a7,0x737b81]},bus:{length:9,width:2.5,height:2.6,speed:10,accel:3,color:[0xe6ddd0,0x668d8b]},moto:{length:2.4,width:.85,height:1.15,speed:17,accel:10,color:[0x30393d,0xc13e3e]},emergency:{length:5.1,width:2,height:1.85,speed:18,accel:8,color:[0xe9ece8]}};
const vehicles=[];let uid=0,delivered=0,totalSpawned=0,incidentCount=0,gameTime=0,shiftSeconds=480,budget=12500,score=0,rep=96,paused=true,gameStarted=false,gameOver=false,priority=0,soundOn=false,showWeather=0,toastTimer=0,eventTimer=15,lastUI=0,selected=junctions[0],lastDelivered=0;
function makeCarMesh(type,color){
 const spec=vehicleAssets[type],g=new THREE.Group(),paint=mat(color,.32,.55),glass=mat(0x1b2c33,.16,.4),rubber=mat(0x151a1c,.94),chrome=mat(0xa6b2b1,.25,.8);
 const body=box(g,spec.width,spec.height*.55,spec.length,paint,0,.6+spec.height*.275,0,true);
 body.geometry=body.geometry.clone();
 const cabin=box(g,spec.width*.83,spec.height*.5,spec.length*.44,glass,0,.6+spec.height*.73,-spec.length*.08,true);
 // window frame / roofline
 box(g,spec.width*.84,.11,spec.length*.46,paint,0,.6+spec.height*.99,-spec.length*.08,true);
 for(const z of [-spec.length*.32,spec.length*.32])for(const x of [-1,1]){const wheel=cyl(g,.37,.37,.18,rubber,x*spec.width*.52,.42,z,12);wheel.rotation.z=Math.PI/2;const hub=cyl(g,.17,.17,.19,chrome,x*spec.width*.52,.42,z,10);hub.rotation.z=Math.PI/2;}
 for(const x of [-.32,.32]){
  const front=box(g,.26,.18,.07,mat(0xffe8bd,.2,0,{emissive:0xffd58b,emissiveIntensity:.7}),x,.85,spec.length/2+.025);
  const rear=box(g,.28,.19,.075,mat(0xf04b47,.25,0,{emissive:0xff241a,emissiveIntensity:.5}),x,.83,-spec.length/2-.025);
 }
 if(type==='taxi'){box(g,.75,.18,.45,mat(0xf8e5a3),0,1.65,0);box(g,.55,.07,.07,mat(0x151a1c),0,1.77,0);}
 if(type==='bus'){box(g,spec.width+.03,.17,spec.length*.75,mat(0xb8a66f),0,.98,0);}
 if(type==='truck'){box(g,spec.width,1.25,spec.length*.48,mat(0xb1b5b0),0,1.85,-spec.length*.23,true);}
 if(type==='emergency'){for(const x of [-.45,.45]){const beacon=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.15),new THREE.MeshStandardMaterial({color:0x4b7cff,emissive:0x315fff,emissiveIntensity:2}));beacon.position.set(x,1.65,0);g.add(beacon);}}
 return g;
}
function updateHeadlights(v){if(v.lights){for(const l of v.lights)l.intensity=nightMode? (v.type==='emergency'?3.2:1.3):0;}}
function spawnVehicle(j,approach,lane=0,forcedType=null){
 const types=['car','car','car','car','taxi','truck','bus','moto'];const type=forcedType||types[Math.floor(Math.random()*types.length)],spec=vehicleAssets[type];
 const p=approach==='N'?{x:j.x+lane*2.4,z:j.z-63,dir:0}:approach==='S'?{x:j.x-lane*2.4,z:j.z+63,dir:2}:approach==='W'?{x:j.x-63,z:j.z+lane*2.4,dir:1}:{x:j.x+63,z:j.z-lane*2.4,dir:3};
 const route=Math.random()<.38?'straight':Math.random()<.5?'left':'right';
 const mesh=makeCarMesh(type,spec.color[Math.floor(Math.random()*spec.color.length)]);mesh.position.set(p.x,0,p.z);trafficLayer.add(mesh);
 const v={id:++uid,type,spec,mesh,dir:p.dir,lane,route,pos:0,speed:0,targetSpeed:spec.speed*(.8+Math.random()*.25),length:spec.length,width:spec.width,from:j.id,to:null,turning:false,turnProgress:0,wait:0,done:false,routeNext:null};
 const lx=p.dir===0||p.dir===2,sign=p.dir===0||p.dir===1?1:-1;v.path={x:p.x,z:p.z};v.posAlong= -63;v.sign=sign;
 // A route is assigned to the adjacent linked junction/district so vehicles continue circulating.
 v.routeDest=route;vehicles.push(v);totalSpawned++;return v;
}
const approachName=['N','E','S','W'];
function getPhaseFor(v){return (v.dir===0||v.dir===2)?'ns':'ew';}
function canEnter(v,j){if(j.incident==='signal')return false;if(j.clearance>0)return false;if(priority>0&&v.type==='emergency')return true;return j.phases[getPhaseFor(v)]===true;}
function distToStop(v){return 9-Math.abs(v.posAlong);}
function closestLeader(v){let best=null,gap=Infinity;for(const o of vehicles){if(o===v||o.done||o.from!==v.from||o.dir!==v.dir||o.lane!==v.lane)continue;const d=(o.posAlong-v.posAlong)*v.sign;if(d>0&&d<gap){gap=d;best=o;}}return best?{vehicle:best,gap}:null;}
function junctionFor(v){return junctions.find(j=>j.id===v.from)||junctions[0];}
function requestPhase(j,phase){if(j.clearance>0)return false;if(j.phases[phase]){j.auto=false;return true;}j.phases={ns:false,ew:false};j.clearance=1.25;j.nextPhase=phase;j.phaseElapsed=0;j.auto=false;setSignalVisual(j);return true;}
function autoPhase(j){if(j.clearance>0){j.clearance-=simDt;if(j.clearance<=0){j.phases={ns:j.nextPhase==='ns',ew:j.nextPhase==='ew'};j.nextPhase=null;setSignalVisual(j);}return;}j.phaseElapsed+=simDt;if(!j.auto)return;const nsQ=j.queue.ns,ewQ=j.queue.ew;let duration=12;if(priority>0)duration=9;else duration=Math.max(7,Math.min(19,9+(j.phases.ns?nsQ:ewQ)*.2));if(j.phaseElapsed>duration){const next=j.phases.ns?'ew':'ns';j.phases={ns:false,ew:false};j.clearance=1.25;j.nextPhase=next;j.phaseElapsed=0;setSignalVisual(j);}}
function updateQueues(){for(const j of junctions)j.queue={ns:0,ew:0};for(const v of vehicles){if(v.done)continue;const j=junctionFor(v),phase=getPhaseFor(v);if(v.speed<2&&Math.abs(v.posAlong)>9)j.queue[phase]++;}}
let simDt=0;
function updateTraffic(dt){
 simDt=dt;
 for(const j of junctions)autoPhase(j);
 const remove=[];
 for(const v of vehicles){
  if(v.done)continue;
  const j=junctionFor(v), leader=closestLeader(v),remaining=distToStop(v);
  let desired=v.targetSpeed;
  if(leader){const safe=Math.max(3.2,v.length*.58+leader.vehicle.length*.5);if(leader.gap<safe+9)desired=Math.min(desired,Math.max(0,(leader.gap-safe)*1.25));}
  const signalGreen=canEnter(v,j);
  if(!signalGreen&&remaining>0&&remaining<15)desired=Math.min(desired,Math.max(0,(remaining-2.4)*1.1));
  if(j.incident==='block'&&remaining<22)desired=Math.min(desired,Math.max(0,(remaining-3)*.65));
  if(v.type==='emergency'&&priority>0)desired=Math.min(v.targetSpeed*1.25,22);
  const acceleration=desired<v.speed?8:3.4;v.speed+=Math.max(-acceleration*dt,Math.min(acceleration*dt,desired-v.speed));
  if(v.speed<.18)v.wait+=dt;else v.wait=0;
  // stop-line crossing is only allowed while phase is valid and cross-axis is all red during clearance
  if(v.posAlong < 15){v.posAlong+=v.speed*dt;}
  else if(signalGreen&&j.clearance<=0){v.posAlong+=v.speed*dt; if(v.posAlong>30){v.done=true;delivered++;score+=v.type==='emergency'?220:100;budget+=v.type==='bus'?65:35;rep=Math.min(100,rep+.08);remove.push(v);}}
  else if(v.posAlong>15){v.posAlong+=v.speed*dt;}
  // Smooth visual movement; vehicle approaches along its lane and passes the junction.
  let px=v.path.x,pz=v.path.z;
  if(v.dir===0)pz+=v.posAlong;else if(v.dir===2)pz-=v.posAlong;else if(v.dir===1)px+=v.posAlong;else px-=v.posAlong;
  if(v.posAlong>9&&v.routeDest!=='straight'){
   const t=Math.min(1,(v.posAlong-9)/20);v.mesh.rotation.y+=(v.routeDest==='left'?.035:-.035)*dt*8;px+=(v.dir===0||v.dir===2?(v.routeDest==='left'?1:-1):0)*t*5;pz+=(v.dir===1||v.dir===3?(v.routeDest==='left'?-1:1):0)*t*5;
  }
  v.mesh.position.set(px,.02,pz);
  v.mesh.rotation.y=v.dir===0?Math.PI:v.dir===1?-Math.PI/2:v.dir===2?0:Math.PI/2; if(v.posAlong>9&&v.routeDest!=='straight'){const t=Math.min(1,(v.posAlong-9)/20),turn=(v.routeDest==='left'?1:-1)*t*Math.PI/2;v.mesh.rotation.y+=(v.dir===0?turn:v.dir===1?turn:v.dir===2?turn:v.dir===3?turn:0);}
  if(v.posAlong>31){v.mesh.visible=false;}
  if(v.wait>45){v.mesh.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive)o.material.emissiveIntensity=.9});}
 }
 for(const v of remove){trafficLayer.remove(v.mesh);const i=vehicles.indexOf(v);if(i>=0)vehicles.splice(i,1);}
 updateQueues();
}
function networkMetrics(){let q=0,stopped=0,speed=0;for(const v of vehicles){q+=v.speed<2?1:0;speed+=v.speed;}return{q,avg:vehicles.length?speed/vehicles.length:0,congestion:vehicles.length?Math.min(100,Math.round(q/vehicles.length*100)):0};}
function spawnSystem(dt){spawnAccumulator+=dt;if(spawnAccumulator<.58)return;spawnAccumulator=0;if(vehicles.length>145)return;for(const j of junctions){const volume=j.volume*(weatherMode===1?.8:weatherMode===2?.62:1)*(gameTime>120?.95:1);if(Math.random()<volume*.65){const d=['N','E','S','W'][Math.floor(Math.random()*4)];const lane=Math.random()<.72?0:1;const upstream=vehicles.some(v=>v.from===j.id&&v.dir===(['N','E','S','W'].indexOf(d))&&v.posAlong<-45);if(!upstream)spawnVehicle(j,d,lane,Math.random()<.018&&priority>0?'emergency':null);}}}
let spawnAccumulator=0;
function incidentRoll(dt){eventTimer-=dt;if(eventTimer>0||incidentCount>=6)return;eventTimer=23+Math.random()*22;const j=junctions[Math.floor(Math.random()*junctions.length)];const events=[['breakdown','Поломка автомобиля','Одна из полос временно замедлена.'],['block','Дорожные работы','Работы ограничивают движение на подходе.'],['signal','Сбой светофора','Перекрёсток переведён в безопасный режим.']];const e=events[Math.floor(Math.random()*events.length)];if(j.incident)return;j.incident=e[0];incidentCount++;rep=Math.max(0,rep-3);$('event-title').textContent=e[1];$('event-copy').textContent=j.name+' · '+e[2];$('event-card').classList.add('alert');toast(e[1]+': '+j.name);setTimeout(()=>{if(j.incident){j.incident=null;$('event-card').classList.remove('alert');}},16000);}
function showToast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100);}
function chooseJunction(j){selected=j;for(const n of junctions){n.selected=n===j;n.ring.visible=n===j;}updateJunctionList();$('selected-name').textContent=j.name;updateControlUI();}
function updateJunctionList(){const el=$('junction-list');el.innerHTML='';for(const j of junctions){const q=j.queue.ns+j.queue.ew,level=q>13?'jam':q>6?'dense':'free';const b=document.createElement('button');b.className='junction'+(j===selected?' selected':'');b.innerHTML='<span><b>'+j.name+'</b><small>'+q+' АВТО · '+(j.incident?'ИНЦИДЕНТ':(j.auto?'АДАПТИВНО':'РУЧНОЙ РЕЖИМ'))+'</small></span><i class="state-dot '+level+'"></i>';b.addEventListener('click',()=>chooseJunction(j));el.appendChild(b);}}
function updateControlUI(){const j=selected;$('ns-lamp').className='lamp '+(j.phases.ns?'green':'red');$('ew-lamp').className='lamp '+(j.phases.ew?'green':'red');$('ns-state').textContent=j.phases.ns?'ЗЕЛЁНЫЙ СИГНАЛ':'КРАСНЫЙ СИГНАЛ';$('ew-state').textContent=j.phases.ew?'ЗЕЛЁНЫЙ СИГНАЛ':'КРАСНЫЙ СИГНАЛ';$('phase-ns').classList.toggle('active',j.phases.ns);$('phase-ew').classList.toggle('active',j.phases.ew);$('auto-toggle').classList.toggle('on',j.auto);$('auto-state').textContent=j.auto?'ВКЛЮЧЁН':'ВЫКЛЮЧЕН';$('phase-pill').querySelector('span').textContent=j.clearance>0?'ПЕРЕКЛЮЧЕНИЕ ФАЗЫ':j.phases.ns?'ФАЗА СЕВЕР — ЮГ':'ФАЗА ВОСТОК — ЗАПАД';}
function updateHUD(dt){const m=networkMetrics();$('delivered').textContent=delivered;$('progress').style.width=Math.min(100,delivered/120*100)+'%';$('active').textContent=vehicles.length;$('queued').textContent=m.q;$('incidents').textContent=incidentCount;$('throughput').innerHTML=Math.round(Math.max(0,(delivered-lastDelivered)/Math.max(.1,dt)*60))+' <em>авт/мин</em>';$('speed').innerHTML=Math.round(m.avg*3.6)+' <em>км/ч</em>';$('congestion').textContent=m.congestion+'%';$('congestion').style.color=m.congestion>65?'var(--red)':m.congestion>35?'var(--amber)':'var(--mint)';$('budget').textContent='$ '+Math.round(budget).toLocaleString('en-US');$('rating').innerHTML=(rep>90?'A':rep>78?'B':rep>62?'C':'D')+' <span>'+Math.round(rep)+'%</span>';$('efficiency').textContent=Math.round(100-m.congestion)+'%';$('clock').textContent='08:'+String(Math.max(0,Math.floor(60-(gameTime%60)))).padStart(2,'0');$('network-count').textContent=String(junctions.length).padStart(2,'0')+' УЗЛА';lastDelivered=delivered;updateControlUI();updateJunctionList();}
function finishShift(){if(gameOver)return;gameOver=true;paused=true;$('result').classList.remove('hidden');const efficiency=Math.min(100,Math.round(delivered/120*100*.65+rep*.35));$('result-title').textContent=delivered>=120?'Сеть работает идеально.':'Смена завершена';$('result-copy').textContent='Пропущено '+delivered+' автомобилей. Инциденты: '+incidentCount+'. Остаток бюджета: $'+Math.round(budget).toLocaleString('en-US')+'.';$('result-score').textContent=efficiency;}
function resetShift(){for(const v of vehicles)trafficLayer.remove(v.mesh);vehicles.length=0;delivered=0;totalSpawned=0;incidentCount=0;gameTime=0;budget=12500;score=0;rep=96;paused=true;gameStarted=false;gameOver=false;priority=0;eventTimer=16;for(const j of junctions){j.phases={ns:true,ew:false};j.auto=true;j.phaseElapsed=0;j.clearance=0;j.nextPhase=null;j.incident=null;j.queue={ns:0,ew:0};setSignalVisual(j);}for(const j of junctions)for(let k=0;k<6;k++)spawnVehicle(j,['N','E','S','W'][k%4],k%2);chooseJunction(junctions[0]);$('result').classList.add('hidden');$('overlay').classList.remove('hidden');$('event-card').classList.remove('alert');$('event-title').textContent='Сеть работает штатно';$('event-copy').textContent='Ожидание городских инцидентов.';updateHUD(.1);}
function startShift(){gameStarted=true;paused=false;$('overlay').classList.add('hidden');showToast('Смена началась. Управляй потоками.');}
$('start').addEventListener('click',startShift);$('restart').addEventListener('click',resetShift);
$('phase-ns').addEventListener('click',()=>{requestPhase(selected,'ns');showToast('Север — Юг: запрос зелёной фазы');updateControlUI();});
$('phase-ew').addEventListener('click',()=>{requestPhase(selected,'ew');showToast('Восток — Запад: запрос зелёной фазы');updateControlUI();});
$('auto').addEventListener('click',()=>{selected.auto=!selected.auto;selected.phaseElapsed=0;updateControlUI();showToast(selected.auto?'Адаптивное управление включено':'Ручной режим активирован');});
$('priority').addEventListener('click',()=>{if(budget<450){showToast('Недостаточно бюджета');return;}budget-=450;priority=22;for(const j of junctions){j.auto=true;j.phaseElapsed=0;}showToast('Зелёный коридор активирован на 22 секунды');});
$('pause').addEventListener('click',()=>{if(!gameStarted||gameOver)return;paused=!paused;$('pause').textContent=paused?'▶':'Ⅱ';showToast(paused?'Смена приостановлена':'Смена продолжается');});
$('weather').addEventListener('click',()=>{weatherMode=(weatherMode+1)%3;const names=['☀ ЯСНО','☁ ДОЖДЬ','❄ СНЕГ'];$('weather').querySelector('b').textContent=names[weatherMode];if(weatherMode===1){scene.fog.density?.set?.(.006);scene.background.set(0x62747d)}else if(weatherMode===2){scene.background.set(0xb4c2c5)}else scene.background.set(nightMode?0x09131f:0x9aaeb0);showToast(['Погодные условия: ясно','Начался дождь · скорость потока снижена','Снегопад · осторожно, скользкая дорога'][weatherMode]);});
$('time').addEventListener('click',()=>{setNight(!nightMode);$('time').querySelector('b').textContent=nightMode?'НОЧЬ':'ДЕНЬ';$('time').querySelector('span').textContent=nightMode?'☾':'◷';showToast(nightMode?'Ночной режим включён':'Дневной режим включён');});
$('traffic').addEventListener('click',()=>{flowLayer=!flowLayer;for(const j of junctions)j.ring.visible=flowLayer||j===selected;$('traffic').classList.toggle('active',flowLayer);showToast(flowLayer?'Слой загруженности включён':'Слой загруженности выключен');});
$('sound').addEventListener('click',()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'♫':'♩';showToast(soundOn?'Звуковая индикация включена':'Звук выключен');});
for(const j of junctions)setSignalVisual(j);chooseJunction(selected);

// Camera navigation: drag orbit, two-finger pinch zoom, double-tap focus.
let camYaw=.18,camPitch=.74,camDistance=175,camTarget=new THREE.Vector3(10,0,8),pointers=new Map(),drag=null,pinchStart=0,pinchDist=0,lastTap=0;
function updateCamera(){const h=Math.sin(camPitch)*camDistance;camera.position.set(camTarget.x+Math.sin(camYaw)*h,Math.cos(camPitch)*camDistance+5,camTarget.z+Math.cos(camYaw)*h);camera.lookAt(camTarget);}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const p=[...pointers.values()];pinchStart=camDistance;pinchDist=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);drag=null;}else{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};const now=performance.now();if(now-lastTap<300){camTarget.set(selected.x,0,selected.z);camDistance=Math.max(70,camDistance*.72);}lastTap=now;}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const p=[...pointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);camDistance=Math.max(70,Math.min(245,pinchStart*pinchDist/Math.max(1,d)));return;}if(!drag)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5)drag.moved=true;camYaw-=dx*.006;camPitch=Math.max(.48,Math.min(1.12,camPitch+dy*.004));drag.lastX=e.clientX;drag.lastY=e.clientY;});
function pointerEnd(e){if(drag&&!drag.moved&&pointers.size===1){const rect=canvas.getBoundingClientRect(),nx=(e.clientX/rect.width)*2-1,ny=-(e.clientY/rect.height)*2+1;raycaster.setFromCamera(new THREE.Vector2(nx,ny),camera);const hit=raycaster.intersectObjects(junctions.map(j=>j.ring),false)[0];if(hit){const j=junctions.find(a=>a.ring===hit.object);if(j){chooseJunction(j);showToast(j.name);}}}pointers.delete(e.pointerId);drag=null;}
canvas.addEventListener('pointerup',pointerEnd);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;});
const raycaster=new THREE.Raycaster();
canvas.addEventListener('wheel',e=>{camDistance=Math.max(70,Math.min(245,camDistance+e.deltaY*.06));},{passive:true});
let prev=0,uiAccumulator=0;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-prev)/1000||.016);prev=now;if(gameStarted&&!paused&&!gameOver){gameTime+=dt;priority=Math.max(0,priority-dt);updateTraffic(dt);spawnSystem(dt);incidentRoll(dt);if(delivered>=120||gameTime>=shiftSeconds)finishShift();}uiAccumulator+=dt;if(uiAccumulator>.35){updateHUD(uiAccumulator);uiAccumulator=0;}updateCamera();renderer.render(scene,camera);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,isMobile?1.45:1.8));renderer.setSize(innerWidth,innerHeight);}
addEventListener('resize',resize);
resetShift();requestAnimationFrame(frame);
