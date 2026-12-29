import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {CityWorld} from './world.js';
import {TrafficSimulation} from './traffic.js';
const $=id=>document.getElementById(id),mount=$('viewport'),scene=new THREE.Scene();
scene.background=new THREE.Color(0x71838a);scene.fog=new THREE.Fog(0x71838a,125,280);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,420);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd8e7f2,0x26342d,1.45));const fill=new THREE.AmbientLight(0xc3d8e6,.35);scene.add(fill);
const sun=new THREE.DirectionalLight(0xffdfb5,2.1);sun.position.set(-45,85,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-115;sun.shadow.camera.right=115;sun.shadow.camera.top=115;sun.shadow.camera.bottom=-115;sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;scene.add(sun);
const world=new CityWorld(scene),sim=new TrafficSimulation(scene,world);
let started=false,paused=false,night=false,timeLeft=180,score=0,cash=2500,rating=100,priorityCooldown=0,boostTimer=0,lastPassed=0,lastPenalty=0,uiTimer=0,gameEnded=false,toastTimer=0;
function toast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100)}
function updateUI(){
 $('score').textContent=String(score).padStart(4,'0');$('cash').textContent='₽ '+cash.toLocaleString('ru-RU');$('rating').textContent=rating+'%';
 $('timer').textContent=String(Math.floor(timeLeft/60)).padStart(2,'0')+':'+String(Math.ceil(timeLeft%60)).padStart(2,'0');
 $('objective-count').textContent=Math.min(sim.passed,40)+' / 40';$('objective-progress').style.width=Math.min(100,sim.passed/40*100)+'%';$('passed').textContent=sim.passed;$('queue').textContent=sim.queue;
 $('ns-lamp').classList.toggle('red',!sim.phases.ns);$('ew-lamp').classList.toggle('red',!sim.phases.ew);
 $('ns-status').textContent=sim.phases.ns?'ЗЕЛЁНЫЙ · МОЖНО ЕХАТЬ':'КРАСНЫЙ · ОЖИДАНИЕ';$('ew-status').textContent=sim.phases.ew?'ЗЕЛЁНЫЙ · МОЖНО ЕХАТЬ':'КРАСНЫЙ · ОЖИДАНИЕ';
 $('ns-button').classList.toggle('active',!sim.auto&&sim.phases.ns);$('ew-button').classList.toggle('active',!sim.auto&&sim.phases.ew);$('auto-button').classList.toggle('active',sim.auto);
 $('mode-label').textContent=sim.auto?'АВТОРЕЖИМ':'РУЧНОЕ УПРАВЛЕНИЕ';$('priority-hint').textContent=priorityCooldown>0?'Перезарядка '+Math.ceil(priorityCooldown)+'с':'Ускорить поток · ₽300';
 if($('forecast'))$('forecast').textContent=sim.getForecast(120)+' машин';
}
function endGame(won){if(gameEnded)return;gameEnded=true;sim.paused=true;$('end-screen').classList.remove('hidden');$('end-kicker').textContent=won?'ОПЕРАЦИЯ ВЫПОЛНЕНА':'ВРЕМЯ ВЫШЛО';$('end-title').textContent=won?'Город снова движется.':'Город перегружен.';$('end-copy').textContent=won?'Ты провёл 40 машин через перекрёсток. Отличная работа диспетчера.':'Попробуй менять фазы заранее и не позволяй очередям блокировать перекрёсток.';$('end-score').textContent=String(score).padStart(4,'0')}
function startGame(){if(started)return;started=true;paused=false;sim.paused=false;$('start-screen').classList.add('hidden');toast('Операция началась. Следи за очередями.')}
function resetGame(){sim.reset();sim.paused=true;started=false;paused=false;gameEnded=false;timeLeft=180;score=0;cash=2500;rating=100;priorityCooldown=0;boostTimer=0;lastPassed=0;lastPenalty=0;$('end-screen').classList.add('hidden');$('start-screen').classList.remove('hidden');$('pause-button').textContent='Ⅱ';updateUI()}
$('start-button').addEventListener('click',startGame);$('retry-button').addEventListener('click',resetGame);
$('ns-button').addEventListener('click',()=>{if(started&&!paused){sim.setPhase('ns');toast('Север — Юг: зелёный коридор');updateUI()}});
$('ew-button').addEventListener('click',()=>{if(started&&!paused){sim.setPhase('ew');toast('Восток — Запад: зелёный коридор');updateUI()}});
$('auto-button').addEventListener('click',()=>{if(started&&!paused){sim.setAuto(!sim.auto);toast(sim.auto?'Автоматический режим включён':'Ручное управление');updateUI()}});
$('priority-button').addEventListener('click',()=>{if(!started||paused)return;if(priorityCooldown>0)return toast('Приоритет ещё перезаряжается');if(cash<300)return toast('Недостаточно бюджета');cash-=300;priorityCooldown=30;boostTimer=16;sim.setAuto(true);sim.setBoost(true);toast('Приоритет активирован · ускоренная адаптация');updateUI()});
$('pause-button').addEventListener('click',()=>{if(!started||gameEnded)return;paused=!paused;sim.paused=paused;$('pause-button').textContent=paused?'▶':'Ⅱ';toast(paused?'Пауза':'Игра продолжается')});
$('night-button').addEventListener('click',()=>{night=!night;world.setNight(night);sim.setNight(night);scene.background.set(night?0x08121d:0x71838a);scene.fog.color.copy(scene.background);sun.intensity=night?.12:2.1;fill.intensity=night?.16:.35;$('night-button').textContent=night?'☀ ДЕНЬ':'☾ НОЧЬ';toast(night?'Ночной город':'Дневной город')});
let yaw=0,polar=.73,distance=125,drag=null,pointers=new Map(),pinchBase=0,pinchDistance=0;const canvas=renderer.domElement;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const p=[...pointers.values()];pinchBase=distance;pinchDistance=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);drag=null}else drag={lastX:e.clientX,lastY:e.clientY}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const p=[...pointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);distance=Math.max(52,Math.min(190,pinchBase*pinchDistance/Math.max(1,d)));return}if(!drag)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;yaw-=dx*.006;polar=Math.max(.35,Math.min(1.05,polar+dy*.004));drag.lastX=e.clientX;drag.lastY=e.clientY});
function pointerUp(e){pointers.delete(e.pointerId);drag=null}canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);
let previous=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-previous)/1000||.016);previous=now;
 if(started&&!paused&&!gameEnded){sim.update(dt);timeLeft=Math.max(0,timeLeft-dt);priorityCooldown=Math.max(0,priorityCooldown-dt);boostTimer=Math.max(0,boostTimer-dt);if(boostTimer===0)sim.setBoost(false);
  if(sim.passed>lastPassed){const diff=sim.passed-lastPassed;lastPassed=sim.passed;score+=diff*100;cash+=diff*35;rating=Math.min(100,rating+diff);if(sim.passed>=40)endGame(true)}
  if(sim.queue>15&&now-lastPenalty>5000){rating=Math.max(0,rating-2);lastPenalty=now}if(timeLeft<=0)endGame(false);
 }
 uiTimer+=dt;if(uiTimer>.2){updateUI();uiTimer=0}
 const h=Math.sin(polar)*distance,target=new THREE.Vector3(Math.sin(yaw)*h,Math.cos(polar)*distance,Math.cos(yaw)*h);camera.position.lerp(target,.065);camera.lookAt(0,0,0);renderer.render(scene,camera)
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))}
addEventListener('resize',resize);sim.reset();sim.paused=true;camera.position.set(0,89,92);camera.lookAt(0,0,0);updateUI();requestAnimationFrame(animate);