import * as THREE from 'three';
import {CityWorld} from './world.js';
import {TrafficSimulation} from './traffic.js';

const mount=document.querySelector('#viewport');
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9ba99e);scene.fog=new THREE.Fog(0x9ba99e,100,230);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,320);camera.position.set(0,62,69);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xeaf4ef,0x52604d,2.15));
const sun=new THREE.DirectionalLight(0xffe3bd,3.0);sun.position.set(-36,65,28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-105;sun.shadow.camera.right=105;sun.shadow.camera.top=105;sun.shadow.camera.bottom=-105;sun.shadow.bias=-.0002;scene.add(sun);
const world=new CityWorld(scene),sim=new TrafficSimulation(scene,world);
const $=id=>document.getElementById(id);
let started=false,paused=false,tool='inspect',night=false,toastTimer=0;
function notify(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='Касайся светофоров или используй центр управления',2600)}
function updateUI(){
 $('stat-cars').textContent=sim.vehicles.length;$('stat-speed').textContent=Math.round(sim.totalSpeed);$('stat-efficiency').innerHTML=sim.efficiency+'<small>%</small>';
 $('objective-count').textContent=Math.min(sim.passed,80)+' / 80';$('objective-progress').style.width=Math.min(100,sim.passed/80*100)+'%';
 $('congestion-bar').style.width=Math.min(100,sim.queue/45*100)+'%';
 $('congestion-text').textContent=sim.queue>30?'Критическая':sim.queue>16?'Высокая':sim.queue>7?'Умеренная':'Низкая';
 $('congestion-bar').style.background=sim.queue>30?'#ee6c61':sim.queue>16?'#e8bc70':'#80d49b';
 $('ns-state').textContent=sim.phases.ns?'ЗЕЛЁНЫЙ СИГНАЛ':'КРАСНЫЙ СИГНАЛ';$('ew-state').textContent=sim.phases.ew?'ЗЕЛЁНЫЙ СИГНАЛ':'КРАСНЫЙ СИГНАЛ';
 $('ns-button').classList.toggle('active',sim.phases.ns);$('ew-button').classList.toggle('active',sim.phases.ew);
 if(sim.passed>=80&&sim.totalSpeed>=35&&!$('result-modal').classList.contains('shown')){$('result-modal').classList.remove('hidden');$('result-modal').classList.add('shown');$('result-description').textContent='Пропущено '+sim.passed+' автомобилей. Средняя скорость потока — '+Math.round(sim.totalSpeed)+' км/ч.'}
}
$('ns-button').onclick=()=>{sim.setPhase('ns');$('auto-button').classList.remove('selected');$('auto-button').innerHTML='АВТОФАЗЫ <b>ВЫКЛ</b>';notify('Зелёный сигнал: север — юг')};
$('ew-button').onclick=()=>{sim.setPhase('ew');$('auto-button').classList.remove('selected');$('auto-button').innerHTML='АВТОФАЗЫ <b>ВЫКЛ</b>';notify('Зелёный сигнал: восток — запад')};
$('auto-button').onclick=()=>{sim.setAuto(!sim.auto);$('auto-button').classList.toggle('selected',sim.auto);$('auto-button').innerHTML='АВТОФАЗЫ <b>'+(sim.auto?'ВКЛ':'ВЫКЛ')+'</b>';notify(sim.auto?'Автоматическое управление включено':'Ручное управление включено')};
$('adaptive-button').onclick=()=>{sim.adaptive=!sim.adaptive;$('adaptive-button').classList.toggle('selected',sim.adaptive);notify(sim.adaptive?'Адаптивные фазы активированы':'Стандартная длительность фаз')};
$('pause-button').onclick=()=>{paused=!paused;sim.paused=paused;$('pause-button').textContent=paused?'▶':'Ⅱ';notify(paused?'Симуляция остановлена':'Симуляция продолжена')};
$('restart-button').onclick=()=>{sim.reset();sim.paused=!started||paused;$('result-modal').classList.add('hidden');$('result-modal').classList.remove('shown');notify('Операция перезапущена')};
$('next-level').onclick=()=>{$('result-modal').classList.add('hidden');$('result-modal').classList.remove('shown');sim.reset();notify('Следующая операция скоро будет доступна')};
$('start-button').onclick=()=>{$('start-screen').classList.add('hidden');started=true;paused=false;sim.paused=false;notify('Операция началась. Разгрузи перекрёсток.')};
document.querySelectorAll('.tool').forEach(button=>button.onclick=()=>{document.querySelectorAll('.tool').forEach(b=>b.classList.remove('active'));button.classList.add('active');tool=button.dataset.tool;notify(({inspect:'Обзор: вращай и приближай камеру.',signal:'Светофор: выбери сигнал на перекрёстке.',road:'Режим полос: анализируй геометрию движения.',priority:'Приоритет: изучай конфликтующие потоки.'})[tool])});
let targetYaw=0,targetDistance=93,targetPolar=.66,drag=null;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5)drag.moved=true;if(drag.moved){targetYaw-=dx*.006;targetPolar=Math.max(.35,Math.min(1.05,targetPolar+dy*.004))}drag.lastX=e.clientX;drag.lastY=e.clientY});
renderer.domElement.addEventListener('pointerup',e=>{if(drag&&!drag.moved){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const candidates=world.signals.flatMap(s=>s.bulbs);const hits=raycaster.intersectObjects(candidates,false);if(hits.length){const axis=hits[0].object.userData.signalAxis;sim.setPhase(axis);$('auto-button').classList.remove('selected');$('auto-button').innerHTML='АВТОФАЗЫ <b>ВЫКЛ</b>';notify('Фаза переключена касанием сигнала')}}drag=null});
renderer.domElement.addEventListener('pointercancel',()=>drag=null);
function zoom(f){targetDistance=Math.max(38,Math.min(145,targetDistance*f))}$('zoom-in').onclick=()=>zoom(.85);$('zoom-out').onclick=()=>zoom(1.18);$('camera-reset').onclick=()=>{targetYaw=0;targetPolar=.66;targetDistance=93};
$('night').onclick=()=>{night=!night;scene.background.set(night?0x17242a:0x9ba99e);scene.fog.color.copy(scene.background);sun.intensity=night?.55:3;notify(night?'Ночной режим':'Дневной режим')};
let last=0,uiTime=0;
function animate(t){requestAnimationFrame(animate);const dt=Math.min(.04,(t-last)/1000||.016);last=t;sim.update(dt);uiTime+=dt;if(uiTime>.2){updateUI();uiTime=0}
 const horizontal=Math.sin(targetPolar)*targetDistance;const desired=new THREE.Vector3(Math.sin(targetYaw)*horizontal,Math.cos(targetPolar)*targetDistance,Math.cos(targetYaw)*horizontal);
 camera.position.lerp(desired,.055);camera.lookAt(0,0,0);renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});
sim.reset();sim.paused=true;updateUI();animate(0);
