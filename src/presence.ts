import {type P,dist,clamp} from './level.ts'
import {refuge} from './stalking.ts'

export const phenomena=['grit','scrape','breath','silence','turn'] as const
export type Phenomenon=typeof phenomena[number]
export type Fear={wait:number,count:number,stress:number,order:Phenomenon[],previous?:Phenomenon,lastTurn:number}

// Pacing is independent of frame rate. A legacy save may hold the old bag
// of whispers, apparitions and forced returns. Keep its progress, not the bag.
export class Presence {
 data:Fear
 private idle=0
 private heading?:number
 constructor(data?:Fear){
  this.data=data?{...data,order:data.order.filter(e=>phenomena.includes(e))}:{wait:14,count:0,stress:0,order:[],lastTurn:0}
 }
 update(dt:number,ds:number,heading:number,light:boolean,history:P[],p:P,rate=1,random=Math.random){
  const d=this.data
  const turn=heading-(this.heading??heading);this.heading=heading
  this.idle=ds<.0005?this.idle+dt:0
  d.lastTurn=Math.max(0,d.lastTurn-dt*.38)+Math.min(.4,Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn))))
  const retracing=history.length>14&&dist(p,history[history.length-13])<5
  const target=clamp(.17+Number(!light)*.25+Number(retracing)*.28+.3*clamp(d.lastTurn/4)+.26*clamp(this.idle/14))
  d.stress+=(target-d.stress)*(1-Math.exp(-dt*.37))
  d.wait-=rate*(dt*(.8+.61*d.stress)+ds*.045)
  if(d.wait>0||refuge(p))return
  if(!d.order.length){
   d.order=[...phenomena]
   for(let i=d.order.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));[d.order[i],d.order[j]]=[d.order[j],d.order[i]]
   }
   if(d.order[0]===d.previous)d.order.push(d.order.shift()!)
  }
  const event=d.order.shift()!
  d.previous=event;d.wait=34+random()*34;d.count++;d.lastTurn=0
  return event
 }
}

// Only game events enter the short-term memory. A stop leaves exactly one
// unmatched footfall, even if the player pauses for a long time.
export type CopySound='step'|'click'
export class Mimic {
 private queue:{time:number,kind:CopySound}[]=[]
 private last=-10
 private stride=0
 private count=0
 private extra=false
 remember(time:number,kind:CopySound){
  if(kind==='step'){
   const interval=time-this.last
   this.count=interval<1.38?this.count+1:1
   this.stride=clamp(interval,.24,.89)
   this.last=time;this.extra=this.count>=3
  }
  if(this.queue.length<12)this.queue.push({time:time+.31,kind})
 }
 sample(time:number):CopySound|undefined{
  if(this.queue.length&&this.queue[0].time<=time)return this.queue.shift()!.kind
  if(this.extra&&time>=this.last+this.stride+.31){
   this.extra=false;this.count=0;return 'step'
  }
 }
 clear(){this.queue=[];this.extra=false;this.count=0;this.last=-10}
}
