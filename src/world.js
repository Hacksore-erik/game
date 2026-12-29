import * as THREE from 'three';
const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export class CityWorld{
 constructor(scene){
  this.scene=scene;this.signals=[];this.roads=[];this.buildings=[];this.makeGround();this.makeRoadNetwork();this.makeDistrict();this.makeStreetFurniture();this.makeSignals();
 }
 box(w,h,d,m,x,y,z,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;this.scene.add(o);return o}
 makeGround(){
  const grass=mat(0x84917a),ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.2;ground.receiveShadow=true;this.scene.add(ground);
  const patches=mat(0x71866c);for(let x=-100;x<=100;x+=34)for(let z=-100;z<=100;z+=34){if(Math.abs(x)<20||Math.abs(z)<20)continue;this.box(25,.03,25,patches,x,-.08,z,false)}
 }
 makeRoadNetwork(){
  const asphalt=mat(0x343b3c),curb=mat(0xb9b5a8),paint=mat(0xe4ddc9);
  // Four-lane boulevards and a broad urban intersection.
  this.box(24,.18,150,asphalt,0,-.02,0);this.box(150,.18,24,asphalt,0,-.02,0);
  this.box(24,.19,24,asphalt,0,-.005,0);
  for(const s of [-1,1]){this.box(2,.27,150,curb,s*13,-.02,0);this.box(150,.27,2,curb,0,-.02,s*13)}
  for(let z=-72;z<72;z+=5.5){if(Math.abs(z)<14)continue;this.box(.12,.025,2.4,paint,0,.09,z,false)}
  for(let x=-72;x<72;x+=5.5){if(Math.abs(x)<14)continue;this.box(2.4,.025,.12,paint,x,.09,0,false)}
  for(let i=-5;i<=5;i++){this.box(.72,.035,3.8,paint,i*1.35,.105,-13,false);this.box(.72,.035,3.8,paint,i*1.35,.105,13,false);this.box(3.8,.035,.72,paint,-13,.105,i*1.35,false);this.box(3.8,.035,.72,paint,13,.105,i*1.35,false)}
  // Side streets extend into the neighborhood.
  for(const x of [-43,43]){this.box(10,.15,150,asphalt,x,-.025,0);for(let z=-65;z<65;z+=6)this.box(.1,.025,2,paint,x,.07,z,false)}
  for(const z of [-43,43]){this.box(150,.15,10,asphalt,0,-.025,z);for(let x=-65;x<65;x+=6)this.box(2,.025,.1,paint,x,.07,z,false)}
 }
 makeDistrict(){
  const facade=[0xbab5a8,0xa7aaa0,0xc3b9a7,0x939f99,0xc9c0af,0x9ca9a2].map(c=>mat(c));
  const windows=mat(0x58777a,.3,.22),roof=mat(0x69716a);
  const blocks=[[-29,-29,21,21,23],[-68,-29,25,24,30],[29,-29,21,21,31],[68,-29,25,24,19],[-29,29,21,21,28],[-68,29,25,24,18],[29,29,21,21,35],[68,29,25,24,25],[-29,-70,21,23,16],[29,-70,21,23,21],[-29,70,21,23,24],[29,70,21,23,17]];
  blocks.forEach((b,index)=>{
   const [x,z,w,d,h]=b;this.box(w,h,d,facade[index%facade.length],x,h/2,z);this.box(w+.4,.38,d+.4,roof,x,h+.19,z,false);
   const cols=Math.floor(w/3.2),floors=Math.floor(h/3.2);
   for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){const xx=x-w/2+1.5+c*3,yy=1.5+f*3;
    for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.3,.07),windows);win.position.set(xx,yy,z+side*(d/2+.045));this.scene.add(win)}
   }
   for(let k=0;k<2;k++)this.box(1.5,.75,1.4,roof,x+(k-.5)*w*.38,h+.55,z,false);
  });
  // A plaza with paths and layered greenery.
  const plaza=mat(0xa6a38f);this.box(22,.08,17,plaza,-29,0,0,false);
 }
 tree(x,z,s=1){
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15*s,.23*s,1.8*s,8),mat(0x70543a));trunk.position.set(x,.9*s,z);this.scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2*s,2),mat([0x45684b,0x56794e,0x668454][Math.floor(Math.random()*3)]));crown.position.set(x,2.35*s,z);crown.castShadow=true;this.scene.add(crown);
 }
 makeStreetFurniture(){
  for(let x=-80;x<=80;x+=9){if(Math.abs(x)<17)continue;this.tree(x,16,.8);this.tree(x,-16,.8)}
  for(let z=-80;z<=80;z+=9){if(Math.abs(z)<17)continue;this.tree(16,z,.8);this.tree(-16,z,.8)}
  const pole=mat(0x343c3a),lamp=mat(0xf4dfad,.3);
  for(const [x,z] of [[-17,-17],[17,-17],[-17,17],[17,17]]){
   const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,5,8),pole);p.position.set(x,2.5,z);this.scene.add(p);
   const arm=this.box(.14,.14,2,pole,x,4.7,z+(z<0?1:-1),false);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),lamp);bulb.position.set(x,4.55,z+(z<0?2:-2));this.scene.add(bulb);
  }
 }
 makeSignals(){
  const pole=mat(0x272e2c),housing=mat(0x202725),bulbMats=[0xe84f42,0xe9b84e,0x54c77b].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0.05}));
  const configs=[[-8,-15,'ns'],[8,15,'ns'],[15,-8,'ew'],[-15,8,'ew']];
  for(const [x,z,axis] of configs){
   const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.17,4.2,8),pole);p.position.set(x,2.1,z);p.castShadow=true;this.scene.add(p);
   const h=new THREE.Mesh(new THREE.BoxGeometry(.8,2,.65),housing);h.position.set(x,4.5,z);this.scene.add(h);const bulbs=[];
   for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.235,20,16),bulbMats[i].clone());b.position.set(x,5.08-i*.62,z+.34);b.userData.signalAxis=axis;this.scene.add(b);bulbs.push(b)}
   this.signals.push({x,z,axis,bulbs});
  }
  this.setPhases(true,false);
 }
 setPhases(ns,ew){for(const s of this.signals){const green=s.axis==='ns'?ns:ew;s.bulbs.forEach((b,i)=>{const on=i===(green?2:0);b.material.emissiveIntensity=on?1.8:.04;b.material.color.set(on?(green?0x63ed92:0xff5147):0x343b38)})}}
}
