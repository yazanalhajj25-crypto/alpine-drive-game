import * as THREE from 'three';
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
export function makeCity(scene){
 const city={colliders:[],districts:[]};
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),mat(0x65734d));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
 const roadMat=mat(0x30363b,.94),sideMat=mat(0xaaa99e),lineMat=mat(0xe8dfbb);
 for(let k=-4;k<=4;k++){const z=k*90,x=k*90;
  for(const [axis,pos] of [['z',x],['x',z]]){const road=new THREE.Mesh(new THREE.PlaneGeometry(axis==='z'?18:900,axis==='z'?900:18),roadMat);road.rotation.x=-Math.PI/2;road.position.set(axis==='z'?pos:0,-.12,axis==='z'?0:pos);road.receiveShadow=true;scene.add(road);
   for(const side of [-1,1]){const sw=new THREE.Mesh(new THREE.BoxGeometry(axis==='z'?2:900,.22,axis==='z'?900:2),sideMat);sw.position.set(axis==='z'?pos+side*10:0,-.02,axis==='z'?0:pos+side*10);scene.add(sw)}
   for(let t=-420;t<440;t+=18){const dash=new THREE.Mesh(new THREE.BoxGeometry(axis==='z'?.18:5,.025,axis==='z'?5:.18),lineMat);dash.position.set(axis==='z'?pos:t,-.095,axis==='z'?t:pos);scene.add(dash)}
  }}
 const palette=[0x8e7968,0x9b9b91,0x657b84,0xb1a18c,0x6d7772,0x8c7271,0x777d8a];
 for(let gx=-4;gx<4;gx++)for(let gz=-4;gz<4;gz++){if(gx===-1&&gz===2)continue;const cx=gx*90+45,cz=gz*90+45;for(let b=0;b<3;b++){
  const x=cx+(b-1)*21+(Math.random()-.5)*5,z=cz+(Math.random()-.5)*28,w=13+Math.random()*7,d=13+Math.random()*9,h=12+Math.random()*(b===1?42:25);
  const group=new THREE.Group(),facade=mat(palette[Math.floor(Math.random()*palette.length)],.72,.08);
  // Individually shaped building footprint with softened corners and a stepped crown.
  const footprint=new THREE.Shape();footprint.moveTo(-w*.5+1,-d*.5);footprint.lineTo(w*.5-1.4,-d*.5);footprint.lineTo(w*.5,-d*.5+1.4);footprint.lineTo(w*.5,d*.5-1);footprint.lineTo(w*.5-1,d*.5);footprint.lineTo(-w*.5+1.2,d*.5);footprint.lineTo(-w*.5,d*.5-1.2);footprint.lineTo(-w*.5,-d*.5+1);footprint.closePath();
  const shellGeo=new THREE.ExtrudeGeometry(footprint,{depth:h,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.12,bevelThickness:.12});shellGeo.rotateX(-Math.PI/2);shellGeo.computeVertexNormals();
  const shell=new THREE.Mesh(shellGeo,facade);shell.castShadow=true;shell.receiveShadow=true;group.add(shell);
  const crownGeo=new THREE.ExtrudeGeometry(footprint,{depth:.38,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.08,bevelThickness:.08});crownGeo.rotateX(-Math.PI/2);
  const roof=new THREE.Mesh(crownGeo,mat(0x42484a,.62,.22));roof.position.y=h;roof.castShadow=true;group.add(roof);
  const floors=Math.max(2,Math.floor(h/3.3)),cols=Math.max(2,Math.floor(w/2.8));
  const glassA=new THREE.MeshPhysicalMaterial({color:0x8ca6ad,metalness:.38,roughness:.19,clearcoat:.8,clearcoatRoughness:.16});
  const glassB=new THREE.MeshStandardMaterial({color:0x263f4b,metalness:.3,roughness:.24,emissive:0x26333a,emissiveIntensity:.18});
  for(const side of [-1,1])for(let floor=0;floor<floors;floor++)for(let col=0;col<cols;col++){
   const wx=-w/2+1.5+col*(w-3)/(cols-1),wy=1.9+floor*3.1,wz=side*(d/2+.07),material=((floor+col+Math.floor(x))%5===0)?glassB:glassA;
   const win=new THREE.Mesh(new THREE.BoxGeometry(.98,1.42,.075),material);win.position.set(wx,wy,wz);group.add(win);
   const win2=new THREE.Mesh(new THREE.BoxGeometry(.075,1.42,.98),material);win2.position.set(side*(w/2+.07),wy,-d/2+1.5+col*(d-3)/(cols-1));group.add(win2);
   if(floor>0&&floor%2===0&&col%2===0){const balcony=new THREE.Mesh(new THREE.BoxGeometry(1.35,.12,.72),mat(0xaaa99f,.68,.12));balcony.position.set(wx,wy-.78,wz+side*.32);group.add(balcony);const rail=new THREE.Mesh(new THREE.BoxGeometry(1.28,.42,.045),mat(0x68777b,.3,.7));rail.position.set(wx,wy-.55,wz+side*.62);group.add(rail)}
  }
  // Ground-floor retail glazing, entrance portals and restrained architectural fins.
  for(const side of [-1,1])for(let col=0;col<Math.max(2,Math.floor(w/4));col++){
   const sx=-w/2+2+col*(w-4)/(Math.max(2,Math.floor(w/4))-1);
   const shop=new THREE.Mesh(new THREE.BoxGeometry(2.3,2.5,.08),glassA);shop.position.set(sx,1.55,side*(d/2+.085));group.add(shop);
   const lintel=new THREE.Mesh(new THREE.BoxGeometry(2.6,.16,.2),mat(0xc3b9a7,.7));lintel.position.set(sx,2.88,side*(d/2+.1));group.add(lintel);
  }
  for(let fin=-1;fin<=1;fin+=2){const rib=new THREE.Mesh(new THREE.BoxGeometry(.18,h,d+.2),mat(0xc4c0b6,.58,.12));rib.position.set(fin*(w/2-.45),h/2,0);group.add(rib)}
  group.position.set(x,0,z);scene.add(group);city.colliders.push({x,z,w:w+1,d:d+1,h});city.districts.push({x,z,name:gz<0?'OLD TOWN':gx>1?'DOWNTOWN':'RESIDENTIAL'});
 }}
 for(let x=-360;x<=360;x+=45)for(let z=-360;z<=360;z+=45){if((x>=-90&&x<=0&&z>=180&&z<=270)||Math.abs(x%90)<15||Math.abs(z%90)<15)continue;const tree=new THREE.Group(),trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,3,7),mat(0x5a4431));trunk.position.y=1.5;tree.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(2.1-i*.35,3.2,8),mat(0x315a3b));crown.position.y=3.4+i*1.5;tree.add(crown)}tree.position.set(x+(Math.random()-.5)*12,0,z+(Math.random()-.5)*12);scene.add(tree)}
 for(let x=-400;x<=400;x+=45)for(let z=-400;z<=400;z+=45){if(Math.abs(x%90)>8&&Math.abs(z%90)>8)continue;const pole=new THREE.Group(),shaft=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,6,8),mat(0x30383b,.35,.7));shaft.position.y=3;pole.add(shaft);const arm=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,1.4),mat(0x30383b));arm.position.set(0,5.8,.55);pole.add(arm);const bulb=new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.7),new THREE.MeshStandardMaterial({color:0xffe5b0,emissive:0xffcc77,emissiveIntensity:.7}));bulb.position.set(0,5.7,1.1);pole.add(bulb);pole.position.set(x,0,z);scene.add(pole)}
 return city;
}
export function makeVehicle(color=0x9c3030){
 const root=new THREE.Group(),paint=mat(color,.27,.52),glass=new THREE.MeshPhysicalMaterial({color:0x172c38,roughness:.13,metalness:.3,transparent:true,opacity:.92}),rubber=mat(0x111315,.94),rim=mat(0xb5bdc2,.22,.85),chrome=mat(0xb5c2c7,.2,.85);
 const hull=new THREE.Shape();hull.moveTo(-.9,-2.2);hull.quadraticCurveTo(-1.05,-2.2,-1.05,-1.8);hull.lineTo(-1.02,1.7);hull.quadraticCurveTo(-1,2.2,-.65,2.2);hull.lineTo(.65,2.2);hull.quadraticCurveTo(1.05,2.2,1.05,1.7);hull.lineTo(1.05,-1.8);hull.quadraticCurveTo(1.05,-2.2,.7,-2.2);hull.closePath();
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(hull,{depth:.62,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.12,bevelThickness:.12}),paint);body.rotation.x=-Math.PI/2;body.scale.y=-1;body.position.y=.45;body.castShadow=true;root.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.48,.68,2.15),glass);cabin.position.set(0,1.13,-.05);root.add(cabin);const roof=new THREE.Mesh(new THREE.BoxGeometry(1.5,.12,2.12),paint);roof.position.set(0,1.52,-.05);root.add(roof);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.75,.14,1),paint);hood.position.set(0,.92,1.52);root.add(hood);const bumper=new THREE.Mesh(new THREE.BoxGeometry(1.9,.2,.16),chrome);bumper.position.set(0,.42,2.18);root.add(bumper);
 const wheels=[];for(const x of [-.98,.98])for(const z of [-1.4,1.4]){const p=new THREE.Group(),t=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.26,28),rubber);t.rotation.z=Math.PI/2;p.add(t);const r=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.28,24),rim);r.rotation.z=Math.PI/2;p.add(r);p.position.set(x,.38,z);root.add(p);wheels.push({p,t,front:z>0})}
 const lamps=new THREE.MeshStandardMaterial({color:0xfff0cf,emissive:0xffdba0,emissiveIntensity:1.8});for(const x of [-.65,.65]){const l=new THREE.Mesh(new THREE.BoxGeometry(.38,.16,.07),lamps);l.position.set(x,.75,2.2);root.add(l);const tail=new THREE.Mesh(new THREE.BoxGeometry(.35,.16,.07),new THREE.MeshStandardMaterial({color:0xe21d18,emissive:0x9b0700}));tail.position.set(x,.72,-2.2);root.add(tail)}
 root.userData={wheels};return root;
}
export function makePerson(){const root=new THREE.Group(),skin=mat(0xc99470),shirt=mat(0x344f70),pants=mat(0x242c35),shoe=mat(0x171a1d),capsule=(r,h,m)=>new THREE.Mesh(new THREE.CapsuleGeometry(r,h,4,8),m);const torso=capsule(.25,.52,shirt);torso.position.y=1.25;root.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.18,16,12),skin);head.position.y=1.72;root.add(head);const limbs=[];for(const x of [-.14,.14]){const leg=capsule(.09,.48,pants);leg.position.set(x,.55,0);root.add(leg);limbs.push(leg);const arm=capsule(.07,.43,shirt);arm.position.set(x*2,1.28,0);root.add(arm);limbs.push(arm);const foot=new THREE.Mesh(new THREE.BoxGeometry(.16,.1,.3),shoe);foot.position.set(x,.16,.08);root.add(foot)}root.userData.limbs=limbs;return root}
