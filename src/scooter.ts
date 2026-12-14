import {at,clamp,dist,doors,locate,portalPose,sections,on,wall,yaw,type P} from './level.ts'
import {forcedPosture,walk,waterDepth} from './explore.ts'

export type Parking=P&{angle:number}
export const topSpeed=24/3.6
export const wetSpeed=12/3.6
export const maxFord=.10
export function floodedStart(){
 const s=sections[25][3]
 return {...on(s,s.len*.54),angle:yaw(s.a,s.b)}
}
const offset=(p:P,a:number,side:number,forward:number)=>({
 x:p.x+side*Math.cos(a)+forward*Math.sin(a),
 z:p.z+side*Math.sin(a)-forward*Math.cos(a)
})
export function terrain(p:P){
 if(forcedPosture(p))return 'Pas baix · Baixa del patinet'
 if(waterDepth(p)>maxFord)return 'Aigua massa fonda · Continua a peu'
 return ''
}
// Use the same walls, pillars and throats as a walker. Test the length of the deck too.
function fits(q:Parking){
 if(terrain(q)||locate(q).d>5)return false
 for(const end of [-.47,0,.47]){
  const v=offset(q,q.angle,0,end)
  const t={...v}
  walk(t,0,0,0)
  if(dist(v,t)>.025||wall(v).d<.31||terrain(v))return false
 }
 return true
}
function stand(p:P,a:number,side=1):Parking{
 for(const radius of [.58,.47,.3,0])for(const sign of [side,-side]){
  const t={...offset(p,a,radius*sign,0),angle:a-sign*.16}
  if(fits(t))return t
 }
 return {...p,angle:a}
}
function seed(){
 const places=[16.2,110,263,407,535,630.5,788,920,1075,1228,1383,1482].map((d,i)=>{
  const v=at(d)
  return stand(v,v.angle,i%2===0?1:-1)
 })
 for(let i=2;i<doors.length;i++){
  const origin=portalPose(i),p={x:origin.x,z:origin.z}
  const v=offset(p,origin.angle,0,5.3)
  walk(p,v.x-p.x,v.z-p.z,0)
  const spot=stand(p,origin.angle)
  if(fits(spot)&&dist(spot,origin)>3.8)places.push(spot)
 }
 // Append so that older saves keep the same parking positions and active index.
 const water=floodedStart()
 places.push(stand(offset(water,water.angle,0,4.7),water.angle))
 return places
}
const base=seed()
export class Scooters{
 parked=base.map(q=>({...q}))
 active=-1
 speed=0
 steer=0
 get riding(){return this.active>=0}
 save(){return {parked:this.parked,active:this.active}}
 static load(data?:ReturnType<Scooters['save']>){
  const pool=new Scooters()
  if(data&&Array.isArray(data.parked)){
   pool.parked.forEach((v,i)=>{
    const a=data.parked[i]
    if(a&&[a.x,a.z,a.angle].every(Number.isFinite)&&locate(a).d<6)
     pool.parked[i]={x:a.x,z:a.z,angle:a.angle}
   })
   if(Number.isInteger(data.active)&&pool.parked[data.active])pool.active=data.active
  }
  return pool
 }
 nearest(p:P,a:number){
  if(this.riding)return -1
  let best=2.05,index=-1
  for(const [i,s] of this.parked.entries()){
   const d=dist(s,p)
   if(d>=best||d>.86&&Math.cos(yaw(p,s)-a)<-.18)continue
   const q={x:p.x,z:p.z}
   if(walk(q,s.x-p.x,s.z-p.z,0)&&dist(q,s)<.14){index=i;best=d}
  }
  return index>=0&&terrain(p)?-1:index
 }
 mount(p:P,angle:number,i:number){
  if(i<0||this.nearest(p,angle)!==i)return false
  const s=this.parked[i]
  // Move beside the stem, keeping enough room to steer away from the wall.
  const dx=s.x-p.x,dz=s.z-p.z
  walk(p,dx*.67,dz*.67,0)
  this.active=i;this.stop()
  return true
 }
 stop(){this.speed=this.steer=0}
 park(p:P,angle:number){
  if(!this.riding)return
  const s=locate(p).s
  const a=yaw(s.a,s.b)
  const heading=Math.cos(a-angle)<0?a+Math.PI:a
  let spot=stand(p,heading)
  if(!fits(spot)){
   for(let i=0;i<12;i++){
    const q={...p,angle:heading+i*Math.PI/12}
    if(fits(q)){spot=q;break}
   }
  }
  this.parked[this.active]=spot
  this.active=-1;this.stop()
  // Step off the deck without crossing a wall, even in a bend.
  const side=Math.sign((p.x-spot.x)*Math.cos(heading)+(p.z-spot.z)*Math.sin(heading))||-1
  for(const back of [1.25,.78,.42]){
   const q=offset(p,heading,.32*side,-back),step={...p}
   if(walk(step,q.x-p.x,q.z-p.z,0)&&!terrain(step)&&dist(spot,step)<1.9){
    p.x=step.x;p.z=step.z;break
   }
  }
  return spot
 }
 approach(){
  const s=this.parked[0]
  const p={x:s.x,z:s.z}
  const v=offset(s,s.angle,-.24,-3.3)
  walk(p,v.x-p.x,v.z-p.z,0)
  return {...p,angle:yaw(p,s)}
 }
 drive(p:P,angle:number,gas:number,steering:number,dt:number){
  let warning=''
  if(!this.riding)return {angle,warning}
  this.steer+=(clamp(steering,-1,1)-this.steer)*(1-Math.exp(-11*dt))
  angle+=this.steer*dt*(2.3-.91*this.speed/topSpeed)
  // The front wheel meets the water first. Ease down to half speed under load.
  const depth=Math.max(waterDepth(p),waterDepth(offset(p,angle,0,.41)))
  const limit=topSpeed-(topSpeed-wetSpeed)*clamp(depth/.075)
  const target=gas>.06?limit*clamp(gas):0
  const accel=gas<-.08?10.4:target>this.speed?4.8:4.15
  const old=this.speed
  this.speed+=clamp(target-this.speed,-accel*dt,accel*dt)
  const travel=.5*(old+this.speed)*dt
  const n=Math.max(1,Math.ceil(travel/.06))
  for(let i=0;i<n&&travel>0;i++){
   const front=offset(p,angle,0,.41+travel/n)
   warning=terrain(front)
   if(warning){this.speed=0;break}
   const probe={...p}
   const clearance=walk(probe,front.x-p.x,front.z-p.z,0)
   if(!clearance||dist(probe,front)>.155){
    if(!clearance)warning='Pas estret · Continua a peu'
    this.speed=0;break
   }
   const q=offset(p,angle,0,travel/n)
   const prev={...p}
   if(!walk(p,q.x-p.x,q.z-p.z,0)||terrain(p)||dist(prev,p)<travel/n*.39){
    Object.assign(p,prev);this.speed=0;break
   }
  }
  return {angle,warning}
 }
}
