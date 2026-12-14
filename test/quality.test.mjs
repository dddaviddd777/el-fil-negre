import test from 'node:test'
import assert from 'node:assert/strict'
import {Resolution} from '../src/quality.ts'

test('La resolució s’ajusta amb càrrega sostinguda i ignora pauses i oscil·lacions petites',()=>{
 const r=new Resolution()
 const simulate=(n,d)=>{for(let i=0;i<n;i++)r.sample(d)}
 simulate(120,.033);assert.equal(r.scale,1)
 simulate(10,4);assert.equal(r.scale,1)
 simulate(160,.05);assert.equal(r.scale,.64)
 simulate(120,.03);assert.equal(r.scale,.64)
 simulate(110,.016);assert.equal(r.scale,.64)
 simulate(2200,.016);assert.equal(r.scale,1)
})
