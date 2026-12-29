import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const COLORS=[0xe1ded2,0xb64d42,0x3f6885,0xd5a64d,0x303a40,0x718c78,0xe9e8e0,0x66556c,0x9aadb0,0x597c9b];
const mat=(c,r=.38,m=.12)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});

export class TrafficSimulation{
  constructor(scene,world){
    this.scene=scene;this.world=world;this.vehicles=[];this.night=false;
    this.phases={ns:true,ew:false};this.auto=true;this.adaptive=false;
    this.phaseTimer=0;this.transitionTimer=0;this.nextPhase=null;this.spawnTimer=0;
    this.passed=0;this.totalSpeed=0;this.queue=0;this.efficiency=100;this.paused=true;
    this.paint=COLORS.map(c=>mat(c));this.glass=mat(0x68868a,.22,.2);
    this.tire=mat(0x141819,.9);this.trim=mat(0x252b2c,.45,.35);this.chrome=mat(0xb7c2bd,.25,.8);
    this.headlightLights=[];this.rushTimer=0;this.rushActive=false;this.incidentTimer=0;
  }
  laneOffset(dir,lane){const v=lane===0?1.8:5.2;return dir===0?-v:dir===1?v:dir===2?v:-v}
  createVehicle(dir,lane,pos){
    const roll=Math.random(),type=roll<.12?'truck':roll<.24?'bus':'car';
    const width=type==='bus'?2.05:type==='truck'?1.9:1.55;
    const length=type==='bus'?5.8:type==='truck'?5.2:3.35;
    const height=type==='bus'?1.05:type==='truck'?.9:.66;
    const g=new THREE.Group(),paint=this.paint[Math.floor(Math.random()*this.paint.length)];
    const body=new THREE.Mesh(new THREE.BoxGeometry(width,height,length),paint);body.position.y=.55+height/2;body.castShadow=true;g.add(body);
    const cab=new THREE.Mesh(new THREE.BoxGeometry(width*.86,.72,type==='bus'?2.0:1.7),this.glass);
    cab.position.set(0,1.22,type==='bus'?-.65:-.2);cab.castShadow=true;g.add(cab);
    if(type==='truck'){const cargo=new THREE.Mesh(new THREE.BoxGeometry(width,1.35,2.7),mat(0xc3c7c1,.65));cargo.position.set(0,1.55,-1.15);cargo.castShadow=true;g.add(cargo)}
    if(type==='bus'){const stripe=new THREE.Mesh(new THREE.BoxGeometry(width+.02,.16,length-.2),mat(0xd5a64d,.5));stripe.position.set(0,.92,0);g.add(stripe)}
    const wheels=type==='bus'?[-2.15,0,2.15]:[-1.45,1.45];
    for(const z of wheels)for(const x of [-width*.53,width*.53]){
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.16,14),this.tire);w.rotation.z=Math.PI/2;w.position.set(x,.34,z);g.add(w);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.17,12),this.chrome);hub.rotation.z=Math.PI/2;hub.position.set(x*1.002,.34,z);g.add(hub);
    }
    const beams=[];
    for(const x of [-width*.3,width*.3]){
      const f=new THREE.Mesh(new THREE.BoxGeometry(.24,.16,.07),mat(0xffe8b3,.25));f.position.set(x,.78,length/2+.025);f.material.emissive=new THREE.Color(0xffe6a3);f.material.emissiveIntensity=1.3;g.add(f);
      const beam=new THREE.SpotLight(0xffe6b5,0,30,Math.PI/8,.55,1.4);beam.position.set(x,.86,length/2-.15);beam.target.position.set(x,.45,10);g.add(beam,beam.target);beams.push(beam);this.headlightLights.push(beam);
      const b=new THREE.Mesh(new THREE.BoxGeometry(.24,.16,.07),mat(0xf04c42,.3));b.position.set(x,.78,-length/2-.025);b.material.emissive=new THREE.Color(0xff241a);b.material.emissiveIntensity=.35;g.add(b);
    }
    this.scene.add(g);
    const v={group:g,dir,lane,pos:pos??((dir===0||dir===2)?-108:108),speed:0,base:(type==='bus'?6.5:type==='truck'?7.2:8.5)+Math.random()*2.2,length,type,beams};
    this.vehicles.push(v);this.place(v);return v;
  }
  place(v){const lane=this.laneOffset(v.dir,v.lane);if(v.dir<2){v.group.position.set(lane,0,v.pos);v.group.rotation.y=v.dir===0?0:Math.PI}else{v.group.position.set(v.pos,0,lane);v.group.rotation.y=v.dir===2?Math.PI/2:-Math.PI/2}}
  setNight(on){this.night=on;this.headlightLights.forEach(l=>{l.intensity=on?3.8:0})}
  reset(){
    this.vehicles.forEach(v=>this.scene.remove(v.group));this.headlightLights=[];this.vehicles=[];
    this.passed=0;this.spawnTimer=0;this.phaseTimer=0;this.transitionTimer=0;this.nextPhase=null;
    this.phases={ns:true,ew:false};this.auto=true;this.adaptive=false;this.rushTimer=0;this.rushActive=false;this.incidentTimer=0;
    for(let dir=0;dir<4;dir++)for(let lane=0;lane<2;lane++)this.createVehicle(dir,lane,(dir===0||dir===2)?-100-lane*9:100+lane*9);
    this.world.setPhases(true,false);
  }
  beginPhase(axis){this.phases={ns:false,ew:false};this.nextPhase=axis;this.transitionTimer=1.15;this.phaseTimer=0;this.world.setPhases(false,false)}
  setPhase(axis){this.auto=false;if(this.phases[axis]&&!this.transitionTimer)return;this.beginPhase(axis)}
  setAuto(value){this.auto=value;this.phaseTimer=0}
  stopDistance(v){if(v.dir===0||v.dir===2)return -14-v.pos;return v.pos-14}
  isBlocked(v){
    const green=v.dir<2?this.phases.ns:this.phases.ew,d=this.stopDistance(v);
    if(!green&&d>=0&&d<v.length/2+5)return true;
    for(const o of this.vehicles){
      if(o===v||o.dir!==v.dir||o.lane!==v.lane)continue;
      const gap=(v.dir===0||v.dir===2)?o.pos-v.pos:v.pos-o.pos;
      if(gap>0&&gap<(v.length+o.length)/2+3.1)return true;
    }
    return false;
  }
  getForecast(seconds){
    const dirs=[0,0,0,0];
    for(const v of this.vehicles)if(v.speed<2)dirs[v.dir]++;
    const ns=dirs[0]+dirs[1],ew=dirs[2]+dirs[3];
    const nsGreen=this.phases.ns&&!this.transitionTimer,ewGreen=this.phases.ew&&!this.transitionTimer;
    const arrival=seconds*(this.rushActive?1.55:.9),nsOut=Math.min(ns+arrival,nsGreen?seconds*1.45:0),ewOut=Math.min(ew+arrival,ewGreen?seconds*1.45:0);
    return Math.max(0,Math.round(this.queue+arrival*2-(nsOut+ewOut)));
  }
  update(dt){
    if(this.paused)return;
    this.phaseTimer+=dt;this.spawnTimer+=dt;this.rushTimer+=dt;
    if(this.rushTimer>52){this.rushTimer=0;this.rushActive=true;this.incidentTimer=15}
    if(this.rushActive){this.incidentTimer-=dt;if(this.incidentTimer<=0)this.rushActive=false}
    if(this.transitionTimer>0){
      this.transitionTimer=Math.max(0,this.transitionTimer-dt);
      if(this.transitionTimer===0&&this.nextPhase){this.phases={ns:this.nextPhase==='ns',ew:this.nextPhase==='ew'};this.nextPhase=null;this.world.setPhases(this.phases.ns,this.phases.ew)}
    }
    const duration=this.adaptive?7.5:12;
    if(this.auto&&this.phaseTimer>=duration&&!this.transitionTimer)this.beginPhase(this.phases.ns?'ew':'ns');
    const spawnEvery=this.rushActive?.66:1.1;
    if(this.spawnTimer>spawnEvery&&this.vehicles.length<56){
      const weights=this.rushActive?[.34,.34,.16,.16]:[.25,.25,.25,.25];
      let r=Math.random(),dir=0;for(;dir<3&&r>weights[dir];dir++)r-=weights[dir];
      const lane=Math.floor(Math.random()*2),clear=!this.vehicles.some(v=>v.dir===dir&&v.lane===lane&&((dir===0||dir===2)?v.pos<-88:v.pos>88));
      if(clear)this.createVehicle(dir,lane);this.spawnTimer=0;
    }
    let speed=0,queue=0;
    for(let i=this.vehicles.length-1;i>=0;i--){
      const v=this.vehicles[i],blocked=this.isBlocked(v),target=blocked?0:v.base;
      v.speed+=(target-v.speed)*Math.min(1,dt*(blocked?7:2.3));
      const sign=(v.dir===0||v.dir===2)?1:-1;v.pos+=sign*v.speed*dt;this.place(v);
      if(v.speed<1.1)queue++;speed+=v.speed;
      if(Math.abs(v.pos)>116){this.scene.remove(v.group);this.vehicles.splice(i,1);this.passed++}
    }
    this.queue=queue;this.totalSpeed=this.vehicles.length?speed/this.vehicles.length*3.6:0;
    this.efficiency=Math.max(0,Math.min(100,Math.round(this.totalSpeed/75*75+(1-this.vehicles.length/56)*25)));
  }
}