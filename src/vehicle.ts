import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {clamp,dist,ground} from './level.ts'
import {painted,random} from './materials.ts'
import {type Scooters,topSpeed} from './scooter.ts'

const rubber=0x232528,frame=0x43494b,steel=0x999890,paint=0x328779,amber=0xf5aa45
const half=Math.PI/2
type V=[number,number,number]

// Bake the two meshes once. The parked units share all geometry and materials.
function build(cockpit:boolean){
 const parts:T.BufferGeometry[]=[],rng=random(744)
 function add(g:T.BufferGeometry,col:number,x:number,y:number,z:number,ax=0,ay=0,az=0){
  const geom=g.index?g.toNonIndexed():g
  const rgb=new T.Color(col),tint=[]
  for(let i=0;i<geom.attributes.position.count;i++){
   const k=.74+.48*rng()
   tint.push(k*rgb.r,k*rgb.g,k*rgb.b)
  }
  geom.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geom.rotateX(ax);geom.rotateY(ay);geom.rotateZ(az);geom.translate(x,y,z);parts.push(geom)
 }
 function box(w:number,h:number,l:number,c:number,p:V,r=.004,x=0,z=0){
  add(new RoundedBoxGeometry(w,h,l,1,r),c,...p,x,0,z)
 }
 function rod(r:number,a:V,b:V,c:number,end=r){
  const start=new T.Vector3(...a),d=new T.Vector3(...b).sub(start)
  const v=start.addScaledVector(d,.5)
  const g=new T.CylinderGeometry(end,r,d.length(),cockpit?20:12)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  add(g,c,v.x,v.y,v.z)
 }
 function wire(points:V[],r=.003){
  const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
  add(new T.TubeGeometry(curve,22,r,6,false),rubber,0,0,0)
 }
 // Coordinates relative to the handlebar centre. Negative Z is forward.
 rod(.014,[-.29,0,0],[.29,0,0],frame)
 for(const s of [-1,1]){
  const axis=(a:number,b:number,r:number,c:number)=>rod(r,[a*s,0,0],[b*s,0,0],c)
  axis(.148,.296,.019,rubber)
  axis(.126,.15,.02,steel)
  axis(.146,.151,.021,amber)
  axis(.288,.299,.021,frame)
  axis(.10,.125,.024,frame)
  for(let j=0;j<13;j++)axis(.16+j*.009,.163+j*.009,.0198,0x353639)
  rod(.009,[s*.116,.002,-.008],[s*.14,.005,-.054],frame)
  rod(.006,[s*.14,.005,-.054],[s*.25,.016,-.041],steel)
  wire([[s*.134,.002,-.035],[s*.107,.003,-.104],[s*.039,-.14,-.139],[0,-.24,-.043]])
  if(cockpit){
   // Wrists, cuffs, seams and individual curled fingers follow the steering column.
   const oval=(x:number,y:number,z:number,w:number,h:number,l:number,col:number,a=0)=>
    add(new T.SphereGeometry(1,14,10).scale(w,h,l),col,s*x,y,z,a)
   rod(.042,[s*.216,-.015,.064],[s*.322,-.163,.262],0x383937,.071)
   for(let j=0;j<6;j++)rod(.043+j*.001,[s*(.214+j*.004),-.006-j*.006,.056+j*.008],[s*(.219+j*.004),-.012-j*.006,.065+j*.008],j===3?0x807056:0x262724)
   oval(.214,.014,.028,.052,.034,.064,0x705a44,.35)
   for(let i=0;i<4;i++){
    const x=.179+.023*i
    oval(x,.026,-.005,.014,.017,.041-i*.002,0x67513f,.23)
    oval(x,.008,-.029,.013,.024,.014,0x473b2f,-.37)
    oval(x,.041,-.006,.010,.003,.015,0x362e28,.18)
   }
   oval(.171,-.009,.025,.018,.02,.046,0x6a543f,-.37)
   for(let j=0;j<3;j++)oval(.195+.019*j,.046,.023,.004,.002,.023,0xa58b68,.17)
  }
 }
 box(.118,.078,.073,rubber,[0,.005,.006],.017,-.53)
 box(.105,.066,.015,0x535553,[0,.024,.04],.007,-.53)
 rod(.026,[0,0,0],[0,-.18,-.035],paint)
 rod(.031,[0,-.054,-.01],[0,-.075,-.014],amber)
 box(.019,.019,.017,amber,[.121,-.015,.026])
 if(!cockpit){
  rod(.024,[0,-.13,-.025],[0,-.946,-.158],paint)
  rod(.028,[0,-.85,-.142],[0,-.96,-.16],frame)
  rod(.029,[0,-.814,-.136],[0,-.839,-.14],amber)
  rod(.023,[0,-.32,-.06],[0,-.36,-.066],0xe8dec4)
  wire([[0,-.16,-.061],[.072,-.35,-.11],[.067,-.67,-.05],[.015,-.97,-.12]],.004)
  box(.151,.073,.68,paint,[0,-1.02,.315],.027)
  box(.142,.017,.612,rubber,[0,-.977,.317],.008)
  for(let i=0;i<17;i++)box(.123,.004,.007,frame,[0,-.967,.046+.033*i],.001)
  for(const s of [-1,1]){
   box(.005,.016,.42,amber,[s*.075,-1.019,.28])
   rod(.019,[s*.035,-.886,-.142],[s*.035,-1.023,.074],frame)
   rod(.012,[s*.042,-.9,-.146],[s*.042,-1.012,-.12],frame)
   rod(.015,[s*.042,-1.014,.591],[s*.042,-1.012,.73],frame)
  }
  for(const z of [-.12,.73]){
   add(new T.TorusGeometry(.093,.031,10,36),rubber,0,-1.016,z,0,half)
   rod(.064,[-.024,-1.016,z],[.024,-1.016,z],frame)
   for(const s of [-1,1]){
    add(new T.TorusGeometry(.067,.004,6,32),steel,s*.021,-1.016,z,0,half)
    rod(.019,[s*.036,-1.016,z],[s*.048,-1.016,z],steel)
   }
   add(new T.TorusGeometry(.139,.012,6,22,Math.PI*.83),frame,0,-1.016,z,0,half,.01)
  }
  rod(.008,[.063,-1.03,.473],[.189,-1.136,.581],frame)
  box(.06,.018,.08,0x982810,[0,-.895,.786])
  box(.062,.047,.052,0xf5e8bd,[0,-.072,-.055],.012)
 }
 const geometry=mergeGeometries(parts)
 for(const g of parts)g.dispose()
 return geometry
}
export class Vehicles{
 private parked=new T.Group()
 private cockpit=new T.Group()
 private unit=new T.Group()
 private digits=painted(384,224,()=>{})
 private last=-1
 private surface:T.MeshMatcapMaterial
 private fleet?:Scooters
 private speed=0
 constructor(scene:T.Scene,camera:T.PerspectiveCamera,matcap:T.Texture|null){
  const model=new T.Mesh(build(false),new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.65}))
  model.castShadow=model.receiveShadow=true
  this.unit.add(model)
  const red=new T.Mesh(new T.BoxGeometry(.061,.019,.029),new T.MeshBasicMaterial({color:0xe44322,toneMapped:false}))
  red.position.set(0,-.897,.829);this.unit.add(red)
  const glow=new T.Mesh(new T.BoxGeometry(.072,.009,.05),new T.MeshBasicMaterial({color:0x8be4c1,toneMapped:false}))
  glow.position.set(0,.044,.045);glow.rotation.x=1.04;this.unit.add(glow)
  scene.add(this.parked)
  this.surface=new T.MeshMatcapMaterial({matcap,vertexColors:true,toneMapped:false})
  this.cockpit.add(new T.Mesh(build(true),this.surface))
  const panel=new T.Mesh(new T.PlaneGeometry(.099,.06),new T.MeshBasicMaterial({map:this.digits,toneMapped:false}))
  panel.rotation.x=-.53;panel.position.set(0,.029,.048)
  this.cockpit.add(panel);this.cockpit.visible=false
  camera.add(this.cockpit)
 }
 use(fleet?:Scooters){
  this.fleet=fleet
  this.parked.visible=!!fleet
  if(!fleet)return
  fleet.parked.forEach((v,i)=>{
   if(!this.parked.children[i])this.parked.add(this.unit.clone())
   const g=this.parked.children[i]
   const floor=ground(v.x,v.z)
   const slope=(ground(v.x+.6*Math.sin(v.angle),v.z-.6*Math.cos(v.angle))-floor)/.6
   g.position.set(v.x,floor+1.141,v.z)
   g.rotation.set(Math.atan(slope),-v.angle,-.047,'YXZ')
  })
 }
 get riding(){return !!this.fleet?.riding}
 draw(c:T.PerspectiveCamera,light:boolean,dt:number,photo:boolean){
  const f=this.fleet
  if(f)this.parked.children.forEach((g,i)=>{g.visible=i!==f.active&&dist(c.position,f.parked[i])<24})
  this.cockpit.visible=this.riding&&!photo
  if(!f||!this.cockpit.visible)return
  this.surface.color.setScalar(light?1.54:.24)
  const scale=Math.min(1,c.aspect*1.52),t=Math.tan(c.fov*Math.PI/360)
  this.speed+=(f.speed-this.speed)*clamp(dt*10)
  this.cockpit.scale.set(.55*scale,.55,.55)
  this.cockpit.position.set(0,-.275*t*(.67+.025*(this.speed-f.speed)), -.275)
  this.cockpit.rotation.set(0,-f.steer*.23,-f.steer*.082)
  const speed=Math.round(f.speed*3.6)
  if(speed===this.last)return
  this.last=speed
  const ctx=(this.digits.image as HTMLCanvasElement).getContext('2d')!
  ctx.fillStyle='#061617';ctx.fillRect(0,0,384,224)
  ctx.fillStyle='#a1f1dc';ctx.textAlign='center';ctx.font='bold 141px monospace'
  ctx.fillText(String(speed).padStart(2,'0'),135,151)
  ctx.font='bold 35px monospace';ctx.fillText('km/h',293,144)
  for(let i=0;i<16;i++){
   ctx.fillStyle=i/16<f.speed/topSpeed?i>12?'#ffa452':'#76dfbf':'#294039'
   ctx.fillRect(20+i*22,182,17,14)
  }
  this.digits.needsUpdate=true
 }
}
