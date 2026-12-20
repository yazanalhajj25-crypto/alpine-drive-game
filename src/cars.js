import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const ASSETS = {
  suv: 'https://cdn.mint.gg/owned-artifacts/67b15ddf20980123203ecfdca899be468cacddb04e71a6a0f7d7ed0f6c6eee76',
  sedan: 'https://cdn.mint.gg/owned-artifacts/a60a5a2cef62fb81063937cdadca51d8dce06bd6f2336c466f22bbfd9282a922',
  sport: 'https://cdn.mint.gg/owned-artifacts/8613efbd52c92ba1b9c577dc3845483bdc53861edad274584ec178b602b27cef'
};
export const CAR_CATALOG = [
 {id:'suv',name:'Asterion X7',type:'Family SUV',mass:2250,power:310,topSpeed:205,wheelBase:3.05,track:1.72,asset:ASSETS.suv,length:4.7},
 {id:'sedan',name:'Vela S',type:'Executive Sedan',mass:1580,power:225,topSpeed:238,wheelBase:2.82,track:1.58,asset:ASSETS.sedan,length:4.65},
 {id:'sport',name:'Rossa GT',type:'Sports Coupe',mass:1390,power:420,topSpeed:292,wheelBase:2.65,track:1.62,asset:ASSETS.sport,length:4.45}
];
const loader=new GLTFLoader();
const modelCache=new Map();
export async function loadCarVisual(spec){
 let pending=modelCache.get(spec.asset);
 if(!pending){pending=loader.loadAsync(spec.asset);modelCache.set(spec.asset,pending)}
 const gltf=await pending,model=gltf.scene.clone(true),root=new THREE.Group();
 model.updateMatrixWorld(true);
 let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3());
 if(size.x>size.z)model.rotation.y=Math.PI/2;
 model.updateMatrixWorld(true);bounds=new THREE.Box3().setFromObject(model);
 const dimensions=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const length=Math.max(dimensions.x,dimensions.z),scale=spec.length/length;
 model.position.set(-center.x,-bounds.min.y,-center.z);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material=o.material.clone();if('envMapIntensity' in o.material)o.material.envMapIntensity=1.15}}});
 root.scale.setScalar(scale);root.add(model);
 root.userData={assetLoaded:true,spec,wheels:[],model};
 return root;
}
function makeWheelAssembly(radius=.36){
 const pivot=new THREE.Group(),rubber=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,.28,32),new THREE.MeshStandardMaterial({color:0x111315,roughness:.9}));
 rubber.rotation.z=Math.PI/2;rubber.castShadow=true;pivot.add(rubber);
 const rim=new THREE.Mesh(new THREE.CylinderGeometry(radius*.58,radius*.58,.29,32),new THREE.MeshStandardMaterial({color:0xaeb8bf,metalness:.85,roughness:.22}));rim.rotation.z=Math.PI/2;pivot.add(rim);
 for(let i=0;i<10;i++){const spoke=new THREE.Mesh(new THREE.BoxGeometry(.035,radius*1.05,.045),new THREE.MeshStandardMaterial({color:0x68737a,metalness:.8,roughness:.25}));spoke.position.y=0;spoke.rotation.z=i*Math.PI/5;pivot.add(spoke)}
 return {pivot,rubber};
}
export async function createCar(spec,scene){
 const gltf=await loader.loadAsync(spec.asset),root=new THREE.Group(),model=gltf.scene;
 const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 model.position.sub(center);model.position.y += .58;
 const scale=spec.length/Math.max(size.x,size.z);model.scale.setScalar(scale);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.envMapIntensity=1.25}}});
 root.add(model);
 const wheels=[],wheelZ=spec.wheelBase*.5,wheelX=spec.track*.5;
 for(const x of [-wheelX,wheelX])for(const z of [-wheelZ,wheelZ]){
  const w=makeWheelAssembly(spec.id==='suv'?.39:.35);w.pivot.position.set(x,.38,z);root.add(w.pivot);wheels.push({...w,front:z>0});
 }
 // Door hinges are available for compatible multi-part assets; static source GLBs remain intact.
 const doors=[];model.traverse(o=>{if(/door/i.test(o.name))doors.push(o)});
 root.userData={wheels,doors,bodyMeshes:[],assetLoaded:true,spec,model,modelScale:scale};
 scene.add(root);return root;
}
export function animateCarParts(car,steer,speed,dt){
 for(const w of car.userData.wheels||[]){if(w.front)w.pivot.rotation.y=steer*.48;w.rubber.rotation.x-=speed*dt/.36}
 for(const d of car.userData.doors||[])if(d.userData.hinge)d.rotation.y=THREE.MathUtils.damp(d.rotation.y,d.userData.open?-.8:0,8,dt);
}
