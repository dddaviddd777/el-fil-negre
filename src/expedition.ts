import {at,clamp,dist,type P} from './level.ts'
import {grid} from './depth.ts'
export const caches=[
 {p:at(329),below:false,name:'Obrir la caixa de provisions'},
 {p:grid(0,9),below:true,name:'Recollir les piles'},
 {p:grid(6,20),below:true,name:'Recollir la cantimplora'},
 {p:grid(-7,15),below:true,name:'Recuperar el quadern vermell'}
]
export const clock=(n:number)=>[Math.floor(n/60),Math.floor(n%60)].map(v=>String(v).padStart(2,'0')).join(' ∶ ')
export class Expedition{
 iron=false
 left=720
 charge=[100,100]
 fatigue=0
 winded=false
 cells=0
 water=1
 taken:number[]=[]
 constructor(iron=false){this.iron=iron}
 static load(data:Expedition){
  const e=new Expedition(!!data.iron)
  e.left=clamp(data.left,0,720);e.fatigue=clamp(data.fatigue);e.winded=!!data.winded
  e.cells=clamp(data.cells,0,3);e.water=clamp(data.water,0,3)
  e.taken=data.taken.filter(i=>!!caches[i]);e.charge=[0,1].map(i=>clamp(data.charge[i],0,100))
  return e
 }
 get found(){return this.taken.includes(3)}
 get goal(){return this.found?'Puja per qualsevol dels dos pous amb el quadern.':'Recupera el quadern vermell a la cambra est del nivell inferior.'}
 get weight(){return (2.1+.18*this.cells+.52*this.water+(this.found?.39:0)).toFixed(1).replace('.',',')}
 next(p:P,below:boolean){return caches.findIndex((q,i)=>below===q.below&&!this.taken.includes(i)&&dist(p,q.p)<1.86)}
 collect(i:number){
  if(this.taken.includes(i)||!caches[i])return ''
  this.taken.push(i)
  if(i===3)return 'Tens el quadern vermell. Torna a un dels pous.'
  if(i===0||i===1)this.cells++
  if(i===0||i===2)this.water++
  return ['Una pila i una ració d’aigua','Una pila de recanvi','Una ració d’aigua'][i]
 }
 drink(){if(!this.water||this.fatigue<=0)return false;this.water--;this.fatigue=0;this.winded=false;return true}
 refill(n:number){if(!this.cells||!(this.charge[n]<100))return false;this.cells--;this.charge[n]=100;return true}
 tick(dt:number,speed:number,lit:boolean,n:number,focus:boolean){
  this.left=Math.max(0,this.left-dt)
  if(lit)this.charge[n]=Math.max(0,this.charge[n]-dt*(n===1?.79:.46)*(focus?1.55:1))
  this.fatigue=clamp(this.fatigue+dt*(speed>2.32?.074:speed>.04?-.037:-.096))
  if(this.fatigue>=1)this.winded=true
  if(this.fatigue<.32)this.winded=false
  return lit&&this.charge[n]>0
 }
}
