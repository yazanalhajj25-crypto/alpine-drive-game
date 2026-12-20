import * as THREE from 'three';
export function addRecipeFactory(scene,colliders){
 const group=new THREE.Group();
 const concrete=new THREE.MeshStandardMaterial({color:0xb9b9ad,roughness:.9}),white=new THREE.MeshStandardMaterial({color:0xe9e6dc,roughness:.75}),red=new THREE.MeshStandardMaterial({color:0xc9232b,roughness:.5}),dark=new THREE.MeshStandardMaterial({color:0x202a30,roughness:.8}),glass=new THREE.MeshStandardMaterial({color:0x203d49,metalness:.35,roughness:.2});
 const box=(w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m};
 box(34,1,28,concrete,0,.5,0);box(34,9,28,white,0,5,0);
 box(36,.8,30,red,0,9.7,0);box(15,6,.5,dark,-8,3.5,14.2);box(15,6,.5,dark,8,3.5,14.2);
 box(10,5,.25,glass,0,3.2,14.5);
 // Red RECIPE fascia and illuminated company sign.
 box(25,2.4,.7,red,0,8,14.5);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#c9232b';c.fillRect(0,0,1024,256);c.fillStyle='#fff';c.font='900 150px Arial';c.textAlign='center';c.fillText('RECIPE',512,175);c.font='bold 38px Arial';c.fillText('BAKERY  •  KUWAIT',512,225);
 const tex=new THREE.CanvasTexture(canvas);const sign=new THREE.Mesh(new THREE.PlaneGeometry(23,5.7),new THREE.MeshBasicMaterial({map:tex}));sign.position.set(0,8,14.91);group.add(sign);
 // Large open delivery bay and yellow floor markings.
 box(12,.2,15,dark,0,.12,-22);for(let x of [-7,7])box(.22,.12,15,new THREE.MeshStandardMaterial({color:0xf3cf42}),x,.24,-22);
 box(34,.4,1,red,0,.2,-14);
 group.position.set(0,0,142);scene.add(group);
 colliders.push({x:0,z:142,w:35,d:29,h:10});
 return {position:new THREE.Vector3(0,0,142),garage:new THREE.Vector3(0,0,120)};
}
export function makeRecipeTruck(){
 const g=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color:0xc9232b,roughness:.42}),white=new THREE.MeshStandardMaterial({color:0xf0eee8,roughness:.7}),glass=new THREE.MeshStandardMaterial({color:0x1b3440,metalness:.3,roughness:.2}),rubber=new THREE.MeshStandardMaterial({color:0x151719,roughness:.9});
 const mesh=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 mesh(new THREE.BoxGeometry(2.2,1.6,3.3),paint,0,1.65,-.35);
 mesh(new THREE.BoxGeometry(2.25,1.65,1.65),white,0,1.7,-2.85);
 mesh(new THREE.BoxGeometry(2.05,1.05,1.05),glass,0,1.95,1.15);
 mesh(new THREE.BoxGeometry(2.2,.35,1.8),paint,0,.75,1.15);
 for(const x of [-1.12,1.12])for(const z of [-1.55,1.35]){const w=mesh(new THREE.CylinderGeometry(.43,.43,.25,24),rubber,x,.45,z);w.rotation.z=Math.PI/2}
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,768,256);c.fillStyle='#c9232b';c.font='900 132px Arial';c.textAlign='center';c.fillText('RECIPE',384,145);c.fillStyle='#333';c.font='bold 36px Arial';c.fillText('BAKERY • KUWAIT',384,205);
 const tex=new THREE.CanvasTexture(canvas);mesh(new THREE.PlaneGeometry(2.02,.68),new THREE.MeshBasicMaterial({map:tex}),0,1.65,-1.19);
 g.userData.wheels=[];return g;
}
