import * as THREE from 'three';
export class DamageSystem{
 constructor(scene){this.scene=scene;this.particles=[];this.level=0}
 impact(car,worldPoint,worldNormal,impulse){
  const localPoint=car.worldToLocal(worldPoint.clone()),localDir=car.worldToLocal(worldPoint.clone().add(worldNormal.clone())).sub(localPoint).normalize(),severity=THREE.MathUtils.clamp(impulse/6500,0,1);
  if(severity<.025)return null;this.level=Math.min(1,this.level+severity*.18);
  car.traverse(obj=>{if(!obj.isMesh||!obj.geometry||obj.userData.deformed)return;const g=obj.geometry;if(!g.attributes.position)return;const pos=g.attributes.position,inv=obj.worldToLocal(localPoint.clone());let changed=false;
   for(let i=0;i<pos.count;i++){const p=new THREE.Vector3().fromBufferAttribute(pos,i),delta=p.clone().sub(inv),dist=delta.length();if(dist<.8){const falloff=1-dist/.8,along=Math.max(0,-delta.normalize().dot(localDir));p.addScaledVector(localDir,-severity*.36*falloff*(.35+along));pos.setXYZ(i,p.x,p.y,p.z);changed=true}}
   if(changed){pos.needsUpdate=true;g.computeVertexNormals();obj.userData.deformed=true}
  });
  this.spawnSparks(worldPoint,worldNormal,severity);return {severity,localPoint,localDir};
 }
 spawnSparks(point,normal,severity){const count=Math.round(8+severity*38);for(let i=0;i<count;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.025+Math.random()*.025,5,5),new THREE.MeshBasicMaterial({color:i%3?0xffb43b:0xffe9ad}));m.position.copy(point);this.scene.add(m);const dir=normal.clone().multiplyScalar(.5+Math.random()*2).add(new THREE.Vector3((Math.random()-.5)*2,Math.random()*2,(Math.random()-.5)*2));this.particles.push({mesh:m,velocity:dir,life:.35+Math.random()*.5})}}
 update(dt){for(let i=this.particles.length-1;i>=0;i--){const p=this.particles[i];p.life-=dt;p.mesh.position.addScaledVector(p.velocity,dt);p.velocity.y-=5*dt;if(p.life<=0){this.scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();this.particles.splice(i,1)}}}
}
