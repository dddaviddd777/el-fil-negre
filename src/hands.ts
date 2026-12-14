import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {clamp} from './level.ts'
import {painted,random} from './materials.ts'
import {clock} from './expedition.ts'

// Bake each glove and its sleeve into a single draw call. All dimensions in metres.
function glove(material:T.Material,left=false){
 const parts:T.BufferGeometry[]=[]
 const rng=random(129)
 function piece(g:T.BufferGeometry,color:number,x:number,y:number,z:number,ax=0,ay=0,az=0){
  const rgb=new T.Color(color),v=[]
  for(let i=0;i<g.attributes.position.count;i++){
   const k=.74+.34*rng();v.push(k*rgb.r,k*rgb.g,k*rgb.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(v,3))
  g.rotateX(ax);g.rotateY(ay);g.rotateZ(az);g.translate(x,y,z)
  parts.push(g)
 }
 function oval(x:number,y:number,z:number,w:number,h:number,l:number,col:number,a=0,b=0,c=0){
  piece(new T.SphereGeometry(1,16,12).scale(w,h,l),col,x,y,z,a,b,c)
 }
 const leather=0x594b3d,seam=0x917456,cuff=0x373733
 if(left){
  piece(new T.CylinderGeometry(.057,.066,.358,24),cuff,-.126,0,0,0,0,-Math.PI/2)
  oval(.096,0,0,.068,.046,.039,leather)
  for(let i=0;i<4;i++)oval(.156,.028-i*.019,.013,.046-i*.003,.012,.018,leather,0,-.17)
  oval(.101,.043,.018,.046,.018,.017,seam,0,0,.62)
  for(let j=0;j<8;j++)piece(new T.CylinderGeometry(.059,.062,.007,24),j===6?seam:0x242522,-.052-.011*j,0,0,0,0,-Math.PI/2)
  piece(new T.CylinderGeometry(.061,.061,.042,32),0x241d19,0,0,0,0,0,Math.PI/2)
  for(const [z,r,h,col] of [[.06,.046,.017,0x211c16],[.07,.043,.008,0xb09769],[.075,.041,.004,0x25231f]])piece(new T.CylinderGeometry(r,r,h,48),col,0,0,z,Math.PI/2)
  for(let j=0;j<40;j++)piece(new T.BoxGeometry(.002,.003,.004),0x705038,.043*Math.sin(j*.157),.043*Math.cos(j*.157),.069)
 }else{
  oval(.027,-.008,.007,.029,.045,.055,leather)
  oval(.039,-.012,.051,.041,.043,.058,leather,-.19)
  piece(new T.CylinderGeometry(.039,.066,.195,28),cuff,.067,-.026,.156,-1.47,.31)
  for(let j=0;j<7;j++)piece(new T.CylinderGeometry(.044+j*.0015,.048+j*.0015,.009,24),j===4?seam:0x242521,.04+.0027*j,-.015-.0009*j,.068+.009*j,-1.47,.31)
  for(let j=0;j<4;j++){
   const z=-.032+j*.021
   oval(.001,-.026,z,.039-j*.001,.015,.013,leather,0,0,.16)
   oval(-.026,-.011,z,.012,.025,.012,leather,0,0,-.24)
   oval(-.02,.007,z,.012,.015,.012,0x453b33,0,0,-.63)
   oval(.043,.008,z,.014,.026,.012,0x463c32,0,0,.25)
  }
  oval(.018,.022,.005,.021,.017,.043,leather,.11,.39)
  oval(.004,.027,-.021,.013,.012,.022,0x715b46,.28,.39)
  for(let i=0;i<9;i++)oval(.011+i*.0016,.036,.004*i-.023,.0009,.0009,.0015,seam)
 }
 const geom=mergeGeometries(parts)
 parts.forEach(q=>q.dispose())
 return new T.Mesh(geom,material)
}
export class Hands{
 time=0;energy=-1;show=false
 private mat:T.MeshMatcapMaterial
 private right:T.Mesh
 private left:T.Mesh
 private swing=0
 private take=0
 private raise=0
 private stamp=''
 private face=painted(512,512,()=>{})
 constructor(camera:T.Camera,cap:T.Texture|null){
  this.mat=new T.MeshMatcapMaterial({matcap:cap,vertexColors:true,toneMapped:false})
  this.right=glove(this.mat);this.left=glove(this.mat,true)
  const glass=new T.Mesh(new T.CircleGeometry(.039,54),new T.MeshBasicMaterial({map:this.face,toneMapped:false}))
  glass.position.z=.0775;this.left.add(glass)
  camera.add(this.right,this.left)
 }
 reset(){this.show=false;this.take=this.swing=this.raise=0}
 change(){this.swing=.41}
 reach(){this.take=.67}
 private dial(){
  const stamp=clock(this.time)+Math.ceil(this.energy)
  if(stamp===this.stamp)return
  this.stamp=stamp
  const c=(this.face.image as HTMLCanvasElement).getContext('2d')!
  c.save();c.fillStyle='#102222';c.fillRect(0,0,512,512)
  c.translate(256,256);c.fillStyle=this.energy>=0&&this.time<60?'#ff8e69':'#b4eace'
  for(let i=0;i<60;i++){c.fillRect(-2,-249,i%5?3:7,i%5?11:27);c.rotate(Math.PI/30)}
  c.textAlign='center';c.font='bold 95px monospace';c.fillText(clock(this.time).replace(' ∶ ',':'),0,22)
  c.font='bold 34px monospace';c.fillText(this.energy<0?'TEMPS':'RESTANT',0,-93)
  c.fillText(this.energy<0?'PARIS  XIV':Math.ceil(this.energy)+' %',0,114)
  c.restore();this.face.needsUpdate=true
 }
 update(c:T.PerspectiveCamera,props:T.Group[],model:number,visible:boolean,lit:boolean,dt:number){
  const g=props[model]
  this.mat.color.setScalar(lit?1.35:.32)
  this.right.visible=visible
  const k=Math.sin(Math.PI*this.swing/.41),grab=Math.sin(Math.PI*this.take/.67)
  this.swing=Math.max(0,this.swing-Math.min(.085,dt));this.take=Math.max(0,this.take-Math.min(.085,dt))
  g.position.y+=.049+.022*Number(model!==0)-k*.29-grab*.045
  this.right.quaternion.copy(g.quaternion)
  this.right.position.set(0,model?-.11:0,model?0:.111).applyQuaternion(g.quaternion).add(g.position)
  if(model)this.right.rotateX(1.38)
  this.raise+=((this.show?1:0)-this.raise)*(1-Math.exp(-dt*10))
  const f=clamp(this.raise+grab)
  this.left.visible=visible&&f>.015
  if(this.left.visible){
   this.dial()
   this.left.position.set(-Math.min(.075,c.aspect*.097),-.41+.357*f,-.326-.104*grab)
   this.left.rotation.set(-.31*(1-f),.22+.77*grab,.19-.093*f)
   this.left.scale.setScalar(Math.min(1,c.aspect*1.67))
  }
 }
}
