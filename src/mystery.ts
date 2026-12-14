// Fictional inscriptions, confined to a separate save slot.
export const glyphs=['○','△','◇']
export const names=['Cercle','Triangle','Rombe']
const sequences=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
export type Memory={code:number,read:number,well:boolean,armed:boolean,loops:number,solved:boolean}
export class Mystery {
 data:Memory
 constructor(seed=Math.random()){
  this.data={code:Math.min(5,Math.floor(seed*6)),read:0,well:false,armed:false,loops:0,solved:false}
 }
 static load(value:Memory){
  const game=new Mystery()
  if(value&&sequences[value.code]&&Number.isInteger(value.read)&&value.read>=0&&value.read<8){
   game.data={...value}
  }
  return game
 }
 get order(){return sequences[this.data.code]}
 get count(){return [5,6,7].filter(i=>this.has(i)).length}
 has(i:number){return i>=5&&i<=7&&!!(this.data.read&1<<(i-5))}
 mark(i:number){return this.order[i-5]}
 record(i:number){
  if(i>=5&&i<=7)this.data.read|=1<<(i-5)
 }
 get split(){return this.data.well&&!this.data.solved}
 get ready(){return this.split&&this.count===3}
 get goal(){
  if(this.data.solved)return 'Torna a la llinda de l’ossari i examina la primera marca.'
  if(this.count<3)return 'Examina les marques de la llinda, les hagues i el mur restaurat. En tens '+this.count+' de 3.'
  if(!this.data.well)return 'Segueix el fil fins a la font de la Samaritaine.'
  if(!this.data.armed)return 'Torna fins a la font de la Samaritaine.'
  if(!this.data.loops)return 'Al sostre hi ha dues ratlles. Intenta tornar cap al mur restaurat.'
  return 'Examina el brocal del pou i repeteix les marques en l’ordre del camí d’anada.'
 }
 // The return threshold is on the museum route, not in adjacent tunnels.
 cross(along:number,offset:number){
  if(offset>2.25||this.data.solved)return
  if(!this.data.armed&&along>748.1&&along<755){
   this.data.armed=this.count===3
   if(this.data.well)return
   this.data.well=true
   return 'well'
  }
  if(this.ready&&this.data.armed&&along>732&&along<738.5){
   this.data.loops++
   return 'loop'
  }
 }
 enter(keys:number[]){
  if(!this.ready||!this.data.loops||keys.length!==3||!this.order.every((v,i)=>v===keys[i]))return false
  this.data.solved=true
  return true
 }
}
