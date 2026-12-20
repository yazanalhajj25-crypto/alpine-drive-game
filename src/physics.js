import * as CANNON from 'cannon-es';
import * as THREE from 'three';
export class VehiclePhysics{
 constructor(spec,scene){
  this.world=new CANNON.World({gravity:new CANNON.Vec3(0,-9.82,0)});this.world.broadphase=new CANNON.SAPBroadphase(this.world);this.world.allowSleep=true;
  this.world.defaultContactMaterial.friction=.42;this.world.defaultContactMaterial.restitution=.08;
  const ground=new CANNON.Body({mass:0,shape:new CANNON.Plane(),material:new CANNON.Material('asphalt')});ground.quaternion.setFromEuler(-Math.PI/2,0,0);this.world.addBody(ground);
  this.spec=spec;this.chassis=new CANNON.Body({mass:spec.mass,position:new CANNON.Vec3(0,1.25,0),linearDamping:.03,angularDamping:.38,material:new CANNON.Material('car')});
  this.chassis.addShape(new CANNON.Box(new CANNON.Vec3(.88,.42,2.1)),new CANNON.Vec3(0,0,0));this.world.addBody(this.chassis);
  this.vehicle=new CANNON.RaycastVehicle({chassisBody:this.chassis,indexRightAxis:0,indexUpAxis:1,indexForwardAxis:2});
  const options={radius:.39,directionLocal:new CANNON.Vec3(0,-1,0),suspensionStiffness:32,suspensionRestLength:.34,frictionSlip:4.2,dampingRelaxation:2.3,dampingCompression:4.5,maxSuspensionForce:100000,rollInfluence:.08, axleLocal:new CANNON.Vec3(-1,0,0),chassisConnectionPointLocal:new CANNON.Vec3(),maxSuspensionTravel:.28};
  for(const x of [-.82,.82])for(const z of [-1.38,1.38]){options.chassisConnectionPointLocal=new CANNON.Vec3(x,-.1,z);options.isFrontWheel=z>0;this.vehicle.addWheel(options)}
  this.vehicle.addToWorld(this.world);this.speed=0;this.steer=0;this.engine=0;this.damagePenalty=0;this.fuel=100;this.lastImpact=null;this.pushForce=0;
 }
 update(input,dt){
  const forward=this.chassis.quaternion.vmult(new CANNON.Vec3(0,0,1));this.speed=this.chassis.velocity.dot(forward)*3.6;
  const throttle=input.throttle?1:0,brake=input.brake?1:0,hand=input.handbrake?1:0;
  const fuelFactor=this.fuel>0?1:0;this.engine=THREE.MathUtils.damp(this.engine,throttle*fuelFactor,3,dt);
  const max=this.spec.power*7.8*(1-this.damagePenalty);this.vehicle.applyEngineForce(-this.engine*max,2);this.vehicle.applyEngineForce(-this.engine*max,3);
  const b=brake?34:hand?18:0;for(let i=0;i<4;i++)this.vehicle.setBrake(b*(i<2?.65:1),i);
  this.steer=THREE.MathUtils.damp(this.steer,input.steer||0,5.5,dt);this.vehicle.setSteeringValue(this.steer*.42,0);this.vehicle.setSteeringValue(this.steer*.42,1);
  this.world.step(1/60,dt,3);
  const load=Math.abs(this.engine)*(1+Math.max(0,this.speed)/100);this.fuel=Math.max(0,this.fuel-load*dt*.012);
  return {speed:this.speed,rpm:850+Math.abs(this.speed)*38+this.engine*1800,fuel:this.fuel};
 }
 applyImpact(impulse,point){this.chassis.applyImpulse(impulse,point);this.lastImpact={impulse,point};this.damagePenalty=Math.min(.65,this.damagePenalty+impulse.length()*.0009)}
 applyPush(direction,strength){this.chassis.applyForce(direction.scale(strength),this.chassis.position)}
 getTransform(){return {position:this.chassis.position,quaternion:this.chassis.quaternion}}
}
