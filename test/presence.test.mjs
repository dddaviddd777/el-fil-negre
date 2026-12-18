import test from 'node:test'
import assert from 'node:assert/strict'
import {at,blocks,dist,doors,sections,on,yaw,routeLine,wall} from '../src/level.ts'
import {throats,walk} from '../src/explore.ts'
import {Mimic,Presence} from '../src/presence.ts'
import {relics} from '../src/depth.ts'
import {Pursuit} from '../src/pursuit.ts'
import {ahead,clearLine,passable,refuge,route,soundPath} from '../src/stalking.ts'

const player=(n=682)=>({p:at(n),angle:at(n).angle,pitch:-.08,ds:0,lit:true,rate:1,found:0,history:Array.from({length:18},(_,i)=>at(n-18+i))})
const fixed=()=>.5
test('La imitació respecta un ritme irregular i afegeix una única passa en aturar-se',()=>{
 const m=new Mimic(),received=[]
 for(let i=0;i<500;i++){
  const t=i/100
  if([0,44,74,130].includes(i))m.remember(t,'step')
  if(i===57)m.remember(t,'click')
  const s=m.sample(t)
  if(s)received.push([i,s])
 }
 assert.deepEqual(received.map(r=>r[1]),['step','step','click','step','step','step'])
 for(const [i,t] of [31,75,88,105,161,217].entries())assert.ok(Math.abs(received[i][0]-t)<=1)
 m.remember(8,'step');m.clear();assert.equal(m.sample(10),undefined)
})
test('Freqüència graduable, sense cap fenomen als refugis',()=>{
 const results=[]
 for(const rate of [.62,1,1.65]){
  const game=new Presence(),s=player()
  for(let i=0;i<7200;i++)game.update(1/30,.05,s.angle,true,s.history,s.p,rate,fixed)
  results.push(game.data.count)
  for(const p of [...doors,...throats.map(v=>v.p)]){
   game.data.wait=-1;assert.equal(game.update(.05,0,0,false,[],p,rate),undefined)
   assert.ok(refuge(p))
  }
 }
 assert.ok(results[0]<results[1]&&results[1]<results[2])
})
test('El so de darrere el revolt arriba per la boca de la galeria. El cos no travessa blocs ni passos baixos',()=>{
 const a=at(700),b=ahead(a,a.angle,11)
 assert.ok(!clearLine(a,b))
 const line=route(a,b),acoustic=soundPath(a,line)
 assert.ok(line.length>=2&&acoustic.bends>.65&&acoustic.range>dist(a,b))
 assert.ok(Math.cos(acoustic.bearing-a.angle)>.94)
 for(const q of [...blocks,...throats.map(t=>t.p)]){
  assert.ok(!passable(q))
  assert.deepEqual(route(q,q),[])
 }
 const p={...a}
 for(const q of line){
  walk(p,q.x-p.x,q.z-p.z,0);assert.ok(dist(p,q)<.06)
 }
})
test('Espera fora del camp visual, el jugador pot passar-hi corrent sense travessar el cos',()=>{
 for(const hz of [12,30,60]){
  const npc=new Pursuit(),s=player(699),dt=1/hz
  s.found=2
  let first=true,nearest=Infinity,old,contact=false
  for(let i=0;i<hz*9;i++){
   const prev={...s.p},pos=at(699+i*3.7*dt)
   s.angle=pos.angle
   const gap=dist(pos,s.p),scale=Math.min(1,3.7*dt/(gap||1))
   walk(s.p,(pos.x-s.p.x)*scale,(pos.z-s.p.z)*scale,0)
   npc.separate(s.p,prev,0);s.ds=dist(s.p,prev)
   const e=npc.update(dt,s,fixed)
   if(e){
    if(first){
     assert.equal(e.mode,'ambush');assert.ok(!clearLine(s.p,e.point));first=false
    }
    assert.ok(passable(e.point))
    if(old)assert.ok(dist(old,e.point)<=dt*3.5+.001)
    old=e.point
    nearest=Math.min(nearest,dist(s.p,e.point))
    contact||=e.close
   }
  }
  assert.ok(!first&&contact&&nearest>=.75,'distància '+nearest)
  assert.ok(dist(s.p,at(699))>9)
 }
})
test('Segueix, imita, accelera, perd la pista i busca al darrer punt conegut',()=>{
 const npc=new Pursuit(),s=player()
 npc.reset(0,false)
 const modes=new Set()
 let fleeing=false,start=0
 for(let i=0;i<450;i++){
  const e=npc.update(.04,s,fixed)
  if(!e)break
  modes.add(e.mode)
  if(e.mode==='chase'&&!fleeing){fleeing=true;start=i}
  if(fleeing){
   s.p=at(682+(i-start)*.148);s.angle=s.p.angle;s.ds=.148
   if(i>start+20)s.lit=false
  }
  if(modes.has('search'))break
 }
 for(const name of ['follow','imitate','approach','chase','search'])assert.ok(modes.has(name),name)
})
test('Una sortida talla la persecució i el reinici no conserva l’episodi anterior',()=>{
 const npc=new Pursuit(),s=player()
 npc.reset(0);assert.ok(npc.update(.05,s,fixed))
 assert.equal(npc.update(.05,{...s,p:doors[2]},fixed),undefined)
 assert.equal(npc.point,undefined)
 npc.reset()
 for(let n=0;n<100;n++)assert.equal(npc.update(.09,s,fixed),undefined)
})
test('Simulació dels 73 sectors a diferents velocitats, angles, llum i freqüències',()=>{
 let frames=0,activeFrames=0
 for(const [i,road] of sections.entries()){
  const npc=new Pursuit(),s=player()
  const seg=road.reduce((a,b)=>a.len>b.len?a:b)
  s.history=[];s.rate=[.62,1,1.65][i%3]
  const dt=1/[15,30,60][i%3],steps=12/dt
  npc.reset(3,false)
  for(let j=0;j<steps;j++){
   const distance=Math.min(seg.len-.01,j*dt*(i%2?3.7:1.72))
   const q=routeLine(seg,distance,distance+.001)[0]??on(seg,distance)
   s.angle=yaw(seg.a,seg.b)+(j>steps*.75?Math.PI:0)
   s.ds=j?dist(s.p,q):0;s.p=q;s.lit=j%96>40
   const e=npc.update(dt,s,fixed)
   if(!s.history.length||dist(s.history.at(-1),q)>.92)s.history.push(q)
   if(e){
    assert.ok(passable(e.point)&&wall(e.point).d>=.3)
    assert.ok([e.heading,e.phase,e.bends,e.range,e.bearing,e.speed].every(Number.isFinite))
    activeFrames++
   }
   frames++
  }
 }
 console.log({frames,activeFrames});assert.ok(activeFrames>500)
})
test('81 trajectes des de l’entrada fins a la gravadora sense travessar la criatura ni quedar bloquejat',()=>{
 let seed=17,completed=0,nearest=Infinity,contacts=0,frames=0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const hz of [15,30,60])for(const rate of [.62,1,1.65])for(const speed of [1.06,1.72,3.7])for(let n=0;n<3;n++){
  const npc=new Pursuit(),dt=1/hz,p=at(662),history=[{...p}]
  let along=662,found=0
  for(let i=0;i<120*hz&&found<relics.length;i++){
   const prev={...p},next=at(along+.25),angle=yaw(p,next)
   walk(p,speed*dt*Math.sin(angle),-speed*dt*Math.cos(angle),0)
   npc.separate(p,prev,0)
   along+=Math.max(0,.25-dist(p,next))
   const lit=n===0||n===1&&i%360<120
   const e=npc.update(dt,{p,angle,found,history,lit,ds:dist(p,prev),pitch:-.05,rate},random)
   frames++
   if(e){
    nearest=Math.min(nearest,dist(e.point,p))
    assert.ok(passable(e.point));contacts+=Number(e.close)
   }
   if(dist(p,history.at(-1))>.92)history.push({...p})
   if(dist(relics[found].p,p)<1)found++
  }
  assert.equal(found,relics.length,JSON.stringify({hz,rate,speed,n,along}))
  completed++
 }
 console.log({completed,frames,contacts,nearest})
 assert.ok(nearest>.78&&contacts>0)
})
