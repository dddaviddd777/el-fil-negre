import test from 'node:test'
import assert from 'node:assert/strict'
import {at,blocks,move,dist,wall,points,sites} from '../src/level.ts'
import {lower,upper,study,guided,station,well} from '../src/pilot.ts'
test('El pilot conté les quatre fites i la càmera té espai als miradors',()=>{
 assert.deepEqual(points.filter(d=>d>=lower&&d<=upper).map(Math.round),[655,687,716,752])
 for(let i=5;i<=8;i++){
  const p=study(i)
  assert.ok(Number.isFinite(p.angle+p.pitch))
  assert.ok(wall(p).d>.31)
  for(const q of blocks)assert.ok(dist(p,q)>q.r+.27)
 }
})
test('150 m en tots dos sentits a peu, amb guia i amb càmera lliure',()=>{
 for(const dir of [1,-1])for(const speed of [1.32,3.7]){
  let s=dir===1?lower:upper,p=at(s),visited=new Set(),duration=0
  for(let n=0;n<15000;n++){
   const dt=[1/60,.09,1/30][n%3],q=guided(s,dir,dt,speed,true)
   assert.ok(Number.isFinite(q.angle+q.pitch))
   assert.ok(dir*(q.next-s)>0)
   move(p,q.pos.x-p.x,q.pos.z-p.z)
   assert.ok(dist(p,q.pos)<.008,'Pas lliure al metre '+s)
   sites.forEach((v,i)=>{if(dist(v,p)<3.65)visited.add(i)})
   s=q.next;duration+=dt
   if(q.end)break
  }
  assert.equal(s,dir===1?upper:lower)
  assert.deepEqual([...visited],dir===1?[5,6,7,8]:[8,7,6,5])
  console.log(dir===1?'Anada':'Tornada',speed,'m/s',duration.toFixed(1),'s')
 }
})
test('Els dos pilars del portal limiten el pas lateral',()=>{
 const g=sites[5]
 for(const sign of [-1,1]){
  const p={...g}
  move(p,1.3*sign*Math.cos(g.angle),1.3*sign*Math.sin(g.angle))
  assert.ok(Math.abs(dist(p,g)-.42)<.005)
 }
})
test('Acústica de les sales i continuïtat del traçat principal',()=>{
 assert.equal(station(at(640)).stone,1)
 assert.equal(station(at(687)).stone,0)
 assert.equal(station(at(716)).alcove,1)
 assert.equal(station(well).pool,1)
 assert.equal(station(at(775)).weight,1)
 assert.equal(station(at(792)).weight,0)
 assert.ok(guided(775,1,.05,1.72,false).next>775)
})
