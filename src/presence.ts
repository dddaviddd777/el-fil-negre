import {type P,dist,clamp,locate,closeBy,doors,wall} from './level.ts'
import {crawlDistance,roomAt} from './explore.ts'
export const phenomena=['steps','shadow','murmur','turn','breath','silence','return'] as const
export type Phenomenon=typeof phenomena[number]
export type Fear={wait:number,count:number,stress:number,order:Phenomenon[],previous?:Phenomenon,lastTurn:number}
export class Presence {
 data:Fear
 private idle=0
 private heading?:number
 private traveled=0
 constructor(data?:Fear){
  this.data=data??{wait:11,count:0,stress:0,order:[],lastTurn:0}
 }
 update(dt:number,ds:number,heading:number,light:boolean,history:P[],p:P,rate=1,random=Math.random){
  const d=this.data
  const turn=heading-(this.heading??heading);this.heading=heading
  this.idle=ds<.0005?this.idle+dt:0
  this.traveled+=ds
  d.lastTurn=Math.max(0,d.lastTurn-dt*.38)+Math.min(.4,Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn))))
  const retracing=history.length>14&&dist(p,history[history.length-13])<5
  const target=clamp(.17+Number(!light)*.25+Number(retracing)*.28+.3*clamp(d.lastTurn/4)+.26*clamp(this.idle/14))
  d.stress+=(target-d.stress)*(1-Math.exp(-dt*.37))
  d.wait-=rate*(dt*(.8+.61*d.stress)+ds*.084)
  if(d.wait>0||closeBy(p,doors).d<3.6||crawlDistance(p)<2.45)return
  if(!d.order.length){
   d.order=[...phenomena]
   for(let i=d.order.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[d.order[i],d.order[j]]=[d.order[j],d.order[i]]
   }
   if(!d.count)d.order.unshift(...d.order.splice(d.order.indexOf('steps'),1))
   else if(d.order[0]===d.previous)d.order.push(d.order.shift()!)
  }
  // Returns affect a moving explorer only. Never chain teleports.
  const allowed=(e:Phenomenon)=>e!=='return'||(this.traveled>17&&d.count>2&&this.idle<.8&&history.length>15)
  const i=d.order.findIndex(allowed)
  let event:Phenomenon=i>=0?d.order.splice(i,1)[0]:'breath'
  if(i<0)d.order=[]
  if(event==='return')this.traveled=0
  d.previous=event;d.wait=24+random()*25;d.count++;d.lastTurn=0
  return event
 }
}
export function familiar(p:P,history:P[]){
 for(let i=history.length-14;i>=Math.max(0,history.length-32);i--){
  const q=history[i]
  if(dist(p,q)>8&&dist(p,q)<30&&wall(q).d>.34&&closeBy(q,doors).d>5&&locate(q).s.k!==4&&!roomAt(q))return {x:q.x,z:q.z}
 }
}
export function apparition(p:P,angle:number){
 // Trace several possible sight lines. A blank wall never becomes a screen.
 for(const turn of [.14,-.14,.04,-.04,0,Math.PI]){
  let result:P|undefined
  for(let d=.55;d<=8.6;d+=.22){
   const q={x:p.x+d*Math.sin(angle+turn),z:p.z-d*Math.cos(angle+turn)}
   if(wall(q).d<.27||locate(q).s.k===4)break
   if(d>3.1)result=q
  }
  if(result)return result
 }
}
