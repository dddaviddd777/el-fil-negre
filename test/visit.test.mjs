import test from 'node:test'
import assert from 'node:assert/strict'
import {evidence} from '../src/pilot.ts'
import {Resolution} from '../src/quality.ts'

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
