// Practice uses the same controls as play. Only time spent walking counts.
export class Practice{
 left=60
 walked=0
 turned=false
 dark=false
 lit=false
 released=false
 opened=false
 aimed=false
 tick(seconds:number,metres:number,turn:number,free:boolean,touch:boolean){
  this.left=Math.max(0,this.left-seconds)
  this.walked+=metres
  if(Math.abs(turn)>.115)this.turned=true
  if(free)this.released=true
  if(this.opened&&!free&&(touch||this.released))this.aimed=true
 }
 light(on:boolean){
  if(!on)this.dark=true
  this.lit=this.dark&&on
 }
 next(touch:boolean,free:boolean){
  const steps:[boolean,string][]=[
   [this.walked>=1,touch?'Empeny el comandament de l’esquerra per caminar.':'Mantén premuda W per avançar un metre.'],
   [this.turned,touch?'Llisca el dit pel túnel per mirar al voltant.':free?'Clica al túnel i mou el ratolí.':'Mou el ratolí per mirar al voltant.'],
   [this.dark,touch?'Toca la llanterna de dalt per apagar-la.':'Prem F per apagar la llanterna.'],
   [this.lit,touch?'Torna a tocar la llanterna per encendre-la.':'Torna a prémer F per encendre la llum.']
  ]
  if(!touch)steps.push([this.released,'Prem Tab o fes clic per alliberar el cursor.'])
  steps.push([this.opened,touch?'Toca la motxilla per obrir l’equip.':free?'Clica la motxilla per obrir l’equip.':'Allibera el cursor amb Tab i clica la motxilla.'],
   [this.aimed,'Fes clic al túnel per tornar a mirar amb el ratolí.'])
  const pending=steps.find(s=>!s[0])
  return {total:steps.length,count:steps.filter(s=>s[0]).length,hint:pending?.[1]??''}
 }
}
