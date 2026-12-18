import test from 'node:test'
import assert from 'node:assert/strict'
import {dist,at,sections,routeLine,wall,zone,yaw} from '../src/level.ts'
import {Discovery} from '../src/discovery.ts'
import {walk} from '../src/explore.ts'
import {cells,Depth,grid,unit,neighbours,code,tile,moveBelow,gates,heading} from '../src/depth.ts'
import {Pursuit,acousticPath} from '../src/pursuit.ts'
test('Dos pous i tota la xarxa inferior accessibles, amb bloqueig de totes les parets',()=>{
 const reached=new Set(),pending=[0]
 let walls=0,links=0
 while(pending.length){
  const k=pending.pop()
  if(reached.has(k))continue
  reached.add(k)
  const {p,i,j}=cells.get(k)
  assert.equal(tile(p),k)
  for(const [x,y] of neighbours){
   const q=grid(i+x,j+y),a={...p}
   moveBelow(a,q.x-p.x,q.z-p.z)
   if(cells.has(code(i+x,j+y))){
    assert.ok(dist(a,q)<1e-6);pending.push(tile(q));links++
   }else{assert.ok(dist(a,p)<unit*.5);walls++}
  }
 }
 assert.equal(reached.size,cells.size)
 for(const p of gates)assert.ok(reached.has(tile(p)))
 console.log({trams:reached.size,connexions:links/2,parets:walls})
})
test('El descobriment d’un pis és independent de l’altre i es recupera amb banderoles',()=>{
 const top=new Discovery(),d=new Depth()
 top.visit(gates[0]);const a=top.serialize()
 d.below=true;d.pins.push(grid(0,4))
 for(let i=0;i<31;i++)d.visit(grid(0,i))
 const restored=Depth.load(JSON.parse(JSON.stringify(d.save())))
 assert.deepEqual(restored.save(),d.save());assert.equal(restored.known.size,31)
 assert.deepEqual(a,top.serialize())
})
test('Un gir desplaça la font a la cantonada i un salt de posició trenca la propagació',()=>{
 const path=Array.from({length:6},(_,i)=>({x:5-i,z:-2})).concat([{x:0,z:-1}])
 const e=acousticPath({x:0,z:0},path,6)
 assert.equal(e.bearing,0);assert.ok(e.bends>1.3);assert.equal(e.range,6)
 assert.equal(acousticPath({x:9,z:9},path,6),undefined)
})
test('La figura s’acosta i recula físicament sota un feix sostingut',()=>{
 const path=Array.from({length:20},(_,i)=>at(662+i)),p=at(682),npc=new Pursuit()
 npc.reset(0)
 const move=(angle=p.angle,lit=false)=>npc.update(.05,{p,angle,lit,pitch:0,ds:0,history:path,rate:1,found:0},()=>.5)
 const first=move();assert.ok(first)
 for(let i=0;i<20;i++)move()
 const q=move();assert.ok(q.range<first.range-1.6)
 for(let i=0;i<28;i++)assert.equal(move(yaw(p,q.point),true).mode,'observe')
 for(let i=0;i<48;i++)assert.ok(move(yaw(p,q.point),true))
 assert.equal(npc.mode,'withdraw')
 assert.ok(dist(p,npc.point)>q.range)
})
test('Auditoria de cada sector amb moviment, topònims, col·lisions i restauració del plànol',()=>{
 const now=performance.now(),chart=new Discovery(),zones=new Set()
 let samples=0,metres=0,min=Infinity
 for(const [i,list] of sections.entries()){
  assert.ok(list.length)
  for(const s of list){
   metres+=s.len
   const path=routeLine(s)
   for(let n=1;n<path.length;n++){
    const a=path[n-1],b=path[n],steps=Math.ceil(dist(a,b)/.24)
    const p={...a}
    for(let k=0;k<=steps;k++){
     const q={x:a.x+(b.x-a.x)*k/steps,z:a.z+(b.z-a.z)*k/steps}
     walk(p,q.x-p.x,q.z-p.z,2)
     assert.ok(dist(q,p)<.01,'sector '+i+' tram '+s.run+' mostra '+k)
     min=Math.min(min,wall(q).d);zones.add(zone(p));chart.visit(p);samples++
    }
   }
  }
 }
 assert.equal(sections.length,73);assert.ok(min>.3)
 assert.ok(Math.abs(Discovery.load(chart.serialize()).distance-chart.distance)<.01)
 console.log({sectors:sections.length,zones:zones.size,metres,samples,min,ms:performance.now()-now})
})

test('Els dos miradors apunten als monuments i les bases de pedra impedeixen travessar-los',async()=>{
 const {exhibitView,museum}=await import('../src/depth.ts')
 for(const {p} of museum){
  const eye=exhibitView(p),c=Math.cos(p.angle),s=Math.sin(p.angle)
  assert.ok(wall(eye).d>.5&&dist(p,eye)<2.65)
  const target={x:p.x+.86*c,z:p.z+.86*s}
  assert.equal(eye.angle,yaw(eye,target))
  const q={...p}
  walk(q,c*.91,s*.91,0);assert.ok(dist(p,q)<.33)
 }
})
