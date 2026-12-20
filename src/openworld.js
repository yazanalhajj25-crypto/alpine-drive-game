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
 for(let gx=-4;gx<4;gx++)for(let gz=-4;gz<4;gz++){if((gx===-1&&gz===2)||(gx===0&&gz===0))continue;const cx=gx*90+45,cz=gz*90+45;for(let b=0;b<3;b++){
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

 // Signature contemporary Gulf business tower: curved blue-glass curtain wall,
 // warm recessed floor bands, rounded balconies and an illuminated retail podium.
 {
  const tower=new THREE.Group(),cx=45,cz=45;
  const glass=new THREE.MeshPhysicalMaterial({color:0x245b83,metalness:.48,roughness:.17,clearcoat:1,clearcoatRoughness:.12});
  const darkGlass=new THREE.MeshPhysicalMaterial({color:0x102b43,metalness:.42,roughness:.2,clearcoat:.8});
  const bronze=mat(0xb88a5a,.32,.68),warm= new THREE.MeshStandardMaterial({color:0xffd6a0,emissive:0xffa94d,emissiveIntensity:.42});
  const podium=new THREE.Mesh(new THREE.CylinderGeometry(15,16,5,48),glass);podium.position.y=2.5;tower.add(podium);
  const podiumBase=new THREE.Mesh(new THREE.CylinderGeometry(16,16.5,.55,48),bronze);podiumBase.position.y=.35;tower.add(podiumBase);
  const floors=9;
  for(let i=0;i<floors;i++){
   const y=5+i*3.45,r=12.8-i*.12;
   const level=new THREE.Mesh(new THREE.CylinderGeometry(r,r+.15,2.95,48,1,true),i%3===0?darkGlass:glass);level.position.y=y+1.45;tower.add(level);
   const band=new THREE.Mesh(new THREE.TorusGeometry(r+.18,.22,8,64),bronze);band.rotation.x=Math.PI/2;band.position.y=y+.08;tower.add(band);
   const balcony=new THREE.Mesh(new THREE.TorusGeometry(r+.65,.12,6,64),mat(0x9caeb5,.28,.72));balcony.rotation.x=Math.PI/2;balcony.position.y=y+2.85;tower.add(balcony);
   for(let a=0;a<32;a++){const angle=a*Math.PI/16,fin=new THREE.Mesh(new THREE.BoxGeometry(.12,2.5,.16),bronze);fin.position.set(Math.cos(angle)*(r+.04),y+1.45,Math.sin(angle)*(r+.04));fin.rotation.y=-angle;tower.add(fin)}
   for(let a=0;a<12;a++){const angle=a*Math.PI/6,light=new THREE.Mesh(new THREE.BoxGeometry(1.1,.07,.08),warm);light.position.set(Math.cos(angle)*(r+.08),y+.28,Math.sin(angle)*(r+.08));light.rotation.y=-angle;tower.add(light)}
  }
  const crown=new THREE.Mesh(new THREE.CylinderGeometry(10.7,11.8,2.2,48),bronze);crown.position.y=37.3;tower.add(crown);
  const roof=new THREE.Mesh(new THREE.CylinderGeometry(9.6,10.7,.45,48),mat(0x1c3445,.3,.65));roof.position.y=38.6;tower.add(roof);
  const groundFloor=new THREE.Mesh(new THREE.CylinderGeometry(15.2,15.2,3.8,48,1,true),new THREE.MeshPhysicalMaterial({color:0x9bb8c2,metalness:.22,roughness:.12,transparent:true,opacity:.78}));groundFloor.position.y=4.35;tower.add(groundFloor);
  for(let a=0;a<24;a++){const angle=a*Math.PI/12,post=new THREE.Mesh(new THREE.BoxGeometry(.18,3.7,.18),mat(0xe0d5c5,.4,.3));post.position.set(Math.cos(angle)*15.1,4.3,Math.sin(angle)*15.1);tower.add(post)}
  tower.position.set(cx,0,cz);tower.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(tower);
  city.colliders.push({x:cx,z:cz,w:32,d:32,h:40});
 }

 // Dense mixed-use boulevard around the player spawn: glass shopfronts,
 // shaded arcades, stone cladding, signage and upper residential floors.
 {
  const shopGlass=new THREE.MeshPhysicalMaterial({color:0x668b9b,metalness:.28,roughness:.16,transparent:true,opacity:.82,clearcoat:.9});
  const stone=mat(0xc4b9a6,.72,.08),dark=mat(0x25343c,.42,.3),gold=mat(0xb18a5b,.38,.65);
  const makeBlock=(x,z,w,d,h,accent)=>{
   const g=new THREE.Group();
   const base=new THREE.Mesh(new THREE.BoxGeometry(w,3.8,d),stone);base.position.y=1.9;g.add(base);
   const upper=new THREE.Mesh(new THREE.BoxGeometry(w-1,h-4,d-1),accent?shopGlass:dark);upper.position.y=3.8+(h-4)/2;g.add(upper);
   const canopy=new THREE.Mesh(new THREE.BoxGeometry(w+1,.35,d+1),gold);canopy.position.y=4;g.add(canopy);
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.7,.5,d+.7),dark);roof.position.y=h;g.add(roof);
   for(let side of [-1,1])for(let i=0;i<Math.floor(w/3);i++){
    const win=new THREE.Mesh(new THREE.BoxGeometry(2.35,2.65,.08),shopGlass);win.position.set(-w/2+1.7+i*3,1.95,side*(d/2+.06));g.add(win);
    const mullion=new THREE.Mesh(new THREE.BoxGeometry(.07,2.7,.12),gold);mullion.position.set(-w/2+2.85+i*3,1.95,side*(d/2+.12));g.add(mullion);
   }
   for(let floor=0;floor<Math.floor((h-5)/3.3);floor++)for(let i=0;i<Math.floor(w/3.2);i++){
    const win=new THREE.Mesh(new THREE.BoxGeometry(1.75,1.55,.07),shopGlass);win.position.set(-w/2+2+i*3.1,5.2+floor*3.3,d/2+.06);g.add(win);
    const slab=new THREE.Mesh(new THREE.BoxGeometry(2.3,.12,.7),gold);slab.position.set(-w/2+2+i*3.1,4.35+floor*3.3,d/2+.32);g.add(slab);
   }
   g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g);
   city.colliders.push({x,z,w:w+.8,d:d+.8,h});
  };
  makeBlock(-29,29,25,19,16,true);
  makeBlock(29,-29,25,19,19,true);
  makeBlock(-29,-29,25,19,13,false);
  makeBlock(29,29,25,19,16,true);
  // Palm-lined paved forecourts and stainless bollards.
  for(const [x,z] of [[-13,25],[13,-25],[-13,-25],[13,25]]){
   const planter=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.8,.65,16),stone);planter.position.set(x,.32,z);scene.add(planter);
   const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2,.3,5,9),mat(0x795b3c));trunk.position.set(x,3,z);scene.add(trunk);
   const fronds=new THREE.Group();for(let k=0;k<8;k++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35,4,7),mat(0x286044));leaf.position.set(Math.cos(k*Math.PI/4)*1.3,5.1,Math.sin(k*Math.PI/4)*1.3);leaf.rotation.z=-Math.PI/2+Math.cos(k*Math.PI/4)*.35;leaf.rotation.x=Math.sin(k*Math.PI/4)*.35;fronds.add(leaf)}fronds.position.set(x,0,z);scene.add(fronds);
  }
 }
 // Raised kerbs, zebra crossings and paved pedestrian corners at the main junctions.
 const crossMat=mat(0xe8e8df,.86),paver=mat(0x9c9b91,.9);
 for(let ix=-4;ix<=4;ix++)for(let iz=-4;iz<=4;iz++){
  const x=ix*90,z=iz*90;
  for(const side of [-1,1])for(let n=0;n<7;n++){
   const stripe=new THREE.Mesh(new THREE.BoxGeometry(1.05,.035,5.2),crossMat);stripe.position.set(x+side*(5.1+n*1.45),-.075,z+11.7);scene.add(stripe);
   const stripe2=new THREE.Mesh(new THREE.BoxGeometry(5.2,.035,1.05),crossMat);stripe2.position.set(x+11.7,z+side*(5.1+n*1.45),-.075);scene.add(stripe2);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const corner=new THREE.Mesh(new THREE.BoxGeometry(5.4,.09,5.4),paver);corner.position.set(x+sx*11.8,-.045,z+sz*11.8);scene.add(corner);
  }
 }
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
export function makePerson(){
 const root=new THREE.Group();
 const skin=new THREE.MeshStandardMaterial({color:0xb98262,roughness:.82});
 const skinLight=new THREE.MeshStandardMaterial({color:0xc58d6d,roughness:.78});
 const hair=new THREE.MeshStandardMaterial({color:0x171514,roughness:.9});
 const hairDark=new THREE.MeshStandardMaterial({color:0x24201d,roughness:.92});
 const coat=new THREE.MeshStandardMaterial({color:0xf0eee7,roughness:.86});
 const coatShade=new THREE.MeshStandardMaterial({color:0xd5d2ca,roughness:.9});
 const piping=new THREE.MeshStandardMaterial({color:0x22282a,roughness:.7});
 const blue=new THREE.MeshStandardMaterial({color:0x078fc4,roughness:.8});
 const trouser=new THREE.MeshStandardMaterial({color:0x55585b,roughness:.94});
 const shoe=new THREE.MeshStandardMaterial({color:0x252728,roughness:.9});
 const eyeWhite=new THREE.MeshStandardMaterial({color:0xf3eee8,roughness:.65});
 const iris=new THREE.MeshStandardMaterial({color:0x30231c,roughness:.45});
 const capsule=(r,h,m)=>new THREE.Mesh(new THREE.CapsuleGeometry(r,h,5,10),m);
 const torso=new THREE.Mesh(new THREE.BoxGeometry(.58,.72,.32),coat);torso.position.y=1.12;root.add(torso);
 const collar=new THREE.Mesh(new THREE.BoxGeometry(.3,.12,.34),coatShade);collar.position.set(0,1.51,.005);root.add(collar);
 // Chef coat front placket and dark piping.
 const seam=new THREE.Mesh(new THREE.BoxGeometry(.025,.68,.018),piping);seam.position.set(.105,1.13,.172);root.add(seam);
 const edge=new THREE.Mesh(new THREE.BoxGeometry(.018,.62,.02),piping);edge.position.set(-.19,1.13,.17);root.add(edge);
 for(let i=0;i<4;i++){const button=new THREE.Mesh(new THREE.SphereGeometry(.018,8,8),piping);button.position.set(.075,1.38-i*.15,.185);root.add(button)}
 const apron=new THREE.Mesh(new THREE.BoxGeometry(.43,.5,.035),coat);apron.position.set(0,.94,.18);root.add(apron);
 const limbs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.34,1.36,0);root.add(arm);
  const upper=capsule(.085,.34,coat);upper.position.y=-.18;arm.add(upper);
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.092,.092,.13,12),blue);cuff.position.y=-.39;arm.add(cuff);
  const fore=capsule(.09,.28,blue);fore.position.y=-.58;arm.add(fore);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.085,12,10),skinLight);hand.position.y=-.79;arm.add(hand);
  limbs.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.15,.73,0);root.add(leg);
  const thigh=capsule(.105,.34,trouser);thigh.position.y=-.2;leg.add(thigh);
  const shin=capsule(.09,.32,trouser);shin.position.y=-.51;leg.add(shin);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.19,.12,.32),shoe);boot.position.set(0,-.73,.07);leg.add(boot);
  limbs.push(leg);
 }
 // Face shaped to resemble the reference: short dark hair, soft jaw, dark eyes and brows.
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.09,.105,.18,12),skin);neck.position.y=1.57;root.add(neck);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.205,24,20),skin);head.scale.set(.92,1.12,.88);head.position.set(0,1.82,.015);root.add(head);
 const jaw=new THREE.Mesh(new THREE.SphereGeometry(.155,20,16),skin);jaw.scale.set(1,.68,.82);jaw.position.set(0,1.72,.055);root.add(jaw);
 const ears=[];
 for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(.052,12,10),skin);ear.scale.set(.55,1,.45);ear.position.set(side*.195,1.82,.01);root.add(ear);ears.push(ear)}
 const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.212,24,16,0,Math.PI*2,0,Math.PI*.58),hair);hairCap.scale.set(1.02,.83,.96);hairCap.position.set(0,1.94,-.012);root.add(hairCap);
 const fringe=new THREE.Mesh(new THREE.SphereGeometry(.17,20,12),hairDark);fringe.scale.set(1,.32,.6);fringe.position.set(0,1.94,.15);root.add(fringe);
 for(const side of [-1,1]){
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.027,12,10),eyeWhite);eye.scale.set(1,.72,.45);eye.position.set(side*.075,1.84,.193);root.add(eye);
  const pupil=new THREE.Mesh(new THREE.SphereGeometry(.013,10,8),iris);pupil.position.set(side*.075,1.84,.207);root.add(pupil);
  const brow=new THREE.Mesh(new THREE.BoxGeometry(.075,.018,.025),hair);brow.position.set(side*.075,1.89,.19);brow.rotation.z=side*-.08;root.add(brow);
 }
 const nose=new THREE.Mesh(new THREE.SphereGeometry(.038,12,10),skinLight);nose.scale.set(.72,1,.7);nose.position.set(0,1.79,.21);root.add(nose);
 const mouth=new THREE.Mesh(new THREE.BoxGeometry(.07,.012,.014),new THREE.MeshStandardMaterial({color:0x603d34}));mouth.position.set(0,1.735,.19);root.add(mouth);
 // Translucent disposable hair net and chef cap silhouette.
 const net=new THREE.Mesh(new THREE.SphereGeometry(.226,24,16,0,Math.PI*2,0,Math.PI*.62),new THREE.MeshPhysicalMaterial({color:0xe6edf0,transparent:true,opacity:.36,roughness:.8,side:THREE.DoubleSide}));net.scale.set(1.04,1.12,1.02);net.position.set(0,1.97,-.005);root.add(net);
 const netBand=new THREE.Mesh(new THREE.TorusGeometry(.204,.018,8,28),coatShade);netBand.position.set(0,1.91,0);netBand.rotation.x=Math.PI/2;root.add(netBand);
 // Blue disposable oversleeves, as in the bakery-floor photograph.
 root.scale.setScalar(1.02);
 root.userData={limbs,walkPhase:Math.random()*6.28};
 return root;
}
