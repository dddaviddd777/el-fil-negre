import test from 'node:test'
import assert from 'node:assert/strict'
import {points,sites,doors,portalPose,sections,at,blocks,locate,move,wall,total,tour,dist,paths,edges} from '../src/level.ts'
test('La visita és contínua i passa per les onze fites en ordre',()=>{
 assert.equal(sites.length,11)
 assert.deepEqual(points,points.toSorted((a,b)=>a-b))
 assert.ok(Math.abs(tour.reduce((a,s)=>a+s.len,0)-1500)<.02)
 assert.ok(dist(at(0),doors[0])<.001)
 assert.ok(dist(at(1500),doors[1])<.02)
 let p=at(0)
 for(let i=1;i<=15000;i++){
  const q=at(i/10)
  move(p,q.x-p.x,q.z-p.z)
  assert.ok(dist(q,p)<.01,'Col·lisió a '+i/10+' m')
  assert.ok(wall(p).d>.31)
  for(const b of blocks)assert.ok(dist(p,b)>.265+b.r)
 }
})
test('Eixos transitables a peu, inclosos passos estrets i punts de retorn',()=>{
 let measured=0
 for(const [j,l] of sections.entries())for(const s of l){
  measured+=s.len
  for(let i=0;i<=Math.ceil(s.len/.24);i++){
   const k=i/Math.ceil(s.len/.24)
   const p={x:s.a.x+s.dx*k,z:s.a.z+s.dz*k}
   assert.ok(wall(p).d>=.3,'Mur a la via '+j)
   for(const b of blocks)assert.ok(dist(b,p)>b.r+.265,'Obstacle a la via '+j)
  }
 }
 assert.ok(total>18000&&Math.abs(total-measured)<2)
})
test('Vuit accessos al mapa, amb inici dins d’una galeria',()=>{
 assert.equal(doors.length,8)
 doors.forEach((p,i)=>{
  const o=portalPose(i)
  for(let j=0;j<20;j++)move(o,Math.sin(o.angle)*.12,-Math.cos(o.angle)*.12)
  assert.ok(dist(p,o)>2.1,'Accés '+i)
  assert.ok(locate(o).d<1.6)
 })
})
test('No es travessa un mur amb un fotograma llarg',()=>{
 const p=at(109)
 move(p,-Math.cos(p.angle)*9,-Math.sin(p.angle)*9)
 assert.ok(wall(p).d>.30&&dist(p,at(109))<1.4)
})
test('Tots els itineraris tenen continuïtat fins a la xarxa principal',()=>{
 const seen=new Set([0])
 let old=-1
 function touches(a,b){
  const u=(b.a.x-a.a.x),v=b.a.z-a.a.z
  const d=a.dx*b.dz-a.dz*b.dx
  if(d){
   const t=(u*b.dz-v*b.dx)/d,f=(u*a.dz-v*a.dx)/d
   if(t>=0&&t<=1&&f>=0&&f<=1)return true
  }
  return [a.a,a.b].some(p=>locate(p,[b]).d<.25)||[b.a,b.b].some(p=>locate(p,[a]).d<.25)
 }
 while(old!==seen.size){
  old=seen.size
  sections.forEach((row,i)=>{
   if(!seen.has(i))for(const j of seen)if(row.some(s=>sections[j].some(b=>touches(s,b)))){seen.add(i);break}
  })
 }
 assert.deepEqual(sections.map((_,i)=>i).filter(i=>!seen.has(i)),[])
})
