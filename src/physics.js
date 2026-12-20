import * as CANNON from 'cannon-es';
import * as THREE from 'three';
export class VehiclePhysics{
 constructor(spec){
  this.world=new CANNON.World({gravity:new CANNON.Vec3(0,-9.82,0)});
  this.world.broadphase=new CANNON.SAPBroadphase(this.world);this.world.allowSleep=true;this.world.solver.iterations=12;
  this.asphalt=new CANNON.Material('asphalt');this.tire=new CANNON.Material('tire');
  this.world.addContactMaterial(new CANNON.ContactMaterial(this.asphalt,this.tire,{friction:.92,restitution:.02}));
  const ground=new CANNON.Body({mass:0,material:this.asphalt});ground.addShape(new CANNON.Plane());ground.quaternion.setFromEuler(-Math.PI/2,0,0);this.world.addBody(ground);
  // Road shoulders are physical barriers; the scenery and roadway now share a collision envelope.
  for(const x of [-7.3,7.3]){const wall=new CANNON.Body({mass:0,material:this.asphalt});wall.addShape(new CANNON.Box(new CANNON.Vec3(.22,1.1,450)));wall.position.set(x,1.0,-300);this.world.addBody(wall)}
  this.spec=spec;this.chassis=new CANNON.Body({mass:spec.mass,position:new CANNON.Vec3(0,1.15,0),linearDamping:.025,angularDamping:.34,material:this.tire});
  this.chassis.addShape(new CANNON.Box(new CANNON.Vec3(.88,.42,2.1)));this.world.addBody(this.chassis);
  this.pendingImpact=null;this.chassis.addEventListener('collide',e=>{const speed=this.chassis.velocity.length(),contact=e.contact;const point=contact.bi===this.chassis?contact.ri:contact.rj;const worldPoint=this.chassis.position.vadd(this.chassis.quaternion.vmult(point));const normal=this.chassis.velocity.length()>0.1?this.chassis.velocity.unit().negate():new CANNON.Vec3(0,0,1);this.pendingImpact={point:new THREE.Vector3(worldPoint.x,worldPoint.y,worldPoint.z),normal:new THREE.Vector3(normal.x,normal.y,normal.z),impulse:speed*this.spec.mass*.16}});
  this.vehicle=new CANNON.RaycastVehicle({chassisBody:this.chassis,indexRightAxis:0,indexUpAxis:1,indexForwardAxis:2});
  for(const [i,x,z] of [[0,-.82,1.38],[1,.82,1.38],[2,-.82,-1.38],[3,.82,-1.38]]){
   this.vehicle.addWheel({radius:.39,directionLocal:new CANNON.Vec3(0,-1,0),suspensionStiffness:38,suspensionRestLength:.34,frictionSlip:5.2,dampingRelaxation:2.4,dampingCompression:4.8,maxSuspensionForce:100000,rollInfluence:.08,axleLocal:new CANNON.Vec3(-1,0,0),chassisConnectionPointLocal:new CANNON.Vec3(x,-.1,z),maxSuspensionTravel:.28,isFrontWheel:i<2,customSlidingRotationalSpeed:-30,useCustomSlidingRotationalSpeed:true});
  }
  this.vehicle.addToWorld(this.world);this.speed=0;this.steer=0;this.engine=0;this.damagePenalty=0;this.fuel=100;this.pushForce=0;
 }
 update(input,dt){
  const forward=this.chassis.quaternion.vmult(new CANNON.Vec3(0,0,1));this.speed=this.chassis.velocity.dot(forward)*3.6;
  const throttle=input.throttle?1:0,brake=input.brake?1:0,hand=input.handbrake?1:0;
  const fuelFactor=this.fuel>0?1:0;this.engine=THREE.MathUtils.damp(this.engine,throttle*fuelFactor,3,dt);
  const max=this.spec.power*8*(1-this.damagePenalty);this.vehicle.applyEngineForce(-this.engine*max,2);this.vehicle.applyEngineForce(-this.engine*max,3);
  for(let i=0;i<4;i++)this.vehicle.setBrake(brake?36:hand&&i>=2?22:0,i);
  this.steer=THREE.MathUtils.damp(this.steer,input.steer||0,5.5,dt);this.vehicle.setSteeringValue(this.steer*.46,0);this.vehicle.setSteeringValue(this.steer*.46,1);
  this.world.step(1/60,dt,4);
  const load=Math.abs(this.engine)*(1+Math.max(0,this.speed)/100);this.fuel=Math.max(0,this.fuel-load*dt*.016);
  return {speed:this.speed,rpm:850+Math.abs(this.speed)*34+this.engine*2100,fuel:this.fuel};
 }
 consumeImpact(){const hit=this.pendingImpact;this.pendingImpact=null;return hit}
 applyPush(direction,strength){this.chassis.applyForce(direction.scale(strength),this.chassis.position)}
 getTransform(){return {position:this.chassis.position,quaternion:this.chassis.quaternion}}
}
