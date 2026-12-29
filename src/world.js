import * as THREE from 'three';
const mat=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export class CityWorld{
 constructor(scene){this.scene=scene;this.signals=[];this.makeGround();this.makeRoadNetwork();this.makeDistrict();this.makeStreetFurniture();this.makeSignals()}
 box(w,h,d,m,x,y,z,cast=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;this.scene.add(o);return o}
 makeGround(){const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,260),mat(0x788b75));ground.rotation.x=-Math.PI/2;ground.position.y=-.22;ground.receiveShadow=true;this.scene.add(ground);const island=mat(0x87967d);for(const[x,z]of[[-29,-29],[29,-29],[-29,29],[29,29],[-68,-29],[68,-29],[-68,29],[68,29]])this.box(27,.12,27,island,x,-.13,z,false)}
 makeRoadNetwork(){
  const asphalt=mat(0x30383a),curb=mat(0xb9b7a9),white=mat(0xe9e6d9),yellow=mat(0xe6bd67),side=mat(0x9da99a);
  this.box(24,.2,190,asphalt,0,-.02,0);this.box(190,.2,24,asphalt,0,-.02,0);
  for(const s of [-1,1]){this.box(1.3,.24,190,curb,s*12.65,-.01,0);this.box(190,.24,1.3,curb,0,-.01,s*12.65)}
  // Lane separators: dashed white lines; double yellow center lines.
  for(let z=-91;z<91;z+=7){if(Math.abs(z)<17)continue;this.box(.13,.025,3.2,white,0,.105,z,false)}
  for(let x=-91;x<91;x+=7){if(Math.abs(x)<17)continue;this.box(3.2,.025,.13,white,x,.105,0,false)}
  for(const x of [-.22,.22])this.box(.12,.03,190,yellow,x,.11,0,false);
  for(const z of [-.22,.22])this.box(190,.03,.12,yellow,0,.11,z,false);
  // Crosswalks and stop bars on all approaches.
  for(const s of [-1,1])for(let i=-5;i<=5;i++){
   this.box(.72,.035,3.4,white,i*1.35,.13,s*16.8,false);
   this.box(3.4,.035,.72,white,s*16.8,.13,i*1.35,false);
  }
  for(const s of [-1,1]){this.box(9,.04,.42,white,0,.14,s*14,false);this.box(.42,.04,9,white,s*14,.14,0,false)}
  // Side streets and sidewalks.
  for(const x of [-43,43]){this.box(10,.16,190,asphalt,x,-.02,0);this.box(1,.22,190,curb,x-5.5,0,0,false);this.box(1,.22,190,curb,x+5.5,0,0,false)}
  for(const z of [-43,43]){this.box(190,.16,10,asphalt,0,-.02,z);this.box(190,.22,1,curb,0,0,z-5.5,false);this.box(190,.22,1,curb,0,0,z+5.5,false)}
  // Green medians / planted corners frame the junction.
  for(const[x,z]of[[-17,-17],[17,-17],[-17,17],[17,17]]){this.box(5,.25,5,side,x,.03,z,false);this.box(3.8,.12,3.8,mat(0x66805c),x,.22,z,false)}
 }
 makeDistrict(){
  const facade=[0xbab5a8,0xa7aaa0,0xc3b9a7,0x939f99,0xc9c0af,0x9ca9a2].map(c=>mat(c)),windows=mat(0x547579,.28,.18),roof=mat(0x69716a);
  const blocks=[[-29,-29,21,21,23],[-68,-29,25,24,30],[29,-29,21,21,31],[68,-29,25,24,19],[-29,29,21,21,28],[-68,29,25,24,18],[29,29,21,21,35],[68,29,25,24,25],[-29,-70,21,23,16],[29,-70,21,23,21],[-29,70,21,23,24],[29,70,21,23,17]];
  blocks.forEach((b,index)=>{const[x,z,w,d,h]=b;this.box(w,h,d,facade[index%facade.length],x,h/2,z);this.box(w+.4,.38,d+.4,roof,x,h+.19,z,false);const cols=Math.floor(w/3.2),floors=Math.floor(h/3.2);for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){const xx=x-w/2+1.5+c*3,yy=1.5+f*3;for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.3,.07),windows);win.position.set(xx,yy,z+side*(d/2+.045));this.scene.add(win)}}});
 }
 tree(x,z,s=1){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.15*s,.23*s,1.8*s,8),mat(0x70543a));trunk.position.set(x,.9*s,z);this.scene.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.2*s,2),mat(0x52744d));crown.position.set(x,2.35*s,z);crown.castShadow=true;this.scene.add(crown)}
 makeStreetFurniture(){for(let x=-80;x<=80;x+=9){if(Math.abs(x)<17)continue;this.tree(x,16,.8);this.tree(x,-16,.8)}for(let z=-80;z<=80;z+=9){if(Math.abs(z)<17)continue;this.tree(16,z,.8);this.tree(-16,z,.8)}}
 makeSignals(){
  const pole=mat(0x202827,.5,.25),housing=mat(0x151d1c,.4,.2),red=new THREE.MeshStandardMaterial({color:0xff493f,emissive:0xff231b,emissiveIntensity:.1}),amber=new THREE.MeshStandardMaterial({color:0xffc34d,emissive:0xff9d20,emissiveIntensity:.1}),green=new THREE.MeshStandardMaterial({color:0x50ed91,emissive:0x16c96b,emissiveIntensity:.1});
  for(const[x,z,axis]of[[-9,-15,'ns'],[9,15,'ns'],[15,-9,'ew'],[-15,9,'ew']]){
   const p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,4.6,10),pole);p.position.set(x,2.3,z);p.castShadow=true;this.scene.add(p);
   const arm=new THREE.Mesh(new THREE.BoxGeometry(1.5,.13,.13),pole);arm.position.set(x+(axis==='ns'?.5:0),4.45,z+(axis==='ew'?.5:0));this.scene.add(arm);
   const h=new THREE.Mesh(new THREE.BoxGeometry(.92,2.35,.78),housing);h.position.set(x,4.65,z);h.castShadow=true;this.scene.add(h);
   const bulbs=[red,amber,green].map((m,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.27,20,16),m.clone());b.position.set(x,5.35-i*.7,z+.405);this.scene.add(b);return b});
   const visor=new THREE.Mesh(new THREE.BoxGeometry(1.08,.12,.95),pole);visor.position.set(x,5.92,z+.4);this.scene.add(visor);
   this.signals.push({x,z,axis,bulbs});
  }this.setPhases(true,false)
 }
 setPhases(ns,ew){for(const s of this.signals){const go=s.axis==='ns'?ns:ew;s.bulbs.forEach((b,i)=>{const on=i===(go?2:0);b.material.emissiveIntensity=on?2.1:.04;b.material.color.set(on?(go?0x63ed92:0xff5147):0x303735)})}}
}