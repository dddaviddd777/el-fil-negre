import * as T from 'three'
import {painted,random} from './materials.ts'
/** The torch is a camera-local model. Its materials use a studio reflection map
 * so the lens does not cast a shadow across the light cone. */
export class Lantern{
 group=new T.Group()
 indicator=new T.MeshBasicMaterial({color:0xe9bd75})
 dark:T.MeshMatcapMaterial
 body:T.MeshMatcapMaterial
 brass:T.MeshMatcapMaterial
 constructor(camera:T.Camera){
  const r=random(73)
  const matcap=painted(256,256,c=>{
   const g=c.createLinearGradient(0,0,180,236)
   for(const [offset,color] of [[0,'#e1d2b3'],[.11,'#ebdfce'],[.18,'#7d756b'],[.21,'#373532'],[.28,'#ebdac3'],[.43,'#655f53'],[.58,'#292824'],[.85,'#100f11'],[1,'#686358']] as const)g.addColorStop(offset,color)
   c.fillStyle=g;c.fillRect(0,0,256,256)
   for(let i=0;i<12000;i++){c.fillStyle=r()<.5?'#d9cab11a':'#140f0b22';c.fillRect(256*r(),256*r(),r()*2,r()*3)}
  })
  const material=(color:number)=>new T.MeshMatcapMaterial({matcap,color,toneMapped:false})
  this.dark=material(0x47474a);this.body=material(0x979797);this.brass=material(0xc39664)
  const segment=(z:number,r:number,end:number,len:number,m:T.Material,n=40)=>{
   const o=new T.Mesh(new T.CylinderGeometry(end,r,len,n),m)
   o.rotation.x=Math.PI/2;o.position.z=z
   this.group.add(o)
   return o
  }
  segment(.046,.032,.019,.082,this.dark)
  segment(.111,.019,.019,.138,this.body)
  segment(.003,.035,.034,.027,this.body)
  segment(-.01,.0355,.0355,.005,this.dark)
  segment(-.005,.0357,.0357,.002,this.brass)
  for(let i=0;i<7;i++)segment(.018+i*.004,.033-.00075*i,.033-.00075*i,.0026,i%2?this.body:this.dark)
  for(let i=0;i<20;i++)segment(.092+.003*i,.0201,.0201,.0018,this.dark,24)
  for(const z of [.054,.078])segment(z,.024,.024,.002,this.brass)
  const sw=segment(.066,.008,.008,.006,this.dark)
  sw.position.y=.021;sw.rotation.x=0
  const led=segment(.066,.002,.002,.001,this.indicator,12)
  led.position.y=.024;led.rotation.x=0
  camera.add(this.group)
 }
 update(camera:T.PerspectiveCamera,lit:boolean,bob:number){
  const a=camera.aspect,f=Math.tan(camera.fov*Math.PI/360)
  const side=Math.min(.655,.54*a)
  this.group.position.set(side*.39*f,-.288*f+bob*.22,-.39)
  this.group.rotation.set(.5-.12*side+bob*.48,.18+side*.56,-.11,'YXZ')
  const k=lit?1:.32
  this.body.color.setRGB(.28*k,.27*k,.248*k);this.dark.color.setRGB(.063*k,.061*k,.056*k);this.brass.color.setRGB(.54*k,.3*k,.138*k)
  this.indicator.color.setHex(lit?0xeab964:0x151310)
 }
}
