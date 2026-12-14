import * as T from 'three'
import {painted,random} from './materials.ts'
import {ground,type P,dist,wall} from './level.ts'

type Mark=P&{y:number,face:number,kind:number}
export type Field={rooms:number[],marks:Mark[],compass:boolean,notes:string,photos:string[],ink:number[][]}
export function equipment():Field{return {rooms:[],marks:[],compass:false,notes:'',photos:[],ink:[]}}
const paper=document.getElementById('draft') as HTMLCanvasElement
export function sketch(data:()=>Field){
 const ctx=paper.getContext('2d')!
 function redraw(){
  ctx.clearRect(0,0,paper.width,paper.height)
  ctx.strokeStyle='#483224';ctx.lineWidth=3.3;ctx.lineCap=ctx.lineJoin='round'
  for(const s of data().ink){
   ctx.beginPath();ctx.moveTo(s[0],s[1]);for(let i=2;i<s.length;i+=2)ctx.lineTo(s[i],s[i+1]);ctx.stroke()
  }
 }
 let id=-1
 paper.onpointerdown=e=>{
  if(id!==-1||data().ink.length>=128)return
  id=e.pointerId;paper.setPointerCapture(id);data().ink.push([]);add(e)
 }
 function add(e:PointerEvent){
  if(e.pointerId!==id)return
  const lines=data().ink,s=lines[lines.length-1],r=paper.getBoundingClientRect()
  const x=Math.round((e.clientX-r.left)*paper.width/r.width),y=Math.round((e.clientY-r.top)*paper.height/r.height)
  if(!s||s.length>=1800||Math.hypot(s[s.length-2]-x,s[s.length-1]-y)<4)return
  s.push(x,y);redraw()
 }
 paper.onpointermove=add
 paper.onlostpointercapture=()=>{id=-1}
 document.getElementById('undoInk')!.onclick=()=>{data().ink.pop();redraw()}
 return redraw
}
const strokes=[-1,1,0].map((dir,j)=>new T.MeshStandardMaterial({
 transparent:true,depthWrite:false,roughness:.99,side:T.DoubleSide,
 map:painted(256,256,c=>{
  const r=random(j+685);c.translate(128,128);c.scale(dir||1,1)
  c.strokeStyle='#ffefd2';c.lineCap='round'
  for(let n=0;n<16;n++){
   c.beginPath();c.globalAlpha=.13+r()*.21;c.lineWidth=2+r()*6
   const x=r()*12-6,y=r()*12-6
   if(dir){
    c.moveTo(-92+x,y);c.lineTo(92+x,y-3)
    c.moveTo(18+x,-70+y);c.lineTo(92+x,y);c.lineTo(22+x,63+y)
   }else{
    c.moveTo(x-71,y-61);c.lineTo(x+66,y+71)
    c.moveTo(x+69,y-76);c.lineTo(x-64,y+69)
   }
   c.stroke()
  }
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<2000;i++){c.globalAlpha=r();c.fillRect(r()*256-128,r()*256-128,3,2)}
 })
}))
const plane=new T.PlaneGeometry(.325,.325),stone=new T.DodecahedronGeometry(1,0)
const chalkStone=new T.MeshStandardMaterial({color:0xd9b484,flatShading:true,roughness:.98})
import {bottom,coords,free} from './depth.ts'
export class Signs {
 below=false
 root=new T.Group()
 constructor(scene:T.Scene){scene.add(this.root)}
 show(field:Field,blind:boolean,reverse=false){
  this.root.clear()
  if(blind)return
  for(const m of field.marks){
   if((m.y< -2.6)!==this.below)continue
   const g=new T.Group()
   g.position.set(m.x,m.y,m.z);g.rotation.y=m.face
   if(m.kind===3){
    for(let i=0;i<5;i++){
     const rock=new T.Mesh(stone,chalkStone)
     rock.scale.set(.12-i*.016,.032,.098-i*.013);rock.position.set(.007*Math.sin(i),i*.054+.03,0);rock.rotation.y=i*1.72
     rock.castShadow=true;g.add(rock)
    }
   }else g.add(new T.Mesh(plane,strokes[reverse&&m.kind<2?1-m.kind:m.kind]))
   this.root.add(g)
  }
 }
 mark(field:Field,p:P,angle:number,kind:number,camera:T.PerspectiveCamera,chunks:Map<number,T.Group>){
  let m:Mark
  if(kind===3){
   const t={x:p.x+.63*Math.sin(angle),z:p.z-.63*Math.cos(angle)}
   if(this.below?!free(coords(t).i,coords(t).j):wall(t).d<.19||wall(p).d<.24)return 'Acosta’t a un espai obert.'
   m={...t,y:this.below?bottom:ground(t.x,t.z),face:0,kind}
  }else{
   const ray=new T.Raycaster()
   camera.updateMatrixWorld()
   ray.setFromCamera(new T.Vector2(),camera);ray.far=2.38
   const targets:T.Object3D[]=[]
   for(const g of chunks.values())for(const o of g.children)if(!(o instanceof T.InstancedMesh)&&(o as T.Mesh).visible)targets.push(o)
   const hit=ray.intersectObjects(targets,false)[0]
   if(!hit?.face||Math.abs(hit.face.normal.y)>.62)return 'Mira de prop una paret per dibuixar-hi.'
   const n=hit.face.normal.clone().normalize()
   if(n.dot(ray.ray.direction)>0)n.negate()
   const v=hit.point.clone().addScaledVector(n,.048)
   m={x:v.x,y:v.y,z:v.z,face:Math.atan2(n.x,n.z),kind}
  }
  const i=field.marks.findIndex(a=>dist(a,m)<.22&&Math.abs(a.y-m.y)<.23)
  if(i>=0)field.marks.splice(i,1)
  if(field.marks.length>=128)return 'Ja has col·locat 128 senyals.'
  field.marks.push(m)
  return kind===3?'Has deixat un munt de pedres.':'Has marcat la paret amb guix.'
 }
}
export function photograph(canvas:HTMLCanvasElement){
 const out=document.createElement('canvas'),s=Math.min(1,640/Math.max(canvas.width,canvas.height))
 out.width=Math.round(canvas.width*s);out.height=Math.round(canvas.height*s)
 out.getContext('2d')!.drawImage(canvas,0,0,out.width,out.height)
 return out.toDataURL('image/jpeg',.77)
}
