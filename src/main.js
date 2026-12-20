import * as THREE from 'three';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import {makeCity,makeVehicle,makePerson} from './openworld.js';
import {addRecipeFactory,makeRecipeTruck} from './recipe-world.js';
const app=document.querySelector('#app'),scene=new THREE.Scene();scene.background=new THREE.Color(0x8db6cf);scene.fog=new THREE.Fog(0x8db6cf,130,650);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,1200),renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;app.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc5e4ff,0x536044,1.35));const sun=new THREE.DirectionalLight(0xffe0b6,2.4);sun.position.set(-120,180,90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-160;sun.shadow.camera.right=160;sun.shadow.camera.top=160;sun.shadow.camera.bottom=-160;scene.add(sun);
const city=makeCity(scene),traffic=[],vehicleRoots=[],colors=[0x9d342e,0x263e60,0xb9b8b0,0x426b51,0x171b20,0xb18c45];
for(let i=0;i<24;i++){
 const v=makeVehicle(colors[i%colors.length]),axis=i%2?'x':'z',dir=i%4<2?1:-1,road=((Math.floor(i/4)%9)-4)*90,progress=-390+Math.floor(i/4)*122+(i%2)*38;
 if(axis==='z'){v.position.set(road+(dir>0?3.2:-3.2),0,progress);v.rotation.y=dir>0?0:Math.PI}
 else{v.position.set(progress,0,road+(dir>0?-3.2:3.2));v.rotation.y=dir>0?Math.PI/2:-Math.PI/2}
 scene.add(v);vehicleRoots.push(v);traffic.push({mesh:v,speed:9+(i%5)*1.4,axis,dir});
}
const player=makePerson();player.position.set(4,0,4);scene.add(player);const parked=[];
for(let i=0;i<12;i++){const v=makeVehicle(colors[(i+2)%colors.length]);v.position.set(i===0?15:(i%2?14:-14),0,i===0?4:-300+i*48);v.rotation.y=i%2?Math.PI/2:-Math.PI/2;scene.add(v);vehicleRoots.push(v);parked.push(v)}
const recipeBase=addRecipeFactory(scene,city.colliders);
const recipeTruck=makeRecipeTruck();recipeTruck.position.copy(recipeBase.garage).add(new THREE.Vector3(0,0,3));recipeTruck.rotation.y=0;scene.add(recipeTruck);parked.push(recipeTruck);
for(const [x,z,color] of [[-75,194,0x263e60],[-63,194,0xb9b8b0],[-27,194,0x426b51],[-15,194,0x171b20]]){
 const lotCar=makeVehicle(color);lotCar.position.set(x,0,z);lotCar.rotation.y=0;scene.add(lotCar);parked.push(lotCar);vehicleRoots.push(lotCar);
}

// Replace procedural placeholder cars with a licensed, textured GLB vehicle.
const carLoader=new GLTFLoader();
carLoader.load('https://cdn.mint.gg/owned-artifacts/a60a5a2cef62fb81063937cdadca51d8dce06bd6f2336c466f22bbfd9282a922',gltf=>{
 const source=gltf.scene;
 for(const root of vehicleRoots){
  root.clear();
  const model=source.clone(true);
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  const scale=4.25/Math.max(size.z,size.x);
  model.scale.setScalar(scale);
  model.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
  root.add(model);
  root.userData.wheels=[];
 }
},undefined,error=>console.warn('Vehicle GLB could not load; using procedural fallback.',error));
const keys={},input={gas:0,brake:0,steer:0};let started=false,inCar=false,activeCar=null,speed=0,heading=0,lookX=0,day=0,signal='off',signalClock=0,audioCtx=null,engineOsc=null,engineGain=null;
function startSound(){if(audioCtx)return;audioCtx=new (window.AudioContext||window.webkitAudioContext)();engineOsc=audioCtx.createOscillator();engineGain=audioCtx.createGain();const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;engineOsc.type='sawtooth';engineOsc.frequency.value=48;engineGain.gain.value=.018;engineOsc.connect(filter);filter.connect(engineGain);engineGain.connect(audioCtx.destination);engineOsc.start()}
function horn(){if(!audioCtx)startSound();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type='square';o.frequency.value=220;g.gain.setValueAtTime(.0001,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.11,audioCtx.currentTime+.03);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.42);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.45)}
function setSignal(v){signal=signal===v?'off':v;document.querySelector('#missionTitle').textContent=signal==='off'?'RECIPE BAKERY':signal==='left'?'LEFT INDICATOR':'RIGHT INDICATOR';document.querySelector('#missionText').textContent=signal==='off'?'Factory and delivery garage marked on your map.':'Indicator active · press again to switch off';}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;const k=e.key.toLowerCase();if(k==='e')toggleCar();if(k==='q')setSignal('left');if(k==='r')setSignal('right');if(k==='h')horn()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let dragging=false,lastX=0;renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX});addEventListener('pointerup',()=>dragging=false);addEventListener('pointermove',e=>{if(dragging)lookX+=(e.clientX-lastX)*.004;lastX=e.clientX});
function toggleCar(){if(!started)return;if(!inCar){let nearest=null,dist=7;for(const v of parked){const d=v.position.distanceTo(player.position);if(d<dist){nearest=v;dist=d}}if(nearest){activeCar=nearest;heading=nearest.rotation.y;inCar=true;player.visible=false;document.querySelector('#vehicle').textContent='CITY CAR';document.querySelector('#hint').textContent='WASD drive · E exit · Space handbrake'}}else{inCar=false;player.visible=true;player.position.copy(activeCar.position).add(new THREE.Vector3(2,0,0));document.querySelector('#vehicle').textContent='ON FOOT';document.querySelector('#hint').textContent='WASD move · E enter/exit · Mouse drag look · Shift sprint'}}
document.querySelector('#enter').onclick=toggleCar;document.querySelector('#play').onclick=()=>{started=true;startSound();document.querySelector('#startScreen').classList.add('hide');document.querySelector('#hud').classList.remove('hide')};
function hold(id,prop,val=1){const b=document.getElementById(id);b.addEventListener('pointerdown',e=>{e.preventDefault();input[prop]=val;b.classList.add('active')});const off=()=>{input[prop]=0;b.classList.remove('active')};['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,off))}
hold('gas','gas');hold('brake','brake');hold('left','steer',-1);hold('rightBtn','steer',1);
function blocked(p){for(const b of city.colliders)if(Math.abs(p.x-b.x)<b.w*.5&&Math.abs(p.z-b.z)<b.d*.5&&p.y<b.h)return true;return false}
function drawMap(){const c=document.querySelector('#map'),ctx=c.getContext('2d');ctx.clearRect(0,0,180,180);ctx.fillStyle='#17252b';ctx.fillRect(0,0,180,180);ctx.strokeStyle='#66736c';ctx.lineWidth=5;for(let i=0;i<9;i++){let n=12+i*20;ctx.beginPath();ctx.moveTo(n,0);ctx.lineTo(n,180);ctx.moveTo(0,n);ctx.lineTo(180,n);ctx.stroke()}const p=inCar?activeCar.position:player.position;ctx.fillStyle='#e4f18d';ctx.beginPath();ctx.arc(90+p.x*.12,90+p.z*.12,4,0,Math.PI*2);ctx.fill()}
let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.04);last=now;if(started){day=(day+dt*.0006)%1;const a=day*Math.PI*2;sun.position.set(Math.cos(a)*180,Math.max(12,Math.sin(a)*180),90);sun.intensity=.35+Math.max(0,Math.sin(a))*2.3;scene.background.setHSL(.56,.32,.18+Math.max(0,Math.sin(a))*.35);scene.fog.color.copy(scene.background);
 if(inCar&&activeCar){if(audioCtx&&engineOsc){engineOsc.frequency.setTargetAtTime(48+Math.abs(speed)*2.5,audioCtx.currentTime,.08);engineGain.gain.setTargetAtTime(.018+Math.min(Math.abs(speed)/900,.045),audioCtx.currentTime,.12)}signalClock+=dt;const gas=Math.max(input.gas,keys.w||keys.arrowup?1:0),brake=Math.max(input.brake,keys.s||keys.arrowdown?1:0),steer=input.steer||((keys.a||keys.arrowleft)?-1:0)+((keys.d||keys.arrowright)?1:0);speed+=(gas*19-brake*28-speed*1.3)*dt;speed=THREE.MathUtils.clamp(speed,-12,52);heading+=steer*dt*(.7+Math.abs(speed)*.022)*Math.sign(speed||1);const dir=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)),next=activeCar.position.clone().addScaledVector(dir,speed*dt);if(!blocked(next))activeCar.position.copy(next);else speed*=-.22;activeCar.rotation.y=heading;activeCar.userData.wheels.forEach(w=>{w.p.rotation.y=w.front?steer*.4:0;w.t.rotation.x-=speed*dt/.39});document.querySelector('#speed').textContent=Math.round(Math.abs(speed)*3.6);if(Math.abs(speed)>2){document.querySelector('#missionTitle').textContent='DELIVERY RUN';document.querySelector('#missionText').textContent='Explore downtown and find your next destination.'}}
 else{const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);heading+=(s||input.steer)*dt*2.4;const move=f||((input.gas?1:0)-(input.brake?1:0));const dir=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading)),next=player.position.clone().addScaledVector(dir,move*dt*(keys.shift?7:3.5));if(!blocked(next))player.position.copy(next);player.rotation.y=heading;player.userData.limbs.forEach((l,i)=>l.rotation.x=Math.sin(now*.012+i*Math.PI)*.45*Math.abs(move));document.querySelector('#speed').textContent='—'}
 for(const npc of traffic){const m=npc.mesh;if(npc.axis==='z'){m.position.z+=npc.speed*npc.dir*dt;if(m.position.z>455)m.position.z=-455;if(m.position.z< -455)m.position.z=455;m.rotation.y=npc.dir>0?0:Math.PI}else{m.position.x+=npc.speed*npc.dir*dt;if(m.position.x>455)m.position.x=-455;if(m.position.x< -455)m.position.x=455;m.rotation.y=npc.dir>0?Math.PI/2:-Math.PI/2}}
 if(inCar&&activeCar){const blinkOn=signal!=='off'&&Math.floor(signalClock*3)%2===0;for(const side of [-1,1]){let lamp=activeCar.getObjectByName('recipe-indicator-'+side);if(!lamp){lamp=new THREE.Mesh(new THREE.BoxGeometry(.28,.16,.08),new THREE.MeshBasicMaterial({color:0xffa21a}));lamp.name='recipe-indicator-'+side;lamp.position.set(side*.83,.85,2.17);activeCar.add(lamp)}lamp.visible=blinkOn&&(signal==='left'?side===-1:signal==='right'?side===1:false)}}
 const target=inCar?activeCar.position:player.position,offset=new THREE.Vector3(Math.sin(lookX)*6.5,4.1,-Math.cos(lookX)*6.5);camera.position.lerp(target.clone().add(offset),.09);camera.lookAt(target.clone().add(new THREE.Vector3(0,1.2,0)));drawMap()}
 renderer.render(scene,camera)}
camera.position.set(4,4.1,-2.5);camera.lookAt(4,1.1,4);requestAnimationFrame(frame);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
