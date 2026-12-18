import {type P,yaw,clamp,dist,mix,ground} from './level.ts'
import {walk,waterDepth} from './explore.ts'
import {ahead,clearLine,passable,refuge,route,soundPath} from './stalking.ts'
export type Behaviour='observe'|'follow'|'imitate'|'approach'|'ambush'|'chase'|'search'|'withdraw'
export type Bearing={point:P,range:number,bearing:number,bends:number}
export type Echo=Bearing&{mode:Behaviour,heading:number,speed:number,phase:number,step:boolean,wet:boolean,close:boolean,peek:number}
export type Senses={p:P,angle:number,pitch:number,lit:boolean,ds:number,rate:number,found:number,history:P[],eye?:number}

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

const turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export class Pursuit {
 point?:P
 mode:Behaviour='observe'
 wait=36
 phase=0
 heading=0
 private age=0
 private walked=0
 private opening=true
 private exposure=0
 private speed=0
 private lost=0
 private target?:P
 private goal?:P
 private path:P[]=[]
 private rethink=0
 private listen=0
 private toSound:P[]=[]
 private seen=false
 private time=0
 private blocked=0
 reset(wait=36,opening=true){
  this.point=this.goal=this.target=undefined
  this.wait=wait;this.opening=opening
  this.speed=this.walked=this.lost=this.age=this.time=this.exposure=this.phase=this.rethink=this.listen=this.blocked=0
  this.seen=false;this.path=[];this.toSound=[]
  this.mode='observe'
 }
 // Slide along the outside of the shoulders. Keep the camera out of the
 // skeleton even when running straight at it, and allow a sidestep past it.
 separate(p:P,prev:P,stance:number){
  if(!this.point||dist(p,this.point)>=.79)return
  const a=yaw(this.point,p),r=.79-dist(p,this.point)
  walk(p,r*Math.sin(a),-r*Math.cos(a),stance)
  if(dist(p,this.point)<.76)Object.assign(p,prev)
 }
 private enter(mode:Behaviour){
  this.mode=mode;this.age=0;this.rethink=0;this.path=[];this.goal=undefined
 }
 // No materialisation inside the view. A blind bend is a better entrance
 // than the middle of a corridor. In a straight gallery pick up the trail.
 private arrive(s:Senses,random:()=>number){
  const {p,angle,history}=s
  const forward=history.at(-4)
  const advance=forward&&dist(forward,p)>1?yaw(forward,p):angle
  const ambush=this.opening||random()<.58
  const offset=(random()-.5)*2.5
  if(ambush)for(const d of [9+offset,12+offset,15+offset]){
   const q=ahead(p,advance,d)
   if(!q||dist(q,p)<5||refuge(q)||!passable(q)||clearLine(p,q))continue
   const line=route(p,q)
   if(line.length<2)continue
   this.point=q;this.heading=yaw(q,line.at(-2)!)+Math.PI
   this.target={...p};this.enter('ambush')
   return true
  }
  const trail=acousticPath(p,history,8.5+random()*2.5)
  const q=trail?.point??ahead(p,angle+Math.PI,8)
  if(!q||dist(q,p)<5||refuge(q)||!passable(q))return false
  if(Math.cos(yaw(p,q)-angle)>-.1&&clearLine(p,q))return false
  if(!route(q,p).length)return false
  this.point=q;this.heading=yaw(q,p);this.target={...p}
  this.enter('follow')
  return true
 }
 private plan(to:P,interval=.36){
  if(this.rethink>0)return
  this.rethink=interval
  this.path=route(this.point!,to)
 }
 private away(p:P){
  const q=this.point!,angle=yaw(p,q)
  for(const a of [angle,angle+1.23,angle-1.23]){
   const to=ahead(q,a,9)
   if(to&&dist(to,p)>dist(p,q)+2&&passable(to)){
    const path=route(q,to)
    if(path.length&&Math.cos(yaw(q,path[0])-angle)>-.12)return to
   }
  }
  for(const a of [angle,angle+.91,angle-.91]){
   const to={x:q.x+3*Math.sin(a),z:q.z-3*Math.cos(a)}
   if(passable(to)&&clearLine(q,to))return to
  }
 }
 update(dt:number,s:Senses,random=Math.random):Echo|undefined{
  const {p,angle,pitch,lit,ds,rate,found}=s
  if(refuge(p)){if(this.point)this.reset(12,false);return}
  if(!this.point){
   this.walked+=ds;this.wait-=dt*rate
   if(this.opening&&(found>=2||this.walked>=35)&&rate>=.95)this.wait=Math.min(this.wait,.45)
   if(this.wait>0)return
   if(!this.arrive(s,random)){this.wait=2;return}
   this.opening=false
  }
  const q=this.point!
  const d=dist(q,p)
  if(d>32){this.reset(18+random()*28,false);return}
  this.time+=dt;this.age+=dt;this.rethink-=dt;this.listen-=dt
  const side=Math.cos(yaw(p,q)-angle)
  const direct=clearLine(p,q)
  const visible=direct&&side>-.12
  const inclination=Math.atan2(ground(q.x,q.z)+1.27-ground(p.x,p.z)-(s.eye??1.56),d)
  const beam=lit&&direct&&side*Math.cos(pitch-inclination)>.925&&d<13
  this.exposure=beam?this.exposure+dt:Math.max(0,this.exposure-dt*2)
  const detected=direct&&(lit||ds/dt>1.3||d<3.6)
  if(detected){this.target={...p};this.lost=0}
  else this.lost+=dt
  let close=false
  if(this.mode!=='withdraw'){
   if(d<1.35&&direct){close=true;this.enter('withdraw')}
   else if(this.exposure>1.65||this.time>39&&this.mode!=='chase')this.enter('withdraw')
   else if(this.mode==='ambush'){
    if(direct&&(d<6.2||this.age>5))this.enter('observe')
    else if(this.age>7.5)this.enter('approach')
   }else if(this.mode==='chase'){
    if(this.lost>1.35||this.age>6.5||d>15)this.enter('search')
   }else if(this.mode==='search'){
    if(detected&&this.age>1.1)this.enter(d<7?'approach':'follow')
    else if(this.age>7)this.enter('withdraw')
   }else if(visible&&lit&&!this.seen&&this.mode!=='observe')this.enter('observe')
   else if(this.mode==='observe'){
    this.seen=true
    const waiting=!lit&&visible&&ds<.001&&d>3
    if(this.age>(waiting?12:1.85)||this.age>.65&&!visible)this.enter('approach')
   }else if(this.mode==='follow'&&this.age>2.6)this.enter('imitate')
   else if(this.mode==='imitate'&&(this.age>4.8||d<4.2))this.enter('approach')
   else if(this.mode==='approach'){
    if(direct&&d<7.6&&this.age>.8&&!beam)this.enter('chase')
    else if(this.lost>3&&this.target&&dist(q,this.target)<.9)this.enter('search')
   }
  }
  let pace=0
  switch(this.mode){
   case 'ambush': {
    // Edge towards the jamb, then wait. Keep the back towards the visitor.
    if(!direct&&this.age>1&&d>4.3){this.plan(p);pace=.59}
    break
   }
   case 'observe':break
   case 'follow':case 'imitate':case 'approach':case 'chase':{
    if(this.target)this.plan(this.target,this.mode==='chase'?.14:.32)
    pace=this.mode==='chase'?3.48:this.mode==='approach'?(lit?2.16:2.77):this.mode==='follow'?1.91:clamp(ds/dt,0,3.35)
    if(this.mode==='imitate'&&d<4)pace=0
    if(beam)pace*=this.mode==='chase'?.36:.04
    break
   }
   case 'search':{
    // Walk to the last sighting, then inspect one adjoining stretch.
    if(!this.goal&&this.target&&dist(this.target,q)>.55)this.goal=this.target
    if(!this.goal||dist(q,this.goal)<.55){
     if(!this.goal||this.goal===this.target){
      this.goal=ahead(q,this.heading+(random()>.5?1:-1)*1.35,3.4)??{...q}
      this.rethink=0
     }
    }
    if(this.goal&&dist(q,this.goal)>.45){this.plan(this.goal);pace=1.48}
    break
   }
   case 'withdraw':{
    if(!visible&&this.age>.9&&(d>6||!direct)||this.age>9&&!visible){
     this.reset(23+random()*30,false);return
    }
    if(this.rethink<=0&&(!this.goal||dist(q,this.goal)<.6||this.blocked>.65)){
     this.goal=this.away(p)
     if(!this.goal)this.rethink=.5
    }
    if(this.goal){this.plan(this.goal,.52);pace=this.age<.28?.74:2.93}
    break
   }
  }
  while(this.path.length&&dist(q,this.path[0])<.09)this.path.shift()
  const next=this.path[0]
  const backing=this.mode==='ambush'
  const facing=next&&pace>0?yaw(q,next)+(backing?Math.PI:0):this.mode==='observe'&&this.age>.65?yaw(q,p):this.heading
  const turnRate=this.mode==='observe'?1.92:this.mode==='chase'?8.1:5
  this.heading+=clamp(turn(this.heading,facing),-turnRate*dt,turnRate*dt)
  if(!next)pace=0
  this.speed+=clamp(pace-this.speed,-dt*9,dt*6.7)
  const before={...q},old=this.phase
  if(next&&this.speed>.001){
   const length=Math.min(dist(q,next),this.speed*dt*clamp(Math.cos(turn(this.heading,facing))+.18))
   const a=yaw(q,next)
   walk(q,length*Math.sin(a),-length*Math.cos(a),0)
   if(!passable(q)||dist(p,q)<.79){Object.assign(q,before);this.rethink=0}
  }
  const moved=dist(q,before)
  this.blocked=moved<dt*.06?this.blocked+dt:0
  this.phase+=moved/(.62+.31*clamp((this.speed-1.3)/2.2))
  if(direct){this.toSound=[q];this.listen=0}
  else if(this.listen<=0){
   this.toSound=route(p,q);this.listen=.25
  }
  const acoustic=this.toSound.length?soundPath(p,this.toSound):{bearing:0,range:d,bends:9}
  const peek=backing&&!direct?clamp(Math.sin(yaw(q,p)-this.heading)*2,-1,1)*clamp((8-d)/3):0
  return {...acoustic,point:{...q},heading:this.heading,phase:this.phase,speed:moved/dt,mode:this.mode,peek,
   wet:waterDepth(q)>0,step:Math.floor(old)!==Math.floor(this.phase),close}
 }
}
