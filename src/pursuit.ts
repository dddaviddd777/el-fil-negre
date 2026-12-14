import {type P,yaw,clamp,dist,mix,wall,locate,closeBy,doors} from './level.ts'
import {crawlDistance} from './explore.ts'
export type Echo={point:P,range:number,bearing:number,bends:number,step:boolean,opacity:number,phase:number}
// Read the actual walked line backwards. Breaks in the trail are never
// traversable. Behind a bend the apparent source is the first corner.
export function acousticPath(p:P,history:P[],length:number){
 let q=p,range=0,bends=0,source:P|undefined,heading:number|undefined
 for(let i=history.length-1;i>=0&&range<length-.001;i--){
  const to=history[i],d=dist(q,to)
  if(d<.002)continue
  if(d>1.55)return
  const a=yaw(q,to)
  if(heading!==undefined){
   const bend=Math.acos(clamp(Math.cos(a-heading),-1,1))
   bends+=Math.max(0,bend-.09)
   if(bends>.43&&!source&&range>.5)source=q
  }
  heading=a
  const f=Math.min(1,(length-range)/d)
  q={x:mix(q.x,to.x,f),z:mix(q.z,to.z,f)}
  range+=d*f
 }
 if(range<length-.02)return
 return {point:q,range,bearing:yaw(p,source??q),bends}
}
export class Pursuit{
 distance=0
 wait=6
 phase=0
 age=0
 retreat=0
 reset(wait=6){this.wait=wait;this.distance=this.retreat=this.age=this.phase=0}
 update(dt:number,ds:number,p:P,history:P[],angle:number,pitch:number,lit:boolean,rate:number,random=Math.random):Echo|undefined{
  if(this.wait>0){this.wait-=dt*rate;return}
  if(closeBy(p,doors).d<4||crawlDistance(p)<2){this.reset(4);return}
  if(!this.distance){
   if(history.length<12)return
   this.distance=8+random()*2
  }
  const route=acousticPath(p,history,this.distance)
  if(!route||wall(route.point).d<.21||locate(route.point).s.k===4||dist(p,route.point)<1.64){
   this.reset(2+random()*4);return
  }
  this.age+=dt
  const facing=Math.cos(yaw(p,route.point)-angle)*Math.cos(pitch+.24/this.distance)
  if(this.age>21||this.distance<2.15||lit&&facing>.91&&route.bends<.9)this.retreat+=dt
  else if(this.retreat>0)this.retreat+=dt
  if(this.retreat>1.5||this.distance>22){this.reset(9+random()*18);return}
  const rateMS=this.retreat?-2.28:lit?(this.distance>5?1.67:.45):2.32
  this.distance+=ds-dt*rateMS
  const old=this.phase;this.phase+=dt*Math.abs(rateMS)/.77
  return {...route,phase:this.phase,step:Math.floor(this.phase)!==Math.floor(old),opacity:clamp(this.age*.92)*clamp(1-this.retreat/1.5)}
 }
}
