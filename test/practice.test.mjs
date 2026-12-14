import test from 'node:test'
import assert from 'node:assert/strict'
import {Practice} from '../src/practice.ts'
import {evidence} from '../src/pilot.ts'
import {Resolution} from '../src/quality.ts'

test('Pràctica amb ratolí. Cal apagar i encendre, deixar el cursor i recuperar la mirada',()=>{
 const l=new Practice()
 l.tick(1,1.3,-.17,false,false)
 l.light(true)
 assert.equal(l.next(false,false).count,2)
 l.light(false);l.light(true)
 assert.match(l.next(false,false).hint,/Tab/)
 l.tick(.5,0,0,true,false)
 l.opened=true
 assert.match(l.next(false,true).hint,/túnel/)
 l.tick(.5,0,0,false,false)
 assert.deepEqual(l.next(false,false),{total:7,count:7,hint:''})
})
test('Pràctica tàctil sense bloqueig del punter. El temps queda acotat a un minut',()=>{
 const l=new Practice()
 l.tick(59.75,2,.4,false,true)
 l.light(false);l.light(true)
 assert.match(l.next(true,false).hint,/motxilla/)
 assert.equal(l.left,.25);l.opened=true
 l.tick(1,0,0,false,true)
 assert.equal(l.left,0)
 assert.deepEqual(l.next(true,false),{total:6,count:6,hint:''})
})
test('Les quatre fites distingeixen les estimacions i les intervencions fictícies',()=>{
 for(const i of [5,6,7,8]){
  const rows=evidence(i)
  assert.deepEqual(rows.slice(0,2).map(([k])=>k),['Documentat','Estimat'])
  assert.ok(rows.every(([,v])=>v.length>15))
 }
 assert.match(evidence(7)[2][1],/placa/)
 assert.deepEqual(evidence(4),[])
})
test('El comptador descarta pauses i la resolució baixa si es manté per sota de 30 FPS',()=>{
 const quality=new Resolution()
 for(let n=0;n<60;n++)quality.sample(1/28)
 assert.equal(quality.fps,28)
 assert.ok(quality.scale<1)
 quality.reset()
 assert.equal(quality.fps,0)
})
