import test from 'node:test'
import assert from 'node:assert/strict'
import {Discovery,lostPose,orientation,positioned,discovered} from '../src/discovery.ts'
import {at,dist,doors,locate,sites,tour,wall,sections,total,on,atlasPaths} from '../src/level.ts'

test('El plànol creix amb les passes i no recompta el camí de tornada',()=>{
 const s=new Discovery()
 assert.equal(s.paths().length,0)
 const path=Array.from({length:601},(_,i)=>at(625+i*.25))
 for(const p of path)s.visit(p)
 assert.ok(s.distance>=150&&s.distance<156)
 const first=s.distance
 const lines=s.paths()
 for(const p of path.reverse())s.visit(p)
 assert.equal(first,s.distance)
 assert.equal(lines,s.paths())
 assert.equal(s.exits.size,0)
})
test('Dos punts llunyans no revelen galeries intermèdies. El plànol sobreviu al límit del rastre',()=>{
 const s=new Discovery()
 s.visit(doors[0]);s.visit(at(1400))
 assert.ok(s.distance<11)
 assert.deepEqual([...s.exits],[0])
 const copy=Discovery.load(JSON.parse(JSON.stringify(s.serialize())),[at(1400)])
 assert.deepEqual(s.paths(),copy.paths());assert.deepEqual([...copy.exits],[0])
 assert.ok(Math.abs(s.distance-copy.distance)<.001)
})
test('Migració del rastre original i recuperació si el plànol està malmès',()=>{
 const path=Array.from({length:150},(_,i)=>at(625+i))
 for(const data of [undefined,{v:1,bits:'?'}])assert.ok(Discovery.load(data,path,at(775)).distance>149)
})
test('La descoberta i la posició són opcions independents',()=>{
 for(const mode of [0,1,3,4])assert.equal(orientation(discovered(mode),positioned(mode)),mode)
 assert.ok(!positioned(2))
})
test('Els inicis a les fosques són transitables i lluny de les fites, el museu i les escales',()=>{
 const starts=new Set()
 for(let n=0;n<1000;n++){
  const p=lostPose(()=>n/1000)
  assert.ok(wall(p).d>=.48&&locate(p,tour).d>=18&&Number.isFinite(p.angle))
  assert.ok([...doors,...sites].every(other=>dist(other,p)>=18))
  starts.add(p.x)
 }
 assert.ok(starts.size>10)
})

test('Les banderoles pertanyen a la partida, es desen i es poden retirar prop del punt original',()=>{
 const s=new Discovery()
 s.pin(at(147),6);s.pin(at(201),60)
 const saved=Discovery.load(s.serialize())
 assert.equal(saved.nearby(at(202)).number,2)
 saved.pin(at(202),61)
 saved.pin(at(222),80)
 assert.deepEqual(saved.pins.map(p=>p.number),[1,3])
 assert.equal(saved.nearby(at(147)).walked,6)
 assert.equal(new Discovery().pins.length,0)
})

test('El recorregut del museu descobreix només la visita i les seves dues escales',()=>{
 const s=new Discovery()
 for(let n=0;n<=1500;n+=.2)s.visit(at(n))
 assert.ok(Math.abs(s.distance-1500)<.1)
 assert.deepEqual([...s.exits],[0,1])
 const runs=s.paths()
 for(let i=1;i<runs.length;i++)assert.ok(dist(runs[i-1].b,runs[i].a)<.01)
})
test('Tots els trams de la xarxa i totes les sortides es poden cartografiar i recuperar',()=>{
 const s=new Discovery()
 for(const seg of sections.flat())for(let j=0;j<=seg.len;j+=.25)s.visit(on(seg,j))
 const copy=Discovery.load(s.serialize(),[at(11)])
 assert.ok(Math.abs(copy.distance-total)<.1)
 assert.equal(copy.exits.size,doors.length)
 assert.equal(copy.paths().length,atlasPaths.reduce((n,[,,ps])=>n+ps.length-1,0))
 assert.equal(copy.paths().length,sections.flat().length+2) // desviació al voltant del pilar
})
