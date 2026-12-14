import {type P, type Seg, routeLine, sections,locate,on,dist,doors,sites,wall,clamp,tour,yaw} from './level.ts'
// Existing saves used 0/1 for the printed atlas and 2 for no position aids.
export const discovered=(mode:number)=>mode===3||mode===4
export const positioned=(mode:number)=>mode===0||mode===3
export const orientation=(partial:boolean,pos:boolean)=>partial?(pos?3:4):(pos?0:1)
type Slice={segment:Seg,count:number,start:number}
const index=new Map<Seg,Slice>()
let count=0
for(const section of sections)for(const segment of section){
 const size=Math.ceil(segment.len)
 index.set(segment,{segment,count:size,start:count})
 count+=size
}
export const cellCount=count
export type Pin=P&{number:number,walked:number}
export type Run={a:P,b:P,k:number}
export class Discovery {
 bits=new Uint8Array(Math.ceil(count/8))
 exits=new Set<number>()
 pins:Pin[]=[]
 private nextNumber=1
 nearby(p:P){return this.pins.find(q=>dist(p,q)<2)}
 pin(p:P,walked:number){
  const old=this.nearby(p)
  if(old)this.pins.splice(this.pins.indexOf(old),1)
  else this.pins.push({x:p.x,z:p.z,number:this.nextNumber++,walked})
 }
 distance=0
 dirty=true
 private runs:Run[]=[]
 private last?:P
 private has(n:number){return !!(this.bits[n>>3]&(1<<(n%8)))}
 private mark(n:number,d:number){
  if(this.has(n))return
  this.bits[n>>3]|=1<<(n%8)
  this.distance+=d;this.dirty=true
 }
 visit(p:P){
  if(this.last&&dist(p,this.last)<.22)return
  this.last={...p}
  const q=locate(p),s=q.s,span=index.get(s)!
  // Project footprints only onto the occupied passage. No radius mask that
  // would reveal a parallel tunnel on the other side of a wall.
  const length=s.len/span.count
  const i=Math.min(span.count-1,Math.floor(q.t*span.count))
  const radius=Math.min(2,Math.ceil(1.05/length))
  for(let j=Math.max(0,i-radius);j<=Math.min(span.count-1,i+radius);j++)this.mark(span.start+j,length)
  const section=sections[s.i],loc=section.indexOf(s)
  for(const step of [-1,1]){
   const next=section[loc+step]
   if(!next||dist(step===-1?s.a:s.b,p)>2.1)continue
   const slice=index.get(next)!
   this.mark(slice.start+(step===-1?slice.count-1:0),next.len/slice.count)
  }
  doors.forEach((v,i)=>{if(dist(p,v)<2.1)this.exits.add(i)})
 }
 paths(){
  if(!this.dirty)return this.runs
  this.runs=[]
  for(const {segment:s,start,count:n} of index.values()){
   let first=-1
   for(let i=0;i<=n;i++){
    if(i<n&&this.has(start+i)){if(first<0)first=i}
    else if(first>=0){
     const line=routeLine(s,s.len*first/n,s.len*i/n)
     for(let j=1;j<line.length;j++)this.runs.push({a:line[j-1],b:line[j],k:s.k})
     first=-1
    }
   }
  }
  this.dirty=false
  return this.runs
 }
 bounds(p:P){
  let x=p.x,z=p.z,X=x,Z=z
  for(const {a,b} of this.paths()){
   x=Math.min(x,a.x,b.x);X=Math.max(X,a.x,b.x);z=Math.min(z,a.z,b.z);Z=Math.max(Z,a.z,b.z)
  }
  return {x:(x+X)/2,z:(z+Z)/2,w:X-x,h:Z-z}
 }
 serialize(){
  return {v:1,pins:this.pins,nextNumber:this.nextNumber,bits:btoa(String.fromCharCode(...this.bits)),exits:[...this.exits]}
 }
 static load(data:any,history:P[]=[],p?:P){
  const read=new Discovery()
  let ok=false
  try{
   if(data?.v===1&&typeof data.bits==='string'){
    const str=atob(data.bits)
    if(str.length===read.bits.length){
     read.bits=Uint8Array.from(str,c=>c.charCodeAt(0))
     for(const {segment:s,start,count:n} of index.values())for(let j=0;j<n;j++)if(read.has(start+j))read.distance+=s.len/n
     for(const j of data.exits??[])if(doors[j])read.exits.add(j)
     if(Array.isArray(data.pins))for(const pin of data.pins){
      if(pin&&Number.isInteger(pin.number)&&[pin.x,pin.z,pin.walked].every(Number.isFinite)){
       read.pins.push(pin);read.nextNumber=Math.max(read.nextNumber,pin.number+1)
      }
     }
     if(Number.isSafeInteger(data.nextNumber))read.nextNumber=Math.max(data.nextNumber,read.nextNumber)
     ok=true
    }
   }
  }catch{}
  if(!ok)for(const q of history)read.visit(q)
  if(p)read.visit(p)
  return read
 }
}
const remote=sections.slice(3).flat().filter(s=>s.k===2&&s.len>15).flatMap(s=>{
 const t=on(s,s.len*.5)
 if(locate(t,tour).d<18||wall(t).d<.48||[...doors,...sites].some(q=>dist(q,t)<18))return []
 return [{...t,angle:yaw(s.a,s.b)}]
})
export function lostPose(rand=Math.random){
 const p=remote[Math.floor(clamp(rand(),0,.999999)*remote.length)]
 return {...p,angle:p.angle+(rand()>.5?Math.PI:0)}
}
