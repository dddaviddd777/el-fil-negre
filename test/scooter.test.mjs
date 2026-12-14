import test from 'node:test'
import assert from 'node:assert/strict'
import {at,dist,on,sections,wall,yaw,tour,locate,clamp} from '../src/level.ts'
import {throats} from '../src/explore.ts'
import {Scooters,topSpeed,terrain} from '../src/scooter.ts'

function board(){
 const f=new Scooters(),p=at(14.55)
 assert.equal(f.nearest(p,p.angle),0)
 assert.equal(f.mount(p,p.angle,0),true)
 return {f,p}
}

test('Els 18 patinets són accessibles i el primer es troba caminant des de l’inici',()=>{
 const f=Scooters.load()
 assert.equal(f.parked.length,18)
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

test('Les galeries baixes i les inundades són trams a peu',()=>{
 assert.match(terrain(throats[0].p),/baix/i)
 assert.ok(sections.flat().some(s=>s.k===3&&terrain(on(s,s.len/2)).includes('inundat')))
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
