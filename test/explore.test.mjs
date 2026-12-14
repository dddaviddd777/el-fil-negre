import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rooms,throats,roomAt,crawlDistance,forcedPosture,Body,walk} from '../src/explore.ts'
import {wall,locate,on,at,tour,dist,doors,closeBy,sections} from '../src/level.ts'
import {Presence,apparition,familiar,phenomena} from '../src/presence.ts'

test('Les deu sales tenen miradors accessibles i tots els seus accessos continuen oberts',()=>{
 assert.equal(rooms.length,10)
 for(const room of rooms){
  const q={...room.pose}
  assert.equal(roomAt(q).i,room.i)
  assert.ok(wall(q).d>.55)
  assert.equal(forcedPosture(q),0)
  const adjoining=sections.flat().filter(s=>Math.min(dist(room.p,s.a),dist(room.p,s.b))<.15)
  assert.ok(adjoining.length>=1)
  for(const s of adjoining){
   const exit=dist(s.a,room.p)<.15?s.b:s.a
   const p={...room.p}
   const x=(exit.x-room.p.x)*.075/s.len,z=(exit.z-room.p.z)*.075/s.len
   for(let i=0;i<72;i++)walk(p,x,z,1)
   assert.ok(dist(p,room.p)>room.r,room.title)
   for(let i=0;i<72;i++)walk(p,-x,-z,1)
   assert.ok(dist(p,room.p)<.1,room.title)
  }
  for(let i=0;i<50;i++)walk(q,room.dz*.09,-room.dx*.09,0)
  assert.ok((q.x-room.p.x)*room.dz-(q.z-room.p.z)*room.dx<=room.depth+.01)
 }
})
test('Cinc passos baixos obliguen a arrossegar-se, mai a la visita del museu',()=>{
 assert.equal(throats.length,5)
 for(const {p,s,d}of throats){
  assert.ok(locate(p,tour).d>4&&closeBy(p,doors).d>3&&!roomAt(p))
  for(const dir of [-1,1]){
   const q=on(s,d-dir*2.35)
   assert.equal(walk(q,dir*4.7*s.dx/s.len,dir*4.7*s.dz/s.len,1),false)
   assert.ok(crawlDistance(q)>=1.02)
   assert.equal(walk(q,dir*3.5*s.dx/s.len,dir*3.5*s.dz/s.len,2),true)
   assert.ok(dist(q,on(s,d+dir*2.45))<.12)
  }
  const b=new Body();b.reset(p)
  assert.ok(b.view(p,0,.1,1).height<.57)
 }
})
test('Treure el cap al costat de la paret conserva la posició dels peus',()=>{
 const s=throats[0],p=on(s.s,s.d-2.7),initial={...p},body=new Body()
 for(let i=0;i<90;i++)assert.ok(wall(body.view(p,s.angle,.02,1).p).d>.3)
 assert.deepEqual(p,initial)
})
test('La visita guiada de 1.500 m conserva l’alçada lliure',()=>{
 for(let i=0;i<=1500;i+=.3)assert.equal(forcedPosture(at(i)),0)
})
test('El terror reacciona a la foscor, els girs i les aturades i es pot desar',()=>{
 const a=new Presence(),b=new Presence(),p=at(662)
 for(let i=0;i<100;i++){
  a.update(.05,.074,0,true,[],p)
  b.update(.05,0,i*.16,false,[],p)
 }
 assert.ok(b.data.stress>a.data.stress&&b.data.wait<a.data.wait)
 const c=new Presence(JSON.parse(JSON.stringify(b.data)))
 assert.deepEqual(c.data,b.data)
})
test('Els set fenòmens poden sorgir i respecten la proximitat de les sortides',()=>{
 const c=new Presence(),history=Array.from({length:76},(_,i)=>at(645+i))
 const observed=new Set()
 for(let i=0;i<8;i++){
  c.data.wait=0
  assert.equal(c.update(.1,.2,0,true,history,doors[1]),undefined)
  observed.add(c.update(.1,6,0,true,history,at(721),1,()=>.35))
 }
 assert.deepEqual(observed,new Set(phenomena))
 assert.ok(familiar(at(721),history));assert.equal(familiar(at(721),[]),undefined)
})
test('L’aparició queda dins de la galeria i separada del jugador',()=>{
 const p=at(662),q=apparition(p,p.angle)
 assert.ok(q&&dist(p,q)>3&&wall(q).d>=.27)
})

test('Les rampes canvien de cota sense esglaons ni trencaments al camí del museu',async()=>{
 const {ramp,ground}=await import('../src/level.ts')
 const metres=Array.from({length:801},(_,i)=>at(531+i*.1))
 const heights=metres.map(q=>ramp(q.x,q.z))
 assert.ok(Math.max(...heights)-Math.min(...heights)>1.75)
 for(let i=1;i<metres.length;i++){
  const a=metres[i-1],b=metres[i]
  assert.ok(Math.abs(ground(a.x,a.z)-ground(b.x,b.z))<.037)
 }
})

test('Q i E inclinen la vista simètricament i en deixar-les es torna al centre',()=>{
 const p=at(11.1),origin={...p},camera=new Body()
 const lean=side=>{
  let pose
  for(let i=0;i<60;i++)pose=camera.view(p,p.angle,1/60,side)
  return {...pose,x:(pose.p.x-p.x)*Math.cos(p.angle)+(pose.p.z-p.z)*Math.sin(p.angle)}
 }
 const l=lean(-1),middle=lean(0),r=lean(1)
 assert.ok(l.x<-.3&&r.x>.3&&Math.abs(l.x+r.x)<.001)
 assert.ok(l.roll>0&&r.roll<0&&Math.abs(middle.roll)<.0001)
 assert.deepEqual(p,origin)
})
