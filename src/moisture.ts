import * as T from 'three'
import {random,painted} from './materials.ts'
import {ground,high,locate,on,type P,clamp} from './level.ts'
import {bottom,grid,coords,cells,code} from './depth.ts'

export class Moisture{
 private last=0
 private dummy=new T.Object3D()
 private drops=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshStandardMaterial({roughness:.08,color:0xbbd8e2,transparent:true,opacity:.61,depthWrite:false}),18)
 private marks=new T.InstancedMesh(new T.PlaneGeometry(.154,.322),new T.MeshStandardMaterial({roughness:.34,color:0x624b3a,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,map:painted(128,256,c=>{
  c.clearRect(0,0,128,256);c.fillStyle='#998c7e'
  c.beginPath();c.roundRect(11,5,106,147,36);c.roundRect(18,166,92,87,25);c.fill()
  c.globalCompositeOperation='destination-out'
  for(let j=0;j<11;j++){c.beginPath();c.lineWidth=7;c.moveTo(5,12+j*23);c.lineTo(64,28+j*23);c.lineTo(119,12+j*23);c.stroke()}
  const r=random(408)
  for(let j=0;j<3000;j++)c.fillRect(128*r(),256*r(),r()*4,r()*4)
 })}),24)
 private prints:{v:T.Matrix4,t:number,below:boolean}[]=[]
 constructor(scene:T.Scene){
  this.marks.frustumCulled=this.drops.frustumCulled=false
  this.marks.receiveShadow=true;scene.add(this.marks,this.drops)
 }
 reset(){this.prints.length=this.last=this.marks.count=0}
 print(p:P,a:number,below:boolean){
  const sign=++this.last%2?1:-1,q=this.dummy,x=p.x+Math.cos(a)*sign*.102,z=p.z+Math.sin(a)*sign*.102
  const y=below?bottom:ground(x,z)
  q.position.set(x,y+.017,z);q.scale.setScalar(1)
  q.rotation.set(-Math.PI/2,-a-sign*.086,0,'YXZ')
  if(!below)q.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(y-ground(x+.1,z),.1,y-ground(x,z+.1)).normalize()))
  q.updateMatrix()
  if(this.prints.length>=24)this.prints.shift()
  this.prints.push({v:q.matrix.clone(),t:performance.now()/1000,below})
 }
 update(p:P,time:number,below:boolean){
  const b=this.dummy
  this.marks.count=0;this.drops.count=0
  for(const m of this.prints)if(m.below===below&&time-m.t<42){
   const f=clamp((42-time+m.t)/12),i=this.marks.count++
   this.marks.setMatrixAt(i,b.matrix.copy(m.v).scale(b.scale.set(f,f,1)))
  }
  if(this.marks.count)this.marks.instanceMatrix.needsUpdate=true
  if(p.x>2400)return
  const cell=coords(p),route=locate(p)
  for(let i=0;i<18;i++){
   const t=(time+1.81*i)%(1.81+(i%6)*.74)
   if(t>.698)continue
   const j=Math.round(cell.j)+i%7-3,q=below?grid(Math.round(cell.i)+Math.sin(i*12)*.27,j):on(route.s,clamp(Math.round(route.along-route.s.run)+i%9-4,0,route.s.len),Math.cos(7*i)*.56)
   if(below&&!cells.has(code(Math.round(cell.i),j)))continue
   const h=below?2.29:high(q.x,q.z),y=h-4.9*t*t
   if(y<.03)continue
   b.position.set(q.x,(below?bottom:ground(q.x,q.z))+y,q.z)
   b.rotation.set(0,0,0);b.scale.set(.004,.006+.048*t,.004);b.updateMatrix()
   this.drops.setMatrixAt(this.drops.count++,b.matrix)
  }
  this.drops.instanceMatrix.needsUpdate=true
 }
}
