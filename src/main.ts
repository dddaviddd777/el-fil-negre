import {Depth,gates,heading,cells,tile,moveBelow,museum,exhibitView,relics,endings,damp} from './depth.ts'
import {Pursuit,acousticPath} from './pursuit.ts'
import {Presence,Mimic} from './presence.ts'
import {ahead,refuge,route,soundPath} from './stalking.ts'
import {Shadow} from './shadow.ts'
import {equipment,Signs,sketch,photograph} from './field.ts'
import {Body,forcedPosture,walk,roomAt,rooms,throats,waterDepth} from './explore.ts'
import {lights} from './air.ts'
import {Discovery,discovered,positioned,orientation,lostPose} from './discovery.ts'
import {offline} from './offline.ts'
import {evidence,lower,upper,station,study,well,guided,checkpoint} from './pilot.ts'
import {texturesReady,onTextureProgress} from './materials.ts'
import {World} from './world.ts'
import {Atlas} from './atlas.ts'
import {Sound} from './sound.ts'
import {at,sites,places,points,portals,portalPose,doors,dist,locate,closeBy,clamp,info,move,zone,types,P,yaw,tour,sections,total,on} from './level.ts'
import {nearbyLabel} from './streets.ts'
import {Scooters,floodedStart} from './scooter.ts'
let surfaced=false
const $=(s:string)=>document.getElementById(s)!
const input=(s:string)=>$(s) as HTMLInputElement
const button=(s:string,fn:()=>void)=>$(s).onclick=fn
const view=$('view') as HTMLCanvasElement
const atlas=new Atlas(),audio=new Sound()
const keys=new Set<string>(),body=new Body()
let depth=new Depth(),exhibits:number[]=[],found=0,ending=-1
let watch=false,transition=0
let lampModel=0,field=equipment()
let signs:Signs
const drawInk=sketch(()=>field)
let world:World
let immersive=false
function immersion(v:boolean){
 immersive=v
 $('walk').classList.toggle('quiet',v)
}
function toggleHUD(){immersion(!immersive)}
let touch=matchMedia('(pointer:coarse)').matches
let state='home',returnTo='home',exists=false,frontPage=true
let p:P=at(10.96),angle=at(12).angle,pitch=-.04,light=true,step=0,passed=0,elapsed=0
let stairs:{n:number,t:number,down:boolean,look:number}|null=null
let along=0,auto=false,mode=3,seen=new Set<number>(),track:P[]=[],lastNote=-1
const pursuit=new Pursuit()
const mimic=new Mimic()
let echoing=false,nextBreath=0,echoOrigin:P|undefined,originUntil=0,originPath:P[]=[],nextPath=0
let fear:Presence|null=null,figure:Shadow,silentUntil=0,reverseUntil=0
let survey=new Discovery(),atlasParent='home'
function crosscut(){return store===normalKey||store===lostKey}
function syncOrientation(){
 syncRide()
 atlas.depth=depth;atlas.exhibits=exhibits;atlas.version++;atlas.access=crosscut()
 signs.below=depth.below
 world.showLayer(depth.below,crosscut(),fear&&ending===-1?found:-1)
 atlas.seen=seen;atlas.chambers=field.rooms;atlas.survey=survey;atlas.partial=discovered(mode);atlas.pos=positioned(mode)
 $('walk').classList.toggle('blind',mode===2)
 $('walk').classList.toggle('touch',touch)
 world.model=lampModel
 $('walk').classList.toggle('manual',mode===5)
 signs.show(field,mode===2,!!fear&&elapsed<reverseUntil)
 $('compass').hidden=mode===2||!field.compass
 world.thread(!depth.below&&mode!==2&&mode!==5)
 if(fear||mode===2)$('guide').hidden=true
 nextMini=0
 if(fear||mode===5)auto=false
 if(mode===2){auto=false;$('tip').textContent=''}
 if(!transition)$('veil').style.opacity='0'
}
let nextMini=0,tipTimer=0,lastSave=0,lastStep=0
let stickX=0,stickY=0,lookId=-1,stickId=-1,ox=0,oy=0
const pad=(n:number)=>String(n).padStart(2,'0')
const distance=(n:number)=>n<1000?Math.round(n)+' m':(n/1000).toFixed(2).replace('.',',')+' km'
$('total').textContent=distance(total)
const normalKey='elfilnegre-v1',pilotKey='elfilnegre-ossari',lostKey='elfilnegre-lost',fearKey='elfilnegre-presencia'
let store=normalKey,pilot=false,direction=1
let fleet=new Scooters()
const available=()=>!depth.below&&!stairs&&[normalKey,lostKey,pilotKey].includes(store)
function syncRide(){
 world.vehicles.use(available()?fleet:undefined)
 $('walk').classList.toggle('riding',fleet.riding)
 world.torch.shadow.needsUpdate=true
}
function save(){
 if(!exists)return
 try{localStorage.setItem(store,JSON.stringify({scooters:fleet.save(),surfaced,monitor:input('monitor').checked,depth:depth.save(),exhibits,found,ending,fear:fear?.data,frequency:input('fear').value,field,lampModel,stance:body.stance,survey:survey.serialize(),direction,reverb:input('reverb').value,p,angle,pitch,passed,elapsed,light,mode,seen:[...seen],stairs,track:track.slice(-6000),settings:['vol','power','sensitivity'].map(k=>input(k).value),bob:input('bob').checked,mini:input('showmini').checked,footVolume:input('steps').value}));$('saveWarning').hidden=true}catch{$('saveWarning').hidden=false}
}
function restore(){
 try{
 const s=JSON.parse(localStorage.getItem(store)||'null')
 if(s&&[s.p.x,s.p.z,s.angle,s.pitch,s.elapsed,s.passed].every(Number.isFinite)&&(s.depth?.below?cells.has(tile(s.p)):locate(s.p).d<6)){
  input('monitor').checked=!!s.monitor;surfaced=!!s.surfaced;depth=Depth.load(s.depth);exhibits=s.exhibits??[]
  watch=false;transition=0;found=s.found??0;ending=s.ending??-1
  ;({p,angle,pitch,passed,elapsed,light,mode,track,stairs}=s)
  fleet=Scooters.load(s.scooters)
  if(!available()||surfaced)fleet.active=-1
  fear=store===fearKey?new Presence(s.fear):null
  // Start each return to the catacombs without guidance, including old saves.
  if(fear)mode=2
  input('fear').value=s.frequency??'1'
  field={...equipment(),...s.field}
  lampModel=clamp(s.lampModel??0,0,2);body.reset(p,s.stance??0)
  track=track??[]
  if(!s.survey&&mode===0)mode=3
  survey=Discovery.load(s.survey,track,depth.below?undefined:p)
  seen=new Set(s.seen);exists=true
  direction=s.direction===-1?-1:1;input('reverb').value=s.reverb??'65'
  ;['vol','power','sensitivity'].forEach((k,i)=>input(k).value=s.settings[i])
  input('steps').value=s.footVolume??'35';input('bob').checked=s.bob;input('showmini').checked=s.mini??true
  auto=false;step=lookUntil=tipTimer=0;lastNote=-1
  $('tip').textContent=''
  return true
 }
 }catch{}
 return false
}
function note(msg:string,seconds=3.1){$('tip').textContent=msg;tipTimer=elapsed+seconds}
let locked=false,edgeX=0,edgeY=0,edgeStart=0,lookUntil=0
try{
 const key=sessionStorage.getItem('elfilnegre-return')
 if(key&&[pilotKey,fearKey,lostKey].includes(key))store=key
 sessionStorage.removeItem('elfilnegre-return')
}catch{}
if(!restore()&&store!==normalKey){store=normalKey;restore()}
pilot=store===pilotKey
let mouse:{x:number,y:number}|null=null
function resetMouse(){
 mouse=null
 edgeX=edgeY=0
}
// When pointer lock is denied the canvas still accepts relative mouse look.
function captureMouse(){
 if(touch||state!=='walk'||document.pointerLockElement||!view.requestPointerLock)return
 // An embedded browser may reject the lock. Free mouse look is already
 // active on the canvas, including while permission is pending.
 try{view.requestPointerLock()?.catch(()=>{})}catch{}
}
document.addEventListener('pointerlockchange',()=>{
 const wasLocked=locked
 locked=document.pointerLockElement===view
 resetMouse()
 if(locked&&(state!=='walk'||touch)){
  locked=false;document.exitPointerLock()
 }else if(!locked&&wasLocked&&state==='walk'&&!touch)show('home')
})
function clear(){
 resetMouse()
 keys.clear();stickX=stickY=0;stickId=lookId=-1
 ;($('stick').firstElementChild as HTMLElement).style.transform=''
}
function show(next:string){
 state=next
 world.quality.reset()
 view.classList.toggle('playing',next==='walk')
 for(const k of ['home','walk','popup','atlas'])$(k).hidden=k!==next
 clear()
 if(state!=='walk'){
  locked=false
  if(document.pointerLockElement===view)document.exitPointerLock()
  fleet.stop();audio.ride(0)
  audio.volume(0);audio.stopPresence();mimic.clear();save()
 }
 if(state==='home'){
  const sub=store!==normalKey,cover=frontPage&&!sub
  $('resume').hidden=!exists
  $('resume').innerHTML=(surfaced?'Tornar a baixar':cover?'Continuar l’exploració':'Continuar')+' <span>→</span>'
  $('leave').hidden=!sub
  $('choose').hidden=sub
  $('start').innerHTML=exists?'Tornar a començar <span>↗</span>':'Explorar les galeries <span>→</span>'
  $('start').className=exists?'link':'primary'
  $('fullPlan').hidden=mode===2||mode===5
  $('fullPlan').innerHTML=(exists?'Plànol':'Plànol complet')+' <span>↗</span>'
  for(const [id,key,title,restart] of [
   ['lost',lostKey,'Perdre’m a les fosques','Un altre punt a l’atzar'],
   ['dread',fearKey,'La presència','Reiniciar la presència'],
   ['pilot',pilotKey,'Visita de l’ossari','Reiniciar la visita de l’ossari']
  ]){
   $(id).hidden=sub&&store!==key
   $(id).querySelector('b')!.textContent=sub?restart:title
  }
  $('fearRow').hidden=!fear
  $('plan').hidden=$('bookOpen').hidden=cover||!exists||mode===2
  $('plan').querySelector('span')!.textContent=mode===5?'Croquis':'Plànol'
  $('paused').hidden=cover;$('cover').hidden=!cover
  $('paused').querySelector('h2')!.textContent=surfaced?'A la superfície':'En pausa'
  $('stat').textContent=mode===2?'Sense ajudes'
   :pilot?'Ossari · '+[5,6,7,8].filter(i=>seen.has(i)).length+' de 4 fites'
   :fear?'La presència · '+distance(passed)+' caminats'
   :distance(passed)+' recorreguts · '+atlas.knownDistance+' cartografiats'
 }
}
function play(){
 frontPage=false
 // The first animation callback can follow a lengthy pause or a hidden page.
 last=performance.now()
 $('meter').hidden=!input('monitor').checked||mode===2
 $('meter').textContent='… FPS'
 if(surfaced){
  const pos=at(pilot?lower:11.1)
  if(pilot){direction=1;pos.angle=yaw(pos,at(lower+3.4))}
  start(pos,mode,false,true);return
 }
 exists=true;syncOrientation()
 $('mini').hidden=$('interact').hidden=true
 $('area').textContent=$('subtitle').textContent=''
 show('walk')
 captureMouse()
 lightButton()
 audio.init();audio.volume(Number(input('vol').value)/100)
 lastSave=elapsed-4;lastStep=passed
}
function start(v:{x:number,z:number,angle:number},orient=mode,stair=false,keep=store===normalKey&&exists){
 surfaced=false;immersion(false)
 if(keep)fleet.park(p,angle)
 if(!keep){
  fleet=new Scooters()
  depth=new Depth();exhibits=[];seen=new Set();field=equipment();survey=new Discovery()
 }else depth.below=false
 found=0;ending=-1;watch=false;transition=0
 world.hands.reset();world.moisture.reset()
 p={x:v.x,z:v.z};angle=v.angle;pitch=-.056;light=true
 elapsed=step=passed=lookUntil=0;track=[{...p}];mode=orient;lastNote=-1;auto=false
 body.reset(p);survey.visit(p);tipTimer=0
 stairs=stair?{n:0,t:0,down:true,look:0}:null
 play();save()
 note(stair?'Avança per baixar l’escala':'',3)
}
function popup(kind:string,title:string,panel:string,desc='',close='Tornar',done?:()=>void){
 returnTo=state==='walk'?'walk':'home'
 show('popup');$('kind').textContent=kind;$('title').textContent=title
 for(const k of ['confirmReset','options','origins','description','book','kit','pad','choice'])$(k).hidden=panel!==k
 $('description').textContent=desc
 $('accept').textContent=close;button('accept',done??back)
 ;(document.querySelector('.panel') as HTMLElement).scrollTop=0
}
function back(){
 if(state==='popup'&&!$('options').hidden){mode=+input('orient').value;if(lampModel!==+input('lamp').value)equip(+input('lamp').value);syncOrientation();save();preview()}
 if(returnTo==='atlas'){returnTo=atlasParent;show('atlas');atlas.paint();return}
 if(returnTo==='walk')play();else show('home')
}
function map(){
 if(mode===2)return
 if(mode===5){if(exists)journal();return}
 if(state==='atlas'){back();return}
 returnTo=state
 atlas.p=exists?p:doors[0];atlas.angle=angle;atlas.track=depth.below?depth.trail:track
 atlas.pos=positioned(mode)&&exists;atlas.partial=exists&&discovered(mode)
 for(const id of ['mapBook','switchMap','locate'])$(id).hidden=!exists
 show('atlas');if(atlas.pos)atlas.focus();else atlas.fit()
}
function notebook(){
 if(!exists||mode===2)return
 if(mode===5){if(state!=='popup')journal();else if(!$('pad').hidden)back();return}
 if(state==='popup'){if(!$('book').hidden)back();return}
 const fromMap=state==='atlas'
 if(fromMap)atlasParent=returnTo
 popup('Quadern de camp','Les meves fites','book')
 if(fromMap)returnTo='atlas'
 const list=$('book')
 list.replaceChildren()
 const entry=(title:string,body:string)=>{
  const card=document.createElement('article'),h=document.createElement('h4'),p=document.createElement('p')
  h.textContent=title;p.textContent=body;card.append(h,p);list.append(card)
 }
 const editor=document.createElement('button')
 editor.textContent='Notes, croquis i fotografies  ↗';editor.onclick=journal;list.append(editor)
 if(fear){
  for(const v of relics.slice(0,found))entry(v.title,v.text)
  if(ending>=0)entry(endings[ending].title,endings[ending].text)
 }
 if(depth.known.size)entry('Galeria XVII · Ficció','Nivell inferior amb dos pous. Has descobert '+depth.known.size+' trams.')
 for(const i of exhibits)entry(museum[i].title+' · Documentat',museum[i].text+' Posició aproximada dins del joc.')
 if(field.notes)entry('Anotacions',field.notes)
 for(const i of field.rooms)if(rooms[i])entry(rooms[i].title+' · Ficció',rooms[i].desc)
 entry(atlas.knownDistance+' cartografiats',seen.size+' de les 11 fites del museu · '+survey.exits.size+' de les '+doors.length+' sortides')
 for(const pin of survey.pins)entry('⚑ '+pin.number+'   '+zone(pin),types[locate(pin).s.k]+' · Després de caminar '+distance(pin.walked))
 if(!seen.size&&!survey.exits.size&&!survey.pins.length&&!field.rooms.length)entry('Primera pàgina','Les fites i les sortides que descobreixis quedaran anotades aquí.')
 for(const i of seen){
  entry(pad(i+1)+'   '+places[i],info[i])
  const lines=evidence(i)
  if(lines.length){
   const details=document.createElement('div')
   details.className='sources'
   for(const [label,body] of lines){
    const tag=document.createElement('small');tag.textContent=label
    details.append(tag,document.createTextNode(body))
   }
   list.lastElementChild!.append(details)
  }
 }
 for(const i of survey.exits)entry(String.fromCharCode(i+65)+'   '+portals[i],i<2?'Documentat · Escala del museu. Posició estimada.':'Ficció · Accés virtual del joc')
}
function chart(partial:boolean,pos=atlas.pos){
 if(!exists||mode===2)return
 mode=orientation(partial,pos);syncOrientation();save()
 if(pos&&partial)atlas.focus();else atlas.fit()
}
function toggle(){
 if(fleet.riding)return
 if(depth.below||mode===2||mode===5||fear&&!stairs)return
 if(stairs){
  stairs.t=stairs.down?1:0;finishStairs()
  return
 }
 body.stance=0
 if(auto){auto=false;note('Moviment lliure',1.5);return}
 const q=locate(p,tour)
 if(q.d>1.45){note('Per seguir el fil, torna al traçat del museu.');return}
 if(pilot){
  if(q.along<lower-1.6||q.along>upper+1.6){note('Torna al tram de l’ossari per seguir el fil.');return}
  if(checkpoint(q.along)===upper)direction=-1
  if(checkpoint(q.along)===lower)direction=1
  along=clamp(q.along,lower,upper);auto=true;lookUntil=0
  note(direction===1?'Segueixes el fil cap al pou.':'Tornes cap a la pedrera.',1.8);return
 }
 if(q.along>=1499){interact();return}
 along=q.along;auto=true;note('Segueixes el fil. Mou-te per deixar-lo.',2.6)
}
function finishStairs(){
 if(!stairs)return
 const n=stairs.n,down=stairs.down;stairs=null;pitch=-.045
 if(down){const a=at(1.45);p={x:a.x,z:a.z};angle=a.angle;syncRide();note('Denfert-Rochereau',2);return}
 const title=portals[n]
 auto=false
 if(store===normalKey||pilot){
  surfaced=true
  save()
  const status=$('saveWarning').hidden?'El quadern, les fotos i el plànol s’han desat. Pots tornar a baixar quan vulguis.':'El navegador no ha pogut desar la partida. Mantén el joc obert per conservar el quadern.'
  popup('Has tornat a la superfície',title,'description','Has recorregut '+distance(passed)+' en '+Math.floor(elapsed/60)+' min '+pad(Math.floor(elapsed%60))+' s.\n\n'+status,'Menú principal',()=>show('home'))
  returnTo='home';return
 }
 exists=false
 try{localStorage.removeItem(store)}catch{}
 const done=store===lostKey||store===fearKey
 const report='Has recorregut '+distance(passed)+' i has trobat una sortida en '+Math.floor(elapsed/60)+' min '+pad(Math.floor(elapsed%60))+' s.'
 leaveSlot()
 if(done)popup('Has tornat a la superfície',title,'description',report,'Menú principal')
}
button('watch',()=>use(()=>watch=!watch))
function decide(i:number){
 ending=i;found=3
 resetPresence()
 if(i===1){fear!.data.wait=4;pursuit.reset(3,false)}
 syncOrientation()
 popup('Fi del relat  /  Torn 17',endings[i].title,'description',endings[i].text+'\n\nPots continuar fins a la sortida. El desenllaç queda anotat al quadern.','Continuar')
 returnTo='walk'
}
button('snap',()=>decide(0));button('record',()=>decide(1))
function special(action=false){
 if(stairs)return ''
 if(crosscut()){
  const {d,index}=closeBy(p,gates)
  if(d<1.83){
   const label=(depth.below?'Pujar':'Baixar')+' pel pou '+(index?'II':'I')
   if(action){
    auto=false;depth.below=!depth.below;step=0;watch=false
    const q=gates[index];p={x:q.x,z:q.z};angle=depth.below?heading+index*Math.PI:q.angle
    if(depth.below)depth.visit(p);else {survey.visit(p);track.push({...p})}
    pitch=-.115;body.reset(p);audio.click();world.hands.change()
    transition=.58;syncOrientation();save()
    note(depth.below?'Galeria XVII · Nivell inferior · Ficció':'Nivell del museu',2)
   }
   return label
  }
 }
 if(depth.below)return ''
 if(fear&&found<3&&dist(relics[found].p,p)<2.05){
  const r=relics[found]
  if(action){
   if(found===2){
    popup('Torn 17  /  3 de 3',r.title,'choice','','Deixar la gravadora')
    $('decision').textContent=r.text
   }else{
    found++;syncOrientation();world.hands.reach()
    popup('Torn 17  /  '+found+' de 3',r.title,'description',r.text,'Continuar')
   }
  }
  return 'Examinar · '+r.title
 }
 const i=museum.findIndex(v=>dist(v.p,p)<2.65)
 if(i>=0&&mode!==2){
  if(action){
   if(!exhibits.includes(i))exhibits.push(i)
   popup('Patrimoni documentat  /  Recreació',museum[i].title,'description',museum[i].text+'\n\nLa posició i les proporcions són aproximades.','Continuar')
  }
  return museum[i].title
 }
 return ''
}
function nearbyRide(){
 if(!available()||fleet.riding)return -1
 const i=fleet.nearest(p,angle)
 if(i<0)return -1
 // Face the scooter to board when it is parked beside another point of interest.
 if((closeBy(p,sites).d<3.6||closeBy(p,doors).d<2.1||roomAt(p)||special())&&Math.cos(yaw(p,fleet.parked[i])-angle)<.58)return -1
 return i
}
function changeRide(i:number){
 if(fleet.riding){
  const spot=fleet.park(p,angle)
  if(spot&&dist(p,spot)>.3)angle=yaw(p,spot)
  note('Patinet aparcat',1.8)
 }else{
  if(!fleet.mount(p,angle,i))return
  const road=locate(p).s,a=yaw(road.a,road.b)
  angle=Math.cos(a-angle)<0?a+Math.PI:a
  if(touch)note('Amunt per accelerar · Avall per frenar',3.3)
  else note('Patinet elèctric',1.4)
 }
 auto=false;watch=false;step=0;pitch=fleet.riding?-.11:-.33;lastStep=passed
 body.reset(p);world.hands.reset()
 syncRide();audio.ride(0);audio.click();save()
}
function interact(){
 const scooter=nearbyRide()
 if(fleet.riding||scooter>=0){changeRide(scooter);return}
 if(stairs){toggle();return}
 if(special(true)||depth.below)return
 const d=closeBy(p,doors),s=closeBy(p,sites)
 const room=roomAt(p)
 if(room&&mode!==2&&!stairs){
  popup('Sales ocultes  /  Ficció',room.title,'description',room.desc,'Continuar');return
 }
 if(d.d<2.1){
  survey.exits.add(d.index)
  if(fear)resetPresence()
  auto=false;stairs={n:d.index,t:1,down:false,look:0};pitch=-.04
  p={...doors[d.index]};syncRide();note('Avança per pujar a la superfície.',3)
 }else if(mode!==2&&s.d<3.6){
  seen.add(s.index);popup('Quadern  /  '+pad(s.index+1)+' de 11',places[s.index],'description',[info[s.index],...evidence(s.index).map(row=>row.join('  ·  '))].join('\n\n'),'Continuar')
 }
}
function leaveSlot(){
 frontPage=true
 surfaced=false;immersion(false)
 resetPresence();fear=null;depth=new Depth();exhibits=[];found=0;ending=-1;watch=false
 world.moisture.reset();world.hands.reset()
 pilot=false;store=normalKey;auto=false;exists=false
 if(!restore()){fleet=new Scooters();field=equipment();body.reset(at(11));lampModel=0;mode=3;survey=new Discovery();p=at(11);track=[];seen.clear();passed=elapsed=0;light=true;stairs=null}
 syncOrientation();show('home');preview()
}
button('leave',leaveSlot)
function resetPresence(){
 pursuit.reset();mimic.clear();echoing=false;echoOrigin=undefined
 nextBreath=silentUntil=reverseUntil=originUntil=nextPath=0;originPath=[]
 figure.clear();world.torch.shadow.needsUpdate=true;audio.stopPresence()
}
restartable('dread',fearKey,()=>{
 const resume=store!==fearKey
 store=fearKey;resetPresence();figure.prepare()
 if(resume&&restore()){if(ending===1)pursuit.reset(3,false);play();return}
 fear=new Presence()
 start(at(662),2)
 const examine=touch?'Acosta’t als objectes i toca «Acció» per examinar-los.':'Acosta’t als objectes i prem R o Espai per examinar-los.'
 popup('Terror  /  Ficció','La presència','description',
  'Torn de nit, número 17.\nAl registre d’entrada només hi ha la teva signatura.\n\nBusca una clau, un rodet i una gravadora entre l’entrada de l’ossari i la font. Després, troba una sortida.\n\n'+examine+' Si pots, posa’t auriculars.','Baixar a les fosques')
})
function presence(game:Presence,dt:number,ds:number){
 const rate=+input('fear').value*(ending===1?1.5:1)
 const steps=+input('steps').value/100
 if(reverseUntil&&elapsed>=reverseUntil){reverseUntil=0;signs.show(field,mode===2)}
 const echo=pursuit.update(dt,{p,angle,pitch,lit:light,ds,rate,found,history:track,eye:body.height})
 if(figure.pose(echo,dt,p))world.torch.shadow.needsUpdate=true
 const safe=refuge(p)
 const ev=game.update(dt,ds,angle,light,track,p,rate)
 if(ev==='turn'&&mode!==2&&field.marks.some(m=>m.kind<2)){
  reverseUntil=elapsed+34;signs.show(field,false,true)
 }
 if(ev==='silence'&&echo?.mode!=='chase')silentUntil=elapsed+3.1+Math.random()*1.7
 if(safe||echo?.mode==='chase'||echo?.close)silentUntil=0
 const quiet=elapsed<silentUntil
 audio.hush(quiet)
 if(quiet&&silentUntil-elapsed<2&&nextBreath<elapsed){audio.exhale(.63);nextBreath=elapsed+4}
 const opening=!echo&&elapsed*rate>5.5&&elapsed*rate<20&&passed>5
 echoing=!quiet&&!safe&&(opening||echo?.mode==='imitate')
 if(!echoing)mimic.clear()
 if(safe||quiet){audio.stopTrail();echoOrigin=undefined;return}
 // The opening echo retraces the walk before the first physical sighting.
 // Never mix a second position with a visible body.
 const trail=opening?acousticPath(p,track,Math.min(passed-.4,5.6)):undefined
 if(echo||trail)echoOrigin=undefined
 else if(ev){
  echoOrigin=ahead(p,angle+Math.PI,4)
  originUntil=elapsed+3;nextPath=0
 }
 let origin=echo??trail
 if(!origin&&echoOrigin&&elapsed<originUntil&&dist(p,echoOrigin)<10){
  if(elapsed>=nextPath){originPath=route(p,echoOrigin);nextPath=elapsed+.22}
  if(originPath.length)origin={point:echoOrigin,...soundPath(p,originPath)}
 }
 audio.trail(origin,angle)
 const copy=echoing?mimic.sample(elapsed):undefined
 if(copy==='click')audio.presence('click',.65)
 if(copy==='step'||echo?.step&&!echoing)audio.presence(echo?.wet||trail&&waterDepth(trail.point)>0?'splash':'step',steps*(echo?.mode==='chase'?1.26:1))
 if(echo?.step&&echo.wet)world.splash(echo.point)
 if(echo?.close||echo&&echo.mode==='chase'&&nextBreath<=elapsed){
  audio.presence('breath',echo.close?1.36:.77);nextBreath=elapsed+3.2
 }else if(ev==='grit'||ev==='scrape'||ev==='breath')audio.presence(ev)
 else if(ev==='turn'&&!reverseUntil)audio.presence('scrape')
}
restartable('pilot',pilotKey,()=>{
 const resume=!pilot
 pilot=true;store=pilotKey
 if(resume&&restore()){play();note('Visita de l’ossari · 150 m');return}
 direction=1
 const a=at(lower);start({...a,angle:yaw(a,at(lower+3.4))},mode)
 if(mode!==2)note(touch?'150 m · Toca «Seguir el fil»':'150 m · Prem G per seguir el fil.',4)
})
function journal(){
 if(!exists||mode===2)return
 const prev=state==='popup'?returnTo:state
 popup('Exploració','Quadern de mà','pad','','Tornar')
 returnTo=prev
 input('notes').value=field.notes;drawInk()
 album()
}
input('notes').oninput=()=>{field.notes=input('notes').value}
button('keepNotes',back)
function album(){
 $('album').replaceChildren()
 $('photoCount').textContent='Fotografies  /  '+field.photos.length+' de 8'
 field.photos.forEach((url,i)=>{
  const group=document.createElement('div'),image=document.createElement('img'),remove=document.createElement('button')
  image.alt='Fotografia '+(i+1);image.src=url;image.onclick=()=>group.classList.toggle('big')
  remove.textContent='Eliminar foto '+(i+1);remove.onclick=()=>{
   if(!remove.dataset.sure){remove.dataset.sure='1';remove.textContent='Confirmar eliminació';return}
   field.photos.splice(i,1);album();save()
  }
  group.append(image,remove);$('album').append(group)
 })
}
function compass(){
 if(mode===2)return
 field.compass=!field.compass;$('compass').hidden=!field.compass;save()
}
function photo(){
 if(mode===2||stairs)return
 if(field.photos.length>=8){note('L’àlbum és ple. Pots treure fotografies del quadern.');return}
 const show=world.lantern.group.visible
 world.lantern.group.visible=false
 try{
  world.render(light,+input('power').value/100)
  field.photos.push(photograph(view));note('Fotografia '+field.photos.length+' de 8 · Desada al quadern',2)
  save()
 }catch{note('No s’ha pogut fer la fotografia.')}
 finally{world.lantern.group.visible=show}
}
function mark(kind:number){
 if(mode===2||stairs)return
 if(kind===-1){
  const n=field.marks.map(m=>m.y< -2.6).lastIndexOf(depth.below)
  if(n<0||!field.marks.splice(n,1).length){note('Encara no has deixat cap senyal.');return}
  note('Has retirat l’últim senyal.',1.8)
 }else {world.hands.reach();note(signs.mark(field,p,angle,kind,world.camera,world.surfaces),2)}
 world.torch.shadow.needsUpdate=true
 signs.show(field,false,!!fear&&elapsed<reverseUntil);save()
}
function kit(){
 if(state!=='walk')return
 popup('Joc en pausa','Equip','kit')
 $('watch').hidden=fleet.riding
 $('watch').textContent=(watch?'Abaixar el braç':'Mirar el rellotge')+(touch?'':'  ·  Y')
 $('navigation').hidden=mode===2||!!stairs
 for(const [id,on] of [['needle',field.compass],['crawl',body.stance===2],['squat',body.stance===1],['leftLean',body.lean===-1],['rightLean',body.lean===1]] as const){
  $(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on))
  ;($(id) as HTMLButtonElement).disabled=!!stairs||fleet.riding&&id!=='needle'
 }
 $('lights').querySelectorAll('button').forEach((el,i)=>el.classList.toggle('on',lampModel===i))
 ;($('undoMark') as HTMLButtonElement).disabled=!field.marks.length
}
button('gear',kit);button('sketch',journal)
function use(fn:()=>void){back();fn();save()}
button('photo',()=>use(photo));button('needle',()=>use(compass))
button('squat',()=>use(()=>posture(1)));button('crawl',()=>use(()=>posture(2)))
for(const [id,value] of [['leftLean',-1],['rightLean',1]] as const)button(id,()=>use(()=>{body.lean=body.lean===value?0:value}))
for(const [i,id] of ['markLeft','markRight','markX','stack','undoMark'].entries())button(id,()=>use(()=>mark(i===4?-1:i)))
$('lights').querySelectorAll('button').forEach((el,i)=>el.onclick=()=>use(()=>equip(i)))
function equip(n:number){
 if(lampModel!==n)world.hands.change()
 lampModel=world.model=n;light=true;note(lights[n],1.6)
}
function posture(n:number){
 if(fleet.riding){note('Baixa del patinet per canviar de postura.');return}
 if(stairs)return
 auto=false;body.stance=body.stance===n?0:n
 note(['Dret','Ajupit','A terra'][body.stance],1)
}
view.oncontextmenu=e=>e.preventDefault()
function lightButton(){
 const b=$('torch')
 const on=String(light)
 if(b.getAttribute('aria-pressed')===on)return
 b.classList.toggle('on',light)
 b.setAttribute('aria-pressed',on)
 b.title=(light?'Apagar':'Encendre')+' la llum (F)'
 b.setAttribute('aria-label',b.title)
 $('torchLabel').textContent=light?'Apagar la llum':'Encendre la llum'
}
function torch(){
 if(echoing)mimic.remember(elapsed,'click')
 light=!light
 lightButton()
 audio.click()
}
button('hide',toggleHUD);button('torch',torch);button('interact',interact);button('guide',toggle)
function restartable(id:string,key:string,go:()=>void){
 button(id,()=>{
  if(store!==key||!exists){go();return}
  popup('Partida desada','Vols començar de zero?','confirmReset','','Conservar la partida')
  button('erase',go)
  $('accept').focus()
 })
}
restartable('start',normalKey,()=>start(at(11.1),mode,false,false))
button('resume',play);button('menu',()=>show('home'))
function miniOption(){input('showmini').disabled=!positioned(+input('orient').value)}
input('orient').onchange=miniOption
function controls(){
 input('orient').value=String(mode);input('lamp').value=String(lampModel)
 $('shortcuts').hidden=touch;$('touchIntro').hidden=!touch
 ;($('moreKeys') as HTMLDetailsElement).open=false
 miniOption()
 popup(state==='walk'?'Joc en pausa':'El fil negre','Controls i opcions','options','',state==='walk'?'Tornar al joc':'Tornar')
}
button('settings',controls)
button('close',back);button('back',back);button('map',map);button('plan',map)
button('pin',()=>{
 if(!exists||!positioned(mode)||state!=='atlas')return
 if(depth.below){
  const pins=depth.pins,i=pins.findIndex(q=>dist(q,p)<1.5)
  if(i>=0)pins.splice(i,1);else pins.push({...p})
 }else survey.pin(p,passed)
 atlas.version++;save();atlas.focus()
})
button('locate',()=>chart(atlas.partial,!atlas.pos))
button('charted',()=>chart(true))
button('complete',()=>chart(false))
button('mapBook',notebook);button('bookOpen',notebook)
restartable('lost',lostKey,()=>{
 const resume=store!==lostKey
 store=lostKey
 if(resume&&restore()){mode=2;play();return}
 start(lostPose(),2)
})
function pick(title:string,extra:string,fn:()=>void){
 const b=document.createElement('button');b.className='link';b.textContent=title
 const a=document.createElement('span');a.textContent=extra;b.appendChild(a);b.onclick=fn;$('choices').appendChild(b)
}
function group(msg:string){const h=document.createElement('h4');h.textContent=msg;$('choices').append(h)}
group('Visita del museu · 1,50 km')
pick('Baixar des de la superfície','131 graons',()=>start(at(0),mode,true))
places.forEach((v,i)=>pick(pad(i+1)+'   '+v,Math.round(points[i])+' m',()=>{
 if(i>=5&&i<=8){
  const pos=study(i);start(pos);pitch=pos.pitch;save();return
 }
 const pose=at(i===0?11.1:points[i]-2.9)
 start(pose)
}))
group('Accessos del joc · Explora en qualsevol direcció')
portals.forEach((v,i)=>pick(String.fromCharCode(i+65)+'   '+v,i<2?'Museu':'Virtual',()=>start(portalPose(i))))
group('Espais per observar · Recreacions')
function perspective(index:number,t:number,tilt:number){
 const s=sections[index][Math.floor(t)],v=on(s,s.len*(t%1))
 start({...v,angle:yaw(s.a,s.b)},mode)
 pitch=tilt
}
pick('L’alcova de la creu','Ossari',()=>perspective(58,1.835,-.132))
pick('La galeria inundada','Aigua i patinet',()=>{start(floodedStart());pitch=-.19;save()})
pick('La galeria baixa','Pas estret',()=>perspective(12,.42,-.082))
group('Sales ocultes · Recreacions de ficció')
for(const r of rooms)pick(r.title,'Explorar',()=>{start(r.pose);pitch=r.pose.pitch;save()})
pick('El pas del picapedrer','A terra',()=>{
 const {s,d,angle}=throats[0]
 start({...on(s,d-2.84),angle});pitch=-.194
})
group('Dos nivells · Ficció')
pick('Pous de la galeria XVII','Nivell inferior',()=>start(at(330)))
group('Patrimoni · Posicions aproximades')
museum.forEach(({p,title})=>pick(title,'Ossari',()=>{start(exhibitView(p));pitch=-.29;save()}))
group('Mobilitat · Exploració lliure')
pick('Trobar un patinet elèctric','A peu',()=>{
 if(fleet.riding)fleet.park(p,angle)
 const v=fleet.approach()
 start(v);pitch=-.29;save()
})
button('choose',()=>popup('Exploració lliure','Punt de partida','origins'))
button('fullPlan',()=>{show('home');map()})
function look(x:number,y:number,coarse=false){
 if(!x&&!y)return
 const k=+input('sensitivity').value*(coarse?.000053:.000025)
 if(stairs)stairs.look=clamp(stairs.look+x*k,-1.7,1.7)
 else angle+=x*k
 pitch=clamp(pitch-y*k,-1.32,1.32)
 if(auto)lookUntil=elapsed+2.6
}
// After a two-thumb drag mobile browsers may omit the synthesized click or
// deliver it to the newly opened panel. Respond to release exactly once.
let completedTap:{x:number,y:number,time:number}|null=null
document.addEventListener('pointerdown',e=>{
 const next=e.pointerType!=='mouse'
 completedTap=null
 if(touch===next)return
 touch=next
 if(state!=='walk')return
 $('walk').classList.toggle('touch',touch)
 if(!touch)captureMouse()
 if(touch){
  resetMouse()
  if(document.pointerLockElement===view){locked=false;document.exitPointerLock()}
 }
},true)
document.addEventListener('click',e=>{
 if(!e.isTrusted||!completedTap||e.detail===0)return
 if(performance.now()-completedTap.time<560&&Math.hypot(e.clientX-completedTap.x,e.clientY-completedTap.y)<15){
  e.preventDefault();e.stopImmediatePropagation();completedTap=null
 }
},true)
$('walk').querySelectorAll('button').forEach(control=>{
 let finger=-1
 control.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return
  finger=e.pointerId
  control.setPointerCapture(finger)
 })
 control.addEventListener('pointercancel',()=>finger=-1)
 control.addEventListener('pointerup',e=>{
  if(e.pointerId!==finger||state!=='walk')return
  finger=-1
  const b=control.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)return
  completedTap={x:e.clientX,y:e.clientY,time:performance.now()}
  e.preventDefault();control.click()
 })
})
view.onpointerdown=e=>{
 if(state!=='walk')return
 if(e.pointerType==='mouse'){
  if(e.button===0)captureMouse()
  return
 }
 if(document.pointerLockElement)return
 if(immersive){immersion(false);return}
 resetMouse()
 lookId=e.pointerId;ox=e.clientX;oy=e.clientY;view.setPointerCapture(lookId)
}
view.onpointermove=e=>{
 if(state!=='walk'||document.pointerLockElement||lookId!==e.pointerId)return
 look(e.clientX-ox,e.clientY-oy,true);ox=e.clientX;oy=e.clientY
}
view.onlostpointercapture=e=>{if(lookId===e.pointerId)lookId=-1}
view.onmouseleave=resetMouse
document.addEventListener('mousemove',e=>{
 if(state!=='walk'||touch)return
 if(document.pointerLockElement===view){look(e.movementX,e.movementY);return}
 if(e.target!==view||lookId!==-1||(e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents){
  resetMouse();return
 }
 const x=e.clientX,y=e.clientY
 // Do not turn when the pointer warps back from a menu or another window.
 if(mouse)look(x-mouse.x,y-mouse.y)
 else if(Math.abs(e.movementX)+Math.abs(e.movementY)<150)look(e.movementX,e.movementY)
 mouse={x,y}
 // Continue gently at the boundary, so an unlocked pointer can still turn 360°.
 const edge=(u:number,size:number)=>clamp((u-size+24)/24)-clamp((24-u)/24)
 const ex=edge(x,innerWidth),ey=edge(y,innerHeight)
 if(!edgeX&&!edgeY)edgeStart=elapsed
 edgeX=ex;edgeY=ey
})
const stick=$('stick')
function stickMove(e:PointerEvent){
 if(e.pointerId!==stickId)return
 const a=stick.getBoundingClientRect()
 const x=e.clientX-a.left-a.width*.5,y=e.clientY-a.top-a.height*.5
 const d=Math.max(37,Math.hypot(x,y))
 stickX=x/d;stickY=-y/d
 ;(stick.firstElementChild as HTMLElement).style.transform='translate('+stickX*34+'px,'+(-stickY*34)+'px)'
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e)}
stick.onpointermove=stickMove
stick.onlostpointercapture=()=>{stickX=stickY=0;stickId=-1;(stick.firstElementChild as HTMLElement).style.transform=''}
window.onkeydown=e=>{
 if(!$('loader').hidden)return
 if(e.target instanceof HTMLTextAreaElement&&e.code!=='Escape')return
 if(e.key==='?'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(state==='walk'||state==='home'){e.preventDefault();controls()}
  else if(state==='popup'&&!$('options').hidden)back()
  return
 }
 if(state==='walk'&&e.code==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!touch){
  e.preventDefault()
  return
 }
 if(e.repeat)return
 if(e.code==='Escape'){
  if(state==='walk')show('home');else if(state!=='home')back()
  return
 }
 if((e.code==='KeyT'||e.code==='KeyI')&&state==='popup'&&!$('kit').hidden){back();return}
 if(e.code==='KeyM'&&state==='popup'&&!$('pad').hidden){back();return}
 if(e.code==='KeyJ'){notebook();return}
 if(e.code==='KeyM'&&state!=='popup'&&(state!=='home'||exists)){map();return}
 if(state!=='walk')return
 keys.add(e.code)
 if(e.code==='KeyQ'||e.code==='KeyE')body.lean=0
 if(e.code==='KeyP')show('home')
 if(e.code==='KeyT'||e.code==='KeyI')kit()
 if(e.code==='KeyY'&&!fleet.riding)watch=!watch
 if(e.code==='KeyK')photo()
 if(e.code==='KeyV')compass()
 if(/^Digit[1-4]$/.test(e.code))mark(+e.code.slice(5)-1)
 if(e.code==='KeyF')torch()
 if(e.code==='KeyL')equip((lampModel+1)%3)
 if(e.code==='KeyZ')posture(1)
 if(e.code==='KeyX')posture(2)
 if(e.code==='KeyC'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleHUD()
 if(mode!==2&&e.code==='KeyN')input('showmini').checked=!input('showmini').checked
 if(e.code==='KeyG')toggle()
 if(e.code==='KeyR'||e.code==='Space'){e.preventDefault();interact()}
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{if(state==='walk')show('home')}
window.onpagehide=save
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&state==='walk')show('home')
})
window.onresize=()=>{world?.resize();if(state==='atlas')atlas.paint();else if(state==='home')preview()}
// Sample the surface map once per metre. Never reveal a location in unguided play.
let roadSample:P|undefined
function roadHUD(){
 const road=$('road')
 if(stairs||depth.below||!positioned(mode)){
  road.hidden=true;roadSample=undefined;return
 }
 if(roadSample&&dist(p,roadSample)<1)return
 roadSample={x:p.x,z:p.z}
 const name=nearbyLabel(p)
 if($('roadName').textContent!==name)$('roadName').textContent=name
 road.hidden=!name
}
const key=(k:string)=>keys.has(k)?1:0
const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function update(dt:number){
 elapsed+=dt
 world.hands.time=elapsed
 world.hands.show=watch
 if(transition>0){transition=Math.max(0,transition-dt);$('veil').style.opacity=String(Math.min(1,transition*2.7))}
 if(!touch&&(edgeX||edgeY)&&!document.pointerLockElement){
  const n=dt*780*clamp((elapsed-edgeStart-.12)/.23)
  look(edgeX*n,edgeY*n*.76)
 }
 const s=locate(p)
 const f=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')+stickY
 const strafe=key('KeyD')-key('KeyA')+stickX,turn=key('ArrowRight')-key('ArrowLeft')
 let ds=0
 if(stairs){
  const n=stairs.n===0?131:112
  const old=stairs.t
  stairs.t=clamp(stairs.t+dt*clamp(f,-1,1)*(stairs.down?1:-1)*(key('ShiftLeft')?6:3.25)/n)
  ds=Math.abs(old-stairs.t)*n*.33
  if(stairs.down?stairs.t>=1:stairs.t<=0){finishStairs();return}
  if(!stairs.down&&stairs.t===1&&f<-.1){stairs=null;syncRide();note('Has tornat a la galeria.');return}
  if(stairs.down&&stairs.t===0&&f<-.1){show('home');return}
  world.stair(stairs.t,n,stairs.down,stairs.look,pitch,light,+input('power').value/100)
 }else{
  const prev={x:p.x,z:p.z}
  const posture=depth.below?body.stance:Math.max(body.stance,forcedPosture(p))
  const rate=posture===2?.63:posture===1?1.06:key('ShiftLeft')||key('ShiftRight')?3.7:pilot?1.32:1.72
  const len=Math.max(1,Math.hypot(f,strafe))
  const speed=dt*rate/len*(!depth.below&&s.s.k===3?.64:1)
  if(len>1.01||Math.abs(f)>.09||Math.abs(strafe)>.09)auto=false
  if(fleet.riding){
   const drive=fleet.drive(p,angle,f,strafe+turn,dt)
   angle=drive.angle
   if(drive.warning&&elapsed>=tipTimer)note(drive.warning,2)
  }else angle+=turn*dt*1.78
  if(auto&&!fleet.riding){
   const walk=guided(along,pilot?direction:1,dt,rate,pilot)
   along=walk.next;p={x:walk.pos.x,z:walk.pos.z}
   if(elapsed>=lookUntil){
    angle+=angleDelta(angle,walk.angle)*(1-Math.exp(-dt*4.8))
    pitch+=(walk.pitch-pitch)*(1-Math.exp(-dt*3.3))
   }
   if(walk.end){
    auto=false
    if(pilot){direction=-direction;note(direction===-1?'Fi del tram · Pots fer el camí de tornada.':'Has tornat a la pedrera.',3.5)}
    else note('Has arribat a l’escala de sortida.')
   }
  }else if(!fleet.riding&&(f||strafe)){
   if(depth.below)moveBelow(p,(Math.sin(angle)*f+Math.cos(angle)*strafe)*speed,(-Math.cos(angle)*f+Math.sin(angle)*strafe)*speed)
   else if(!walk(p,(Math.sin(angle)*f+Math.cos(angle)*strafe)*speed,(-Math.cos(angle)*f+Math.sin(angle)*strafe)*speed,body.stance)){
    note(touch?'Equip · Arrossega’t per passar':'Prem X per arrossegar-te',1.8)
   }
  }
  if(fear&&ending!==0)pursuit.separate(p,prev,body.stance)
  ds=dist(prev,p)
  if(fear&&ending!==0)presence(fear,dt,ds)
  if(depth.below)depth.visit(p)
  else {
  survey.visit(p)
  if(track.length>6200)track.splice(0,200)
  if(!track.length||dist(p,track[track.length-1])>.92)track.push({x:p.x,z:p.z})
  }
  const target=input('bob').checked&&ds>.0001?fleet.riding?.0035*Math.sin(passed*10):(pilot?.015:.022)*Math.sin(passed*8.6):0
  step+=(target-step)*Math.min(1,dt*14)
  const viewPose=body.view(p,angle,dt,fleet.riding?0:key('KeyE')-key('KeyQ'),depth.below)
  if(fleet.riding){
   viewPose.height+=.095
   viewPose.roll-=fleet.steer*fleet.speed*.011
  }
  world.draw(viewPose.p,angle,pitch,light,step,+input('power').value/100,viewPose.height,viewPose.roll)
 }
 passed+=ds
 const local=station(p)
 const proximity=stairs?0:depth.below?.88:local.weight
 audio.place(elapsed,proximity,depth.below?damp(p)*.6:local.pool,depth.below?.74:local.stone,local.alcove,Math.sin(yaw(p,well)-angle),+input('reverb').value/100)
 const speed=ds/Math.max(.001,dt)
 const stride=stairs?.34:.735+.24*clamp((speed-1.72)/2)
 const depthMetres=stairs||depth.below?0:waterDepth(p)
 audio.ride(fleet.riding?speed:0,f,depthMetres)
 if(fleet.riding&&depthMetres>0&&ds>0&&passed-lastStep>=.55){
  lastStep=passed
  world.splash({x:p.x+.42*Math.sin(angle),z:p.z-.42*Math.cos(angle)})
 }
 if(!fleet.riding&&ds>0&&passed-lastStep>=stride){
  lastStep=passed
  const wet=depthMetres>0
  if(!stairs&&!wet&&(depth.below?damp(p)>.3:s.s.k===2||s.s.k===0))world.moisture.print(p,angle,depth.below)
  if(wet&&!stairs)world.splash(p)
  if(echoing&&!stairs)mimic.remember(elapsed,'step')
  audio.step(stairs?'stone':wet?'water':'dirt',+input('steps').value/100,speed)
 }
 const d=closeBy(p,doors),site=closeBy(p,sites)
 if(proximity<.1)audio.drip(elapsed)
 if(!depth.below&&!stairs&&site.d<3.65&&!seen.has(site.index)){
  seen.add(site.index)
  if(positioned(mode)&&lastNote!==site.index)note(places[site.index],2)
  lastNote=site.index
 }
 $('mini').hidden=!positioned(mode)||!!stairs||!input('showmini').checked
 if(!$('mini').hidden&&elapsed>=nextMini){atlas.mini(p,angle,depth.below?depth.trail:track);nextMini=elapsed+1/15}
 roadHUD()
 $('area').textContent=stairs?'Escala de cargol':positioned(mode)?zone(p)+'  /  −20 m':''
 $('subtitle').textContent=stairs?Math.floor((stairs.down?stairs.t:1-stairs.t)*(stairs.n===0?131:112))+' graons':positioned(mode)?types[s.s.k]:''
 if(!$('compass').hidden)$('dial').setAttribute('transform','rotate('+(-angle*180/Math.PI)+')')
 lightButton()
 $('walk').classList.toggle('climbing',!!stairs)
 $('guide').hidden=!stairs&&(!auto&&(mode===2||locate(p,tour).d>1.45))
 $('guide').textContent=stairs?'Saltar l’escala':auto?'Aturar-me':'Seguir el fil'
 if(pilot&&!stairs){
  $('guide').hidden=!auto&&(mode===2||local.offset>1.45||local.along<lower-1.6||local.along>upper+1.6)
  if(!auto&&(local.along>=upper-.45||direction===-1&&local.along>lower+.45))$('guide').textContent='Fer la tornada'
  if(positioned(mode)&&proximity>.01){
   $('area').textContent='OSSARI  /  '+Math.round(clamp(local.along-lower,0,150))+' m'
   $('subtitle').textContent=site.d<3.65?places[site.index]:local.stone>.8?'Pedrera':local.pool>.3?'La font':'Ossari municipal'
  }
 }
 if((fear||depth.below)&&!stairs)$('guide').hidden=true
 $('guide').classList.toggle('on',auto)
 $('interact').hidden=!!stairs||(d.d>=2.1&&site.d>=3.6)
 $('interact').textContent=(touch?'':'[R]  ')+(d.d<2.1?'Pujar a la superfície':'Examinar la fita')
 const here=stairs||depth.below?undefined:roomAt(p)
 if(here&&mode!==2){
  if(!field.rooms.includes(here.i)){
   field.rooms.push(here.i);note(here.title,2.4)
  }
  $('interact').hidden=false;$('interact').textContent=(touch?'':'[R]  ')+'Examinar la sala'
  if(positioned(mode))$('subtitle').textContent=here.title
 }
 if(depth.below){
  $('interact').hidden=true
  if(positioned(mode)){$('area').textContent='GALERIA XVII  /  −25 m';$('subtitle').textContent='Nivell inferior · Ficció'}
 }
 const task=special()
 if(task){$('interact').hidden=false;$('interact').textContent=(touch?'':'[R]  ')+task}
 const vehicle=nearbyRide()
 if(fleet.riding||vehicle>=0){
  $('interact').hidden=false
  $('interact').textContent=(touch?'':'[R]  ')+(fleet.riding?'Baixar del patinet':'Pujar al patinet')
  if(fleet.riding)$('guide').hidden=true
 }
 if(mode===2){$('interact').hidden=false;$('interact').textContent=touch?'Acció':'R'}
 if(tipTimer<elapsed)$('tip').textContent=''
 if(elapsed-lastSave>5){lastSave=elapsed;save()}
}
let last=0
function frame(t:number){
 const delta=(t-last)/1000;last=t
 if(state==='walk'){
  if(world.quality.sample(delta))world.resize()
  if(!$('meter').hidden&&world.quality.fps){
   const hz=world.quality.fps,msg=hz+' FPS'
   if($('meter').textContent!==msg){$('meter').textContent=msg;$('meter').classList.toggle('slow',hz<30)}
  }
  if(delta>0)update(Math.min(.09,delta))
 }
 requestAnimationFrame(frame)
}
function preview(){
 if(exists)world.draw(p,angle,pitch,light,0,1,body.height)
 else{
  const o=at(points[5]-3.41)
  world.draw(o,yaw(o,sites[5])-.275,.044,true,0,1.02)
 }
}
async function boot(){
 try{
  $('home').inert=true
  onTextureProgress((count,total)=>{$('loadStatus').textContent='Preparant les galeries… '+count+' / '+total})
  world=new World(view);figure=new Shadow(world.scene);signs=new Signs(world.scene);syncOrientation();show('home')
  preview()
  const [complete]=await Promise.all([texturesReady,document.fonts.ready])
  if(!complete){
   $('loadStatus').textContent='Falten imatges de les galeries. Comprova la connexió i torna-ho a provar.'
   $('retryLoad').hidden=false
   button('retryLoad',()=>location.reload())
   return
  }
  preview();$('loader').hidden=true;$('home').inert=false
  requestAnimationFrame(frame)
 }catch(e){console.error(e);$('loader').textContent='No s’ha pogut obrir el món 3D. Cal un navegador compatible amb WebGL 2.'}
}
void boot()
offline(()=>{
 if(state!=='home')return false
 save()
 if(!$('saveWarning').hidden)return false
 try{sessionStorage.setItem('elfilnegre-return',store)}catch{return false}
 return true
})
