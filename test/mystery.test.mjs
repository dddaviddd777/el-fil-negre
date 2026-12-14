import test from 'node:test'
import assert from 'node:assert/strict'
import {Mystery} from '../src/mystery.ts'

test('Les sis permutacions es poden resoldre després de desar i recuperar la partida',()=>{
 const orders=new Set()
 for(let n=0;n<6;n++){
  let game=new Mystery((n+.5)/6)
  orders.add(game.order.join(''))
  for(const i of [7,5,5,6])game.record(i)
  assert.equal(game.count,3)
  assert.equal(game.cross(751,0),'well')
  assert.equal(game.enter(game.order),false)
  assert.equal(game.cross(738,5),undefined)
  assert.equal(game.cross(738,0),'loop')
  game=Mystery.load(JSON.parse(JSON.stringify(game.data)))
  assert.equal(game.split,true)
  assert.equal(game.enter([...game.order].reverse()),false)
  assert.equal(game.enter(game.order.slice(1)),false)
  assert.equal(game.enter(game.order),true)
  assert.equal(game.split,false)
  assert.equal(game.cross(737,1),undefined)
 }
 assert.equal(orders.size,6)
})
test('El pou deixa tornar a buscar una marca oblidada',()=>{
 const game=new Mystery()
 game.record(5);game.record(7);game.record(8)
 game.cross(750,0)
 assert.equal(game.cross(737,0),undefined)
 assert.equal(game.count,2)
 game.record(6)
 assert.equal(game.cross(738,0),undefined)
 game.cross(749,0)
 assert.equal(game.cross(738,0),'loop')
})
