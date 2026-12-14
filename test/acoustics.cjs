const {chromium}=require('playwright'),fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const read=s=>fs.readFileSync(require('path').join(__dirname,'..','src',s),'utf8')
function toJS(s){return ts.transpile(s.replace(/^import [^\n]+/gm,'').replaceAll('export ',''),{target:ts.ScriptTarget.ES2022})}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const tails={}
 for(const v of ['quarry','well','bone','dry','mute']){
 const p=await b.newPage()
 const js=read('footfalls.ts')+'\n'+read('sound.ts')
 await p.addScriptTag({content:'{'+toJS(js)+';window.Snd=Sound;}\n'})
 const data=await p.evaluate(async ({v})=>{
 const rate=22050,n=rate*6,ctx=new OfflineAudioContext(2,n,rate)
 let clock=0,seed=196
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const preset=new Proxy(ctx,{get(o,k){
 if(k==='currentTime')return clock
 if(k==='resume')return ()=>Promise.resolve()
 if((k==='createOscillator'||k==='createBufferSource')&&!clock)return (...args)=>{const a=o[k](...args);a.start=()=>{};return a}
 const prop=o[k]
 return typeof prop==='function'?prop.bind(o):prop
 }})
 window.AudioContext=function(){return preset}
 const a=new Snd();a.init();a.volume(.55)
 a.nextPool=a.nextRoom=6
 a.place(0,1,v==='well'?1:0,v==='quarry'?1:0,0,.7,v==='dry'?0:.65)
 for(let i=0;i<4;i++){
   clock=.32+.45*i
   a.step('dirt',v==='mute'?0:.35,1.32)
 }
 const audio=await ctx.startRendering()
 let peak=0,power=0,tail=0
 for(const out of [audio.getChannelData(0),audio.getChannelData(1)]){
  for(let i=0;i<out.length;i++){
   peak=Math.max(peak,Math.abs(out[i]));power+=out[i]**2
   if(i>2.12*rate)tail+=out[i]**2
  }
 }
 return {peak,power,tail}
 },{v})
 console.log(v,data)
 if(v==='mute')assert.equal(data.peak,0)
 else {assert.ok(data.peak>0&&data.peak<1);assert.ok(data.power>0)}
 tails[v]=data.tail
 await p.close()
 }
 assert.ok(tails.well>tails.quarry&&tails.quarry>tails.bone&&tails.bone>tails.dry)
 }finally{await b.close()}
})()
