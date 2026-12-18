// Listen to the actual Web Audio graph without playing through the speakers.
const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const code=buildSync({entryPoints:['src/sound.ts'],bundle:true,format:'iife',globalName:'Engine',write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage()
  await p.addScriptTag({content:code})
  const result=await p.evaluate(async()=>{
   async function render({kind='step',range=4,bends=0,side=1,level=1,stop=false,quiet=false}){
    let seed=1717,clock=0
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const ctx=new OfflineAudioContext(2,44100*3,44100)
    const preset=new Proxy(ctx,{get(o,k){
     if(k==='currentTime')return clock
     if(k==='resume')return ()=>Promise.resolve()
     // Silence only the permanent bed for these isolated sound checks.
     if(!clock&&(k==='createOscillator'||k==='createBufferSource'))return ()=>{
      const n=o[k]();n.start=()=>{};return n
     }
     return typeof o[k]==='function'?o[k].bind(o):o[k]
    }})
    window.AudioContext=function(){return preset}
    const s=new Engine.Sound()
    s.init();s.volume(.55)
    clock=.12
    s.trail({range,bends,bearing:side*Math.PI/2},0)
    clock=.48
    s.presence(kind,level)
    if(stop)s.stopPresence()
    if(quiet)s.hush(true)
    const wav=await ctx.startRendering()
    let peak=0
    const energy=[0,1].map(side=>{
     let sum=0
     for(const sample of wav.getChannelData(side)){
      peak=Math.max(peak,Math.abs(sample));sum+=sample*sample
     }
     return sum
    })
    return {peak,left:energy[0],right:energy[1],power:energy[0]+energy[1]}
   }
   const out={}
   for(const kind of ['step','grit','click','splash','breath','scrape'])out[kind]=await render({kind})
   out.distant=await render({range:14})
   out.corner=await render({bends:1.55})
   out.left=await render({side:-1})
   out.muted=await render({level:0})
   out.stopped=await render({kind:'breath',stop:true})
   out.hush=await render({kind:'step',quiet:true})
   return out
  })
  console.table(result)
  for(const [key,r] of Object.entries(result)){
   if(['muted','stopped'].includes(key))assert.equal(r.peak,0)
   else assert.ok(r.peak>0&&r.peak<.85,key)
  }
  assert.ok(result.step.right>result.step.left&&result.left.left>result.left.right)
  assert.ok(result.step.power>result.corner.power&&result.step.power>result.distant.power)
  assert.notEqual(result.splash.power,result.step.power)
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
