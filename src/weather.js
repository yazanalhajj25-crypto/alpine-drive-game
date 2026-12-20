import * as THREE from 'three';
export class WeatherSystem{
 constructor(scene,renderer){
  this.scene=scene;this.renderer=renderer;this.mode='clear';this.time=12;this.wind=1.5;this.rain=null;this.rainGeo=null;this.rainCount=1800;
  this.sky=new THREE.Mesh(new THREE.SphereGeometry(480,32,20),new THREE.MeshBasicMaterial({color:0x8bb9d4,side:THREE.BackSide}));scene.add(this.sky);
  this.sun=new THREE.DirectionalLight(0xffe6bd,2.2);this.sun.position.set(-80,100,40);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);scene.add(this.sun);scene.add(new THREE.AmbientLight(0x8799a8,.55));
  this.clouds=new THREE.Group();scene.add(this.clouds);for(let i=0;i<18;i++){const c=new THREE.Group();for(let j=0;j<5;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(3+Math.random()*3,10,8),new THREE.MeshStandardMaterial({color:0xe6edf0,roughness:1}));puff.position.set((Math.random()-.5)*8,Math.random()*2,(Math.random()-.5)*5);c.add(puff)}c.position.set((Math.random()-.5)*280,35+Math.random()*35,-Math.random()*300);this.clouds.add(c)}
  this.treeWaves=[];
 }
 setMode(mode){this.mode=mode;if(mode==='clear'){this.removeRain();this.scene.fog.density=0}if(mode==='rain'||mode==='storm'){this.makeRain();this.scene.fog.density=.0025}}
 makeRain(){if(this.rain)return;const p=new Float32Array(this.rainCount*3);for(let i=0;i<this.rainCount;i++){p[i*3]=(Math.random()-.5)*100;p[i*3+1]=Math.random()*45;p[i*3+2]=(Math.random()-.5)*100}this.rainGeo=new THREE.BufferGeometry();this.rainGeo.setAttribute('position',new THREE.BufferAttribute(p,3));this.rain=new THREE.Points(this.rainGeo,new THREE.PointsMaterial({color:0xc9e7f5,size:.12,transparent:true,opacity:.65}));this.scene.add(this.rain)}
 removeRain(){if(this.rain){this.scene.remove(this.rain);this.rainGeo.dispose();this.rain.material.dispose();this.rain=null}}
 registerTree(tree){this.treeWaves.push({tree,phase:Math.random()*6})}
 update(dt,carPosition){
  this.time=(this.time+dt*.025)%24;const angle=(this.time/24)*Math.PI*2-Math.PI/2,day=Math.max(0,Math.sin(angle));this.sun.position.set(Math.cos(angle)*120,Math.max(8,Math.sin(angle)*140),40);this.sun.intensity=.12+day*2.2;this.sun.color.setHSL(.1,.45,.65+day*.25);this.sky.material.color.setHex(day>.25?0x8bb9d4:0x111a34);this.scene.fog.color.setHex(day>.25?0x9ab8c8:0x182334);
  this.clouds.children.forEach(c=>{c.position.x+=dt*(this.mode==='storm'?this.wind*3:this.wind);if(c.position.x>180)c.position.x=-180});
  for(const t of this.treeWaves){t.tree.rotation.z=Math.sin(this.time*2+t.phase)*.025*this.wind;t.tree.rotation.x=Math.cos(this.time*1.7+t.phase)*.018*this.wind}
  if(this.rain&&carPosition){this.rain.position.copy(carPosition);const p=this.rainGeo.attributes.position;for(let i=0;i<p.count;i++){let y=p.getY(i)-dt*(this.mode==='storm'?45:27);if(y<0)y=35+Math.random()*12;p.setY(i,y);p.setX(i,p.getX(i)+dt*(this.mode==='storm'?this.wind*2:0))}p.needsUpdate=true}
 }
 get label(){return this.mode.toUpperCase()+' · '+String(Math.floor(this.time)).padStart(2,'0')+':00'}
}
