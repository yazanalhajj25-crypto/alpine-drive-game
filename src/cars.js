import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAR_CATALOG = [
 {id:'suv',name:'Asterion X7',type:'Family SUV',mass:2250,power:310,topSpeed:205,wheelBase:3.05,track:1.72,asset:'./assets/cars/asterion-x7.glb',color:0x526b73},
 {id:'sedan',name:'Vela S',type:'Executive Sedan',mass:1580,power:225,topSpeed:238,wheelBase:2.82,track:1.58,asset:'./assets/cars/vela-s.glb',color:0x263c58},
 {id:'sport',name:'Rossa GT',type:'Sports Coupe',mass:1390,power:420,topSpeed:292,wheelBase:2.65,track:1.62,asset:'./assets/cars/rossa-gt.glb',color:0x9d342d}
];
const mat=(color,roughness=.45,metalness=.25)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
function panelShape(w,l,arch=false){
 const s=new THREE.Shape();s.moveTo(-w*.48,-l*.5);s.quadraticCurveTo(-w*.5,-l*.5,-w*.5,-l*.34);s.lineTo(-w*.5,l*.32);s.quadraticCurveTo(-w*.5,l*.5,-w*.32,l*.5);s.lineTo(w*.32,l*.5);s.quadraticCurveTo(w*.5,l*.5,w*.5,l*.32);s.lineTo(w*.5,-l*.34);s.quadraticCurveTo(w*.5,-l*.5,w*.32,-l*.5);s.closePath();return s;
}
function makeFallback(spec){
 const root=new THREE.Group(),bodyMat=mat(spec.color,.28,.48),dark=mat(0x101820,.22,.15),glass= new THREE.MeshPhysicalMaterial({color:0x152b3a,metalness:.25,roughness:.12,transparent:true,opacity:.88}),chrome=mat(0xb8c5ca,.22,.8),lamp=new THREE.MeshStandardMaterial({color:0xfff4d6,emissive:0xffe2a1,emissiveIntensity:2}),tail=new THREE.MeshStandardMaterial({color:0xe21d16,emissive:0x9c0905,emissiveIntensity:1.4});
 const suv=spec.id==='suv',sport=spec.id==='sport',L=suv?4.95:sport?4.35:4.72,W=suv?1.98:1.86,H=suv?1.72:sport?1.22:1.38;
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(panelShape(W,L),{depth:.5,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.12,bevelThickness:.12}),bodyMat);body.rotation.x=Math.PI/2;body.position.y=.62;body.position.z=0;body.castShadow=true;root.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(W*.91,.17,L*.31),bodyMat);hood.position.set(0,H*.63,L*.29);hood.rotation.x=-.035;root.add(hood);
 const rearDeck=new THREE.Mesh(new THREE.BoxGeometry(W*.9,.16,L*.2),bodyMat);rearDeck.position.set(0,H*.68,-L*.36);root.add(rearDeck);
 const cabin=new THREE.Group();const cabinGeo=new THREE.BoxGeometry(W*.78,H*.48,L*(suv?.48:.43));const cab=new THREE.Mesh(cabinGeo,glass);cab.position.set(0,H*.95,-.04);cabin.add(cab);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(W*.8,.13,L*(suv?.47:.42)),bodyMat);roof.position.set(0,H*1.2,-.04);cabin.add(roof);root.add(cabin);
 const wheels=[];const tireMat=mat(0x111315,.92),rimMat=mat(0x9ba8ad,.24,.85);
 for(const x of [-W*.52,W*.52])for(const z of [-L*.34,L*.34]){
  const pivot=new THREE.Group();pivot.position.set(x,.48,z);const tire=new THREE.Mesh(new THREE.CylinderGeometry(suv?.43:.37,suv?.43:.37,.27,32),tireMat);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.285,24),rimMat);rim.rotation.z=Math.PI/2;pivot.add(rim);
  for(let k=0;k<5;k++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.045,.34,.035),chrome);spoke.position.y=.01;spoke.rotation.z=k*Math.PI*2/5;pivot.add(spoke)}
  root.add(pivot);wheels.push({pivot,tire,front:z>0});
 }
 // Doors are distinct hinged assemblies; hood, bumpers, lights and mirrors remain independent parts.
 const doors=[];
 for(const side of [-1,1])for(const z of [.18,-.52]){
  const hinge=new THREE.Group();hinge.position.set(side*W*.48,.82,z);const door=new THREE.Mesh(new THREE.BoxGeometry(.075,.63,.66),bodyMat);door.position.set(side*.015,0,0);hinge.add(door);
  const window=new THREE.Mesh(new THREE.BoxGeometry(.035,.28,.6),glass);window.position.set(side*.025,.39,0);hinge.add(window);root.add(hinge);doors.push(hinge);
 }
 for(const z of [-L*.51,L*.51]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(W*.98,.22,.18),chrome);bumper.position.set(0,.48,z);root.add(bumper)}
 for(const x of [-.62,.62]){const f=new THREE.Mesh(new THREE.BoxGeometry(.42,.16,.08),lamp);f.position.set(x,.82,L*.51);root.add(f);const r=new THREE.Mesh(new THREE.BoxGeometry(.38,.14,.08),tail);r.position.set(x,.82,-L*.51);root.add(r)}
 for(const side of [-1,1]){const mirror=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.2),bodyMat);mirror.position.set(side*W*.55,1.17,.28);root.add(mirror)}
 root.userData={wheels,doors,bodyMeshes:[body,hood,rearDeck],assetLoaded:false,spec};return root;
}
export async function createCar(spec,scene){
 const loader=new GLTFLoader();
 if(spec.asset){try{const gltf=await loader.loadAsync(spec.asset);const model=gltf.scene;model.scale.setScalar(spec.id==='suv'?1:1);model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});model.userData={wheels:[],doors:[],bodyMeshes:[],assetLoaded:true,spec};scene.add(model);return model}catch(e){console.info('Optional vehicle GLB not found; using detailed local stand-in:',spec.asset)}}
 const model=makeFallback(spec);scene.add(model);return model;
}
export function animateCarParts(car,steer,speed,dt){for(const w of car.userData.wheels||[]){if(w.front)w.pivot.rotation.y=steer*.48;w.tire.rotation.x-=speed*dt/0.36}for(const d of car.userData.doors||[])d.rotation.y=THREE.MathUtils.damp(d.rotation.y,d.userData.open?-.8:0,8,dt)}
