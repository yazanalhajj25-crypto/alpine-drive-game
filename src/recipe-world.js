import * as THREE from 'three';
const mat=(color,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
export function addRecipeFactory(scene,colliders){
 const site=new THREE.Group(),concrete=mat(0x777b78),asphalt=mat(0x34393b),white=mat(0xe8e7df),red=mat(0xb91f2b),dark=mat(0x252c30),glass=mat(0x294451,.2,.45),yellow=mat(0xf2c638);
 const add=(geo,material,x,y,z,cast=true)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;site.add(m);return m};
 // Secure industrial plot, set back from the avenue with a dedicated access apron.
 add(new THREE.BoxGeometry(76,.32,82),concrete,0,.02,0,false);
 add(new THREE.BoxGeometry(72,.12,76),asphalt,0,.23,0,false);
 // Warehouse shell and raised roof parapet.
 add(new THREE.BoxGeometry(44,12,34),white,0,6,-7);
 add(new THREE.BoxGeometry(45,.65,35),dark,0,12.15,-7);
 add(new THREE.BoxGeometry(44,.9,34),red,0,11.55,-7);
 // High clerestory windows along the long sides.
 for(const side of [-1,1])for(let i=0;i<8;i++){
  add(new THREE.BoxGeometry(3.4,1.15,.12),glass,-18+i*5.1,9.5,-7+side*17);
 }
 // Three realistic loading bays facing the truck court.
 for(let i=0;i<3;i++){
  const x=-14+i*14;
  add(new THREE.BoxGeometry(9,7,.3),dark,x,3.8,10.18);
  add(new THREE.BoxGeometry(8.1,6.1,.18),mat(0x8d9698),x,3.75,10.38);
  for(let n=0;n<7;n++)add(new THREE.BoxGeometry(8,.055,.06),mat(0x687176),x,1.1+n*.78,10.5,false);
  add(new THREE.BoxGeometry(10,.35,1.5),red,x,7.65,10.8);
  add(new THREE.BoxGeometry(.22,8,.45),yellow,x-4.7,4,10.5);
  add(new THREE.BoxGeometry(.22,8,.45),yellow,x+4.7,4,10.5);
 }
 // Office wing with glazed entrance and red architectural frame.
 add(new THREE.BoxGeometry(12,8,24),white,-28,4,-5);
 add(new THREE.BoxGeometry(12.3,.5,24.3),red,-28,8.1,-5);
 add(new THREE.BoxGeometry(8,5,.2),glass,-28,3.8,7.1);
 add(new THREE.BoxGeometry(8,.35,.5),red,-28,6.6,7.3);
 add(new THREE.BoxGeometry(3.2,3.5,.35),dark,-28,2.05,7.3);
 // Prominent branded sign on the front elevation.
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=320;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#b91f2b';ctx.fillRect(0,0,1200,320);ctx.fillStyle='#fff';ctx.font='900 190px Arial';ctx.textAlign='center';ctx.fillText('RECIPE',600,205);ctx.font='bold 48px Arial';ctx.fillText('BAKERY  •  KUWAIT',600,275);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(25,6.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas)}));sign.position.set(0,9.1,10.42);site.add(sign);
 // Covered dispatch canopy and marked truck manoeuvring apron.
 add(new THREE.BoxGeometry(34,.5,8),red,0,8.6,17);
 for(const x of [-16,16])add(new THREE.BoxGeometry(.5,8,.5),dark,x,4,17);
 for(const x of [-22,-11,0,11,22])add(new THREE.BoxGeometry(.18,.035,22),yellow,x,.32,25,false);
 add(new THREE.BoxGeometry(22,.04,1.4),yellow,0,.34,36,false);
 // Parking bays, wheel stops, perimeter bollards and rooftop plant.
 for(let i=0;i<6;i++){const x=-30+i*12;add(new THREE.BoxGeometry(2.5,.1,5),white,x,.34,-31,false);add(new THREE.BoxGeometry(2.5,.35,.35),dark,x,.5,-34)}
 for(let x=-34;x<=34;x+=8){add(new THREE.CylinderGeometry(.16,.2,1.1,10),yellow,x,.8,38)}
 for(let x of [-14,0,14]){add(new THREE.BoxGeometry(3,1.2,3),dark,x,12.9,-7);add(new THREE.BoxGeometry(2.4,.18,2.4),mat(0x899397),x,13.6,-7)}
 // Driveway connection to the public road at z=270.
 add(new THREE.BoxGeometry(24,.12,17),asphalt,0,.28,46,false);
 add(new THREE.BoxGeometry(.22,.08,16),yellow,-11,.36,46,false);add(new THREE.BoxGeometry(.22,.08,16),yellow,11,.36,46,false);
 for(const x of [-13,13])add(new THREE.BoxGeometry(.5,1.4,.5),red,x,.9,37);
 site.position.set(-45,0,225);scene.add(site);
 colliders.push({x:-45,z:218,w:45,d:35,h:12},{x:-73,z:220,w:12,d:24,h:8});
 return {position:new THREE.Vector3(-45,0,225),garage:new THREE.Vector3(-45,0,237)};
}
export function makeRecipeTruck(){
 const g=new THREE.Group(),paint=mat(0xb91f2b,.38,.18),white=mat(0xf0eee8),glass=mat(0x182f3b,.16,.45),dark=mat(0x252c30),rubber=mat(0x111315,.95),rim=mat(0x9da5a8,.3,.8);
 const mesh=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
 mesh(new THREE.BoxGeometry(2.55,2.15,3.7),white,0,1.9,-1.2);
 mesh(new THREE.BoxGeometry(2.58,.16,3.72),paint,0,2.95,-1.2);
 mesh(new THREE.BoxGeometry(2.5,1.85,1.9),paint,0,1.75,1.65);
 mesh(new THREE.BoxGeometry(2.24,1.1,.08),glass,0,2.12,2.62);
 mesh(new THREE.BoxGeometry(.12,1.15,.1),dark,0,2.1,2.65);
 mesh(new THREE.BoxGeometry(2.6,.28,1.8),dark,0,.72,1.7);
 for(const x of [-1.3,1.3])for(const z of [-2.25,1.9]){const tire=mesh(new THREE.CylinderGeometry(.48,.48,.3,28),rubber,x,.52,z);tire.rotation.z=Math.PI/2;const hub=mesh(new THREE.CylinderGeometry(.25,.25,.32,24),rim,x,.52,z);hub.rotation.z=Math.PI/2}
 for(const x of [-.82,.82]){mesh(new THREE.BoxGeometry(.42,.2,.08),mat(0xfff1cb),x,1.25,2.62);mesh(new THREE.BoxGeometry(.36,.22,.08),mat(0xc51e1e),x,1.2,-3.08)}
 const canvas=document.createElement('canvas');canvas.width=900;canvas.height=260;const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,900,260);c.fillStyle='#b91f2b';c.font='900 150px Arial';c.textAlign='center';c.fillText('RECIPE',450,155);c.fillStyle='#333';c.font='bold 42px Arial';c.fillText('BAKERY  •  KUWAIT',450,218);
 const decal=new THREE.Mesh(new THREE.PlaneGeometry(2.42,.7),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas)}));decal.position.set(0,1.9,.56);g.add(decal);
 g.userData.wheels=[];return g;
}
