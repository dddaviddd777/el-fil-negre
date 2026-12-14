import {type P,point,sections,on,dist,locate,wall,chambers,yaw,clamp,tour,ground,move} from './level.ts'
import {well} from './pilot.ts'

const names=[
 ['L’ull de pedra','Una cara tallada a la calcària et mira des del fons de la sala. A l’altre costat hi ha restes de cisellades.'],
 ['El refugi','Dos llits de ferro rovellat i una caixa de provisions. Algú ha deixat una tassa.'],
 ['La sala de les ones','Una pintura ocre ressegueix les ones d’un riu imaginari sobre la roca.'],
 ['El cinema buit','Una pantalla tacada, bancs de fusta i un projector que ja no funciona.'],
 ['El pou negre','Una cadena desapareix sota el brocal. La humitat s’ha menjat el ferro.'],
 ['L’esfondrament','Les bigues han cedit. Entre els blocs encara s’endevina la forma d’un arc.'],
 ['La porta de ferro','Una porta de planxa segellada, coberta de reblons. A sota hi ha un sobre doblegat.'],
 ['La cambra de les aigües','Al costat de les canonades, una escala rovellada baixa fins al nivell de l’aigua.'],
 ['La maleta','Una maleta oberta, una llibreta i un parell d’ampolles. Fa temps que ningú no ve a recollir-la.'],
 ['El rellotge de sol','Un disc de pedra amb raigs gravats. Aquí sota, l’agulla no farà mai ombra amb el sol.']
]
export const rooms=chambers.map((v,i)=>{
 const p=point(v),s=locate(p).s
 // Face a solid sector of each chamber, including elbows. The direction
 // opposite the opening bisector leaves both adjoining passages free.
 const exits=sections.flat().flatMap(v=>dist(v.a,p)<.15?[v.b]:dist(v.b,p)<.15?[v.a]:[])
 const away=exits.reduce((q,t)=>({x:q.x+(p.x-t.x)/dist(p,t),z:q.z+(p.z-t.z)/dist(p,t)}),{x:0,z:0})
 const angle=Math.hypot(away.x,away.z)>.22?Math.atan2(away.x,-away.z):yaw(s.a,s.b)+Math.PI/2
 const dx=Math.cos(angle),dz=Math.sin(angle)
 const pos=(x:number,z:number)=>({x:p.x+x*dx+z*dz,z:p.z+x*dz-z*dx})
 const depth=[1.52,.88,1.78,.74,.56,.78,1.74,1.32,.68,1.48][i]
 return {p,i,angle,dx,dz,pos,depth,r:wall(p).d,title:names[i][0],desc:names[i][1],
  pose:{...pos(0,-1.34),angle,pitch:i===8||i===4?-.24:-.095}}
})
export function roomAt(p:P,extra=0){
 return rooms.find(r=>dist(r.p,p)<r.r+extra)
}
// Signed elevation relative to the floor. The sheet dips under the dry museum path.
export const waterOffset=(p:P)=>clamp((locate(p,tour).d-2)/2)*.114-.019
export const chamberWater=.094
export const wellLevel=.304
export function waterDepth(p:P){
 if(dist(p,well)<.564)return wellLevel
 const room=roomAt(p,.17)
 if(room){
  if(room.i===4||room.i===7)return chamberWater
  if(dist(room.p,p)<room.r-.42)return 0
 }
 const q=locate(p)
 return q.s.k===3&&q.d<1.04?Math.max(0,waterOffset(p)):0
}
// Five collapsed lintels in the narrow side network only. No obstruction
// touches a museum gallery, marked exit or chamber.
export const throats=[12,23,27,35,49].map(i=>{
 const s=sections[i][i===27?2:0],d=s.len*.5
 const a=on(s,d)
 return {p:a,s,d,angle:yaw(s.a,s.b)}
})
export function crawlDistance(p:P){
 let d=Infinity
 for(const gate of throats)d=Math.min(d,dist(p,gate.p))
 return d
}
export function forcedPosture(p:P){
 if(crawlDistance(p)<1.02)return 2
 const q=locate(p)
 return q.s.k===4&&!roomAt(p,-.75)&&locate(p,tour).d>2.65?1:0
}
export function walk(p:P,dx:number,dz:number,stance:number){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.07))
 for(let i=0;i<n;i++){
  const prev={...p}
  move(p,dx/n,dz/n)
  if(stance!==2&&crawlDistance(p)<1.02&&crawlDistance(p)<crawlDistance(prev)){
   Object.assign(p,prev);return false
  }
  const r=roomAt(p)
  if(!r)continue
  const x=p.x-r.p.x,z=p.z-r.p.z
  const side=x*r.dx+z*r.dz,forward=x*r.dz-z*r.dx
  if(forward>r.depth&&Math.abs(side)<1.68&&forward<r.r+.24){
   const old=(prev.x-r.p.x)*r.dz-(prev.z-r.p.z)*r.dx
   const prevSide=(prev.x-r.p.x)*r.dx+(prev.z-r.p.z)*r.dz
   if(Math.abs(prevSide)>=1.68||old<=r.depth||forward>=old)Object.assign(p,prev)
  }
 }
 return true
}
export const eyes=[1.565,.99,.47]
import {moveBelow} from './depth.ts'
export class Body{
 stance=0
 lean=0
 height=eyes[0]
 tilt=0
 reset(p:P,stance=0){
  this.stance=stance;this.lean=this.tilt=0
  this.height=eyes[Math.max(stance,forcedPosture(p))]
 }
 view(p:P,angle:number,dt:number,lean:number,below=false){
  const forced=below?0:forcedPosture(p),stance=Math.max(this.stance,forced)
  this.height+=(eyes[stance]-this.height)*(1-Math.exp(-dt*9))
  if(forced)this.height=Math.min(this.height,eyes[forced]+.043)
  this.tilt+=(clamp(lean||this.lean,-1,1)-this.tilt)*(1-Math.exp(-dt*10))
  const reach=this.tilt*(stance===2?.165:.32)
  const q={x:p.x,z:p.z}
  if(Math.abs(reach)>.001)(below?moveBelow:walk)(q,Math.cos(angle)*reach,Math.sin(angle)*reach,stance)
  return {p:q,height:this.height+(below?0:ground(p.x,p.z)-ground(q.x,q.z))-Math.abs(this.tilt)*.048,roll:-this.tilt*.135}
 }
}
