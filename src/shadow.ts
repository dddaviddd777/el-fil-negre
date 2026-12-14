import * as T from 'three'
import {ground,clamp,dist,type P,yaw} from './level.ts'
import {painted} from './materials.ts'
export class Shadow {
 private group=new T.Group()
 private coat=new T.MeshBasicMaterial({color:0x0b0c0b,transparent:true})
 private mist=new T.SpriteMaterial({transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending,map:painted(128,128,c=>{
  const g=c.createRadialGradient(64,64,3,64,64,64)
  g.addColorStop(0,'#e1e9d8');g.addColorStop(.45,'#bec9be83');g.addColorStop(1,'#b5cdc000')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 private age=0
 private vanish=0
 constructor(scene:T.Scene){
  const shape=(g:T.BufferGeometry,x:number,y:number,z:number,tilt=0)=>{
   const o=new T.Mesh(g,this.coat);o.position.set(x,y,z);o.rotation.z=tilt;this.group.add(o);return o
  }
  shape(new T.SphereGeometry(.129,16,16),-.033,1.658,.06,.12).scale.set(.86,1.24,1)
  shape(new T.CylinderGeometry(.078,.118,.217),-.017,1.503,0)
  shape(new T.SphereGeometry(.2),0,1.385,0,-.071).scale.set(1.17,.54,.67)
  const coat=shape(new T.CylinderGeometry(.194,.254,.976,16,8),0,.93,0)
  coat.scale.z=.66
  for(const sign of [-1,1]){
   shape(new T.CapsuleGeometry(.064,.55,4,10),sign*.226,1.099,.02,sign*.057)
   shape(new T.CapsuleGeometry(.04,.128,3,10),sign*.245,.761,.015)
   shape(new T.CylinderGeometry(.097,.066,.562),sign*.104,.309,-.058*sign)
   shape(new T.SphereGeometry(.082),sign*.104,.054,.04-.055*sign).scale.set(1,.72,1.69)
  }
  const mist=new T.Sprite(this.mist);mist.scale.set(1.52,2.77,1);mist.position.set(0,1.19,-.24);this.group.add(mist)
  scene.add(this.group);this.clear()
 }
 clear(){this.group.visible=false}
 follow(q:P,p:P,f:number,phase:number){
  this.group.visible=true
  this.group.position.set(q.x,ground(q.x,q.z)+.016*Math.sin(phase*Math.PI*2),q.z)
  this.group.rotation.y=-yaw(q,p)+Math.PI
  this.group.rotation.z=.025*Math.sin(phase*Math.PI)
  this.coat.opacity=f*.88;this.mist.opacity=.12*f
  for(let i=0;i<2;i++){
   const k=4+4*i,side=(i?1:-1)*Math.sin(phase*Math.PI)
   this.group.children[k].rotation.x=side*.19
   this.group.children[k+1].position.z=-side*.108
   this.group.children[k+2].rotation.x=side*.39
   this.group.children[k+3].position.z=side*.142
  }
 }
 show(q:P){
  this.group.position.set(q.x,ground(q.x,q.z),q.z)
  this.age=this.vanish=0;this.group.visible=true
 }
 tick(dt:number,p:P,angle:number,pitch:number,lit:boolean){
  if(!this.group.visible)return
  const q=this.group.position;this.age+=dt
  this.group.rotation.y=-yaw(q,p)+Math.PI
  const d=dist(q,p)
  const aim=Math.cos(yaw(p,q)-angle)*Math.cos(pitch+.25/d)
  if(this.vanish>0||this.age>10||d<1.91||lit&&this.age>.94&&aim>.967)this.vanish+=dt*3.1
  if(this.vanish>=1){this.clear();return}
  this.coat.opacity=clamp(this.age*2)*(1-this.vanish)
  this.mist.opacity=.196*this.coat.opacity
 }
}
