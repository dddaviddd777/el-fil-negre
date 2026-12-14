import test from 'node:test'
import assert from 'node:assert/strict'
import {at,dist,on,sections,wall,yaw,tour,locate,clamp} from '../src/level.ts'
import {throats,waterDepth} from '../src/explore.ts'
import {well} from '../src/pilot.ts'
import {nearbyLabel} from '../src/streets.ts'
import {Scooters,topSpeed,terrain,wetSpeed,floodedStart} from '../src/scooter.ts'

function board(){
 const f=new Scooters(),p=at(14.55)
 assert.equal(f.nearest(p,p.angle),0)
 assert.equal(f.mount(p,p.angle,0),true)
 return {f,p}
}

test('Els 19 patinets són accessibles i el primer es troba caminant des de l’inici',()=>{
 const f=Scooters.load()
 assert.equal(f.parked.length,19)
 for(const q of f.parked){
  assert.ok(wall(q).d>.31)
  assert.equal(terrain(q),'')
  assert.equal(f.nearest(q,q.angle),f.parked.indexOf(q))
 }
 const start=at(11.1)
 assert.equal(f.nearest(start,start.angle),-1)
 assert.equal(f.mount(start,start.angle,0),false)
 assert.ok(dist(start,f.parked[0])<5.3)
 assert.equal(f.nearest(at(14.55),start.angle+Math.PI),-1)
 const q=f.approach()
 assert.ok(dist(q,f.parked[0])<3.4)
 assert.ok(Math.cos(q.angle-yaw(q,f.parked[0]))>.999)
})

test('Arriba a 24 km/h de manera gradual i frena més ràpid que si deixes anar el gas',()=>{
 for(const fps of [15,30,60,120])for(const brake of [true,false]){
  const {f,p}=board(),start={...p}
  for(let i=0;i<fps*3;i++){
   f.drive(p,p.angle,1,0,1/fps)
   if(i===fps-1)assert.ok(Math.abs(f.speed-4.8)<.001)
  }
  assert.equal(f.speed,topSpeed);assert.equal(topSpeed*3.6,24)
  assert.ok(Math.abs(dist(start,p)-15.37)<.02)
  const before={...p}
  for(let i=0;i<fps*2;i++)f.drive(p,p.angle,brake?-1:0,0,1/fps)
  assert.equal(f.speed,0)
  assert.ok(Math.abs(dist(before,p)-(brake?2.14:5.36))<.02)
 }
})

test('Es pot girar en tots dos sentits i el patinet s’atura abans de travessar el mur',()=>{
 for(const sign of [-1,1]){
  const {f,p}=board(),a=p.angle
  let heading=a
  for(let i=0;i<12;i++)heading=f.drive(p,heading,0,sign,1/60).angle
  assert.ok(sign*(heading-a)>.2)
  f.stop()
  for(let i=0;i<35;i++)f.drive(p,a+sign*Math.PI/2,1,0,.09)
  assert.equal(f.speed,0)
  assert.ok(wall(p).d>=.31)
 }
})

test('El carrer es calcula amb els eixos de l’atles i no apareix si queda lluny',()=>{
 assert.equal(nearbyLabel(at(11.1)),'Place Denfert-Rochereau')
 assert.equal(nearbyLabel(at(625)),'Avenue René Coty')
 assert.equal(nearbyLabel({x:5000,z:1000}),'')
})

test('Els passos baixos i l’aigua fonda continuen bloquejats',()=>{
 assert.match(terrain(throats[0].p),/baix/i)
 assert.match(terrain(well),/fonda/i)
 assert.equal(terrain(at(11.1)),'')
})

test('La roda entra a l’aigua gradualment i recupera la velocitat en tornar al tram sec',()=>{
 for(const fps of [15,30,60]){
  const {f}=board(),s=sections[25][2],p=on(s,47),a=yaw(s.a,s.b)
  const run=(angle,t)=>{for(let i=0;i<fps*t;i++)f.drive(p,angle,1,0,1/fps)}
  run(a,3)
  assert.equal(waterDepth(p),0);assert.equal(f.speed,topSpeed)
  run(a,4)
  assert.ok(waterDepth(p)>.09)
  assert.equal(f.speed,wetSpeed);assert.equal(f.speed*3.6,12)
  f.stop();run(a+Math.PI,4)
  assert.equal(waterDepth(p),0);assert.equal(f.speed,topSpeed)
 }
})

test('Una partida de la 0.17.0 conserva els aparcaments i afegeix el patinet de la galeria inundada',()=>{
 const {f}=board()
 const old=f.parked.slice(0,18)
 const upgraded=Scooters.load({parked:old,active:0})
 assert.equal(upgraded.active,0)
 assert.deepEqual(upgraded.parked.slice(0,18),old)
 const start=floodedStart(),q=upgraded.parked[18]
 assert.ok(dist(start,q)<5&&waterDepth(q)>.09)
 upgraded.stop();upgraded.active=-1
 const p={...start,x:start.x+3*Math.sin(start.angle),z:start.z-3*Math.cos(start.angle)}
 assert.ok(upgraded.mount(p,start.angle,18))
 const spot=upgraded.park(p,start.angle)
 const again=Scooters.load(upgraded.save())
 assert.ok(again.mount(p,yaw(p,spot),18))
})

test('Es conserva la conducció aturada i es pot tornar a pujar allà on s’ha aparcat',()=>{
 const {f,p}=board()
 for(let i=0;i<90;i++)f.drive(p,p.angle,1,0,1/60)
 const saved=Scooters.load(JSON.parse(JSON.stringify(f.save())))
 assert.equal(saved.active,0);assert.equal(saved.speed,0)
 const q=saved.park(p,p.angle)
 assert.ok(q&&dist(q,f.parked[0])>3)
 const parked=Scooters.load(saved.save())
 assert.ok(!parked.riding)
 assert.deepEqual(parked.parked[0],q)
 assert.ok(parked.mount(p,yaw(p,q),0))
 assert.equal(parked.speed,0)
})

test('Del primer patinet a la sortida del museu, sense travessar parets ni quedar encallat',()=>{
 for(const fps of [15,30,60]){
  const {f,p}=board()
  let heading=p.angle
  for(let i=0;i<fps*260;i++){
   const track=locate(p,tour).along
   if(track>1498)break
   // Look just ahead of the front wheel and limit turning speed at bends.
   const delta=yaw(p,at(track+1.6))-heading
   heading+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-2.6/fps,2.6/fps)
   f.drive(p,heading,1,0,1/fps)
   assert.ok(wall(p).d>=.31)
  }
  assert.ok(locate(p,tour).along>1498,`Recorregut incomplet a ${fps} fps`)
 }
})
