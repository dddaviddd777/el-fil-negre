// A temporary walk in the real gallery. Time stops while a menu is open.
export class Practice{
 left=60
 walked=0
 turned=false
 dark=false
 lit=false
 concealed=false
 restored=false
 opened=false
 tick(seconds:number,metres:number,turn:number){
  this.left=Math.max(0,this.left-seconds)
  this.walked+=metres
  if(Math.abs(turn)>.115)this.turned=true
 }
 light(on:boolean){
  if(!on)this.dark=true
  this.lit=this.dark&&on
 }
 visibility(hidden:boolean){
  if(hidden)this.concealed=true
  if(!hidden&&this.concealed)this.restored=true
 }
 next(touch:boolean){
  const steps:[boolean,string][]=[
   [this.walked>=1,touch?'Empeny el comandament de l’esquerra per caminar.':'Mantén premuda W per avançar un metre.'],
   [this.turned,touch?'Llisca el dit pel túnel per mirar al voltant.':'Mou el ratolí per mirar al voltant.'],
   [this.dark,touch?'Toca la llanterna de dalt per apagar-la.':'Prem F per apagar la llanterna.'],
   [this.lit,touch?'Torna a tocar la llanterna per encendre-la.':'Torna a prémer F per encendre la llum.']
  ]
  if(!touch)steps.push([this.restored,'Prem C per amagar els controls i torna a prémer C per recuperar-los.'])
  steps.push([this.opened,touch?'Toca la motxilla per obrir l’equip.':'Prem T per obrir l’equip i torna al túnel.'])
  const pending=steps.find(s=>!s[0])
  return {total:steps.length,count:steps.filter(s=>s[0]).length,hint:pending?.[1]??''}
 }
}
