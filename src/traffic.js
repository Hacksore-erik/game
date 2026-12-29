import * as THREE from 'three';
const colors=[0xd9d4c7,0xb94f43,0x3e6683,0xd3a64e,0x333b40,0x719078,0xe7e5db,0x6d5864,0x9babb0];
const material=(c,r=.38,m=.15)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
export class TrafficSimulation{
 constructor(scene,world){this.scene=scene;this.world=world;this.vehicles=[];this.phases={ns:true,ew:false};this.auto=true;this.adaptive=false;this.phaseTimer=0;this.spawnTimer=0;this.passed=0;this.totalSpeed=0;this.queue=0;this.efficiency=100;this.paused=true;this.makeMaterials()}
 makeMaterials(){this.paint=colors.map(c=>material(c));this.glass=material(0x68868a,.23,.22);this.tire=material(0x151819,.9,0);this.lamp=material(0xffe6a8,.3);this.brake=material(0xe95045,.32)}
 createVehicle(dir,lane){
  const g=new THREE.Group(),paint=this.paint[Math.floor(Math.random()*this.paint.length)];
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.55,.65,3.25),paint);body.position.y=.69;body.castShadow=true;body.receiveShadow=true;g.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.34,.72,1.68),this.glass);cabin.position.set(0,1.28,-.18);cabin.castShadow=true;g.add(cabin);
  const hood=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,.65),paint);hood.position.set(0,1.0,1.05);g.add(hood);
  for(const x of [-.83,.83])for(const z of [-1.03,1.03]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.17,16),this.tire);w.rotation.z=Math.PI/2;w.position.set(x,.36,z);g.add(w)}
  for(const x of [-.5,.5]){const f=new THREE.Mesh(new THREE.BoxGeometry(.24,.17,.07),this.lamp);f.position.set(x,.7,1.64);g.add(f);const b=new THREE.Mesh(new THREE.BoxGeometry(.24,.17,.07),this.brake);b.position.set(x,.7,-1.64);g.add(b)}
  this.scene.add(g);
  const v={group:g,dir,lane,pos:dir===0?-90:dir===1?90:dir===2?-90:90,speed:0,base:8.5+Math.random()*3.5,turn:Math.random()<.17,turnProgress:0,stopped:false};
  this.vehicles.push(v);return v;
 }
 reset(){for(const v of this.vehicles)this.scene.remove(v.group);this.vehicles=[];this.passed=0;this.spawnTimer=0;this.phaseTimer=0;this.phases={ns:true,ew:false};this.auto=true;this.adaptive=false;for(let i=0;i<28;i++)this.createVehicle(i%4,Math.random()<.5?-1:1);this.world.setPhases(true,false)}
 setPhase(axis){this.phases={ns:axis==='ns',ew:axis==='ew'};this.auto=false;this.phaseTimer=0;this.world.setPhases(this.phases.ns,this.phases.ew)}
 setAuto(value){this.auto=value;this.phaseTimer=0}
 getPosition(v){const lane=v.lane*2.7;return v.dir<2?new THREE.Vector3(lane,0,v.pos):new THREE.Vector3(v.pos,0,lane)}
 isBlocked(v){
  const vertical=v.dir<2,green=vertical?this.phases.ns:this.phases.ew,p=this.getPosition(v);
  const dist=vertical?(v.dir===0?-p.z-9:p.z-9):(v.dir===2?-p.x-9:p.x-9);
  if(!green&&dist>0&&dist<13)return true;
  for(const other of this.vehicles){if(other===v||other.dir!==v.dir||other.lane!==v.lane)continue;
   const gap=v.dir===0?other.pos-v.pos:v.dir===1?v.pos-other.pos:v.dir===2?other.pos-v.pos:v.pos-other.pos;
   if(gap>0&&gap<6.3)return true;
  }return false;
 }
 update(dt){
  if(this.paused)return;
  this.phaseTimer+=dt;this.spawnTimer+=dt;
  const phaseLength=this.adaptive?7.5:11.5;
  if(this.auto&&this.phaseTimer>=phaseLength){this.phases={ns:!this.phases.ns,ew:!this.phases.ew};this.phaseTimer=0;this.world.setPhases(this.phases.ns,this.phases.ew)}
  if(this.spawnTimer>=.68&&this.vehicles.length<115){this.createVehicle(Math.floor(Math.random()*4),Math.random()<.5?-1:1);this.spawnTimer=0}
  let speed=0,queue=0;
  for(let i=this.vehicles.length-1;i>=0;i--){
   const v=this.vehicles[i],blocked=this.isBlocked(v),target=blocked?0:v.base;
   v.speed+=(target-v.speed)*Math.min(1,dt*3.8);
   const sign=(v.dir===0||v.dir===2)?1:-1;v.pos+=sign*v.speed*dt;
   const p=this.getPosition(v);v.group.position.copy(p);
   if(v.dir===0)v.group.rotation.y=Math.PI;else if(v.dir===1)v.group.rotation.y=0;else if(v.dir===2)v.group.rotation.y=Math.PI/2;else v.group.rotation.y=-Math.PI/2;
   if(v.speed<1.1)queue++;speed+=v.speed;
   if(Math.abs(v.pos)>100){this.scene.remove(v.group);this.vehicles.splice(i,1);this.passed++}
  }
  this.queue=queue;this.totalSpeed=this.vehicles.length?speed/this.vehicles.length*3.6:0;
  const density=this.vehicles.length/115;this.efficiency=Math.max(0,Math.min(100,Math.round(this.totalSpeed/75*75+(1-density)*25)));
 }
}
