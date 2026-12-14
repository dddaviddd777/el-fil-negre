const {chromium}=require('playwright'),fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict')
const read=s=>fs.readFileSync(require('path').join(__dirname,'..','src',s),'utf8')
function toJS(s){return ts.transpile(s.replace(/^import [^\n]+/gm,'').replaceAll('export ',''),{target:ts.ScriptTarget.ES2022})}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 const js=read('footfalls.ts')+'\n'+read('sound.ts')
 await p.addScriptTag({content:'{'+toJS(js)+';window.Snd=Sound;}\n'})
 const data=await p.evaluate(async ()=>{
 const rate=22050,n=rate*8,ctx=new OfflineAudioContext(2,n,rate)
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
 const a=new Snd();a.init();a.volume(1)
 const ride=(t0,seconds,velocity,throttle,water=0)=>{
  for(let i=0;i<60*seconds;i++){
   clock=t0+i/60
   a.ride(velocity(i/60),throttle,water)
  }
 }
 const max=24/3.6
 ride(.1,2.4,t=>Math.min(max,t*4.8),1)
 ride(2.5,1.7,t=>Math.max(0,max-4.15*t),0)
 ride(4.5,2,t=>Math.min(max/2,4.8*t),1,.095)
 ride(6.5,.4,t=>Math.max(0,max/2-10.4*t),-1,.095)
 const result=await ctx.startRendering()
 const out=result.getChannelData(0)
 const rms=(start,end)=>{
  let sum=0,n=0
  for(const sample of out.subarray(start*rate,end*rate)){sum+=sample**2;n++}
  return Math.sqrt(sum/n)
 }
 let peak=0
 for(const x of out)peak=Math.max(peak,Math.abs(x))
 const samples=Array.from(out,s=>Math.round(s*28000/peak))
 const stats={peak,accel:rms(.6,1),steady:rms(1.95,2.45),coast:rms(2.93,3.13),wet:rms(5.65,6.35),brake:rms(6.57,6.75),rest:rms(7.5,8)}
 return {stats,samples,rate}
 })
 const {stats,samples,rate}=data
 console.log(stats)
 assert.ok(stats.peak<.04&&stats.peak>.001)
 assert.ok(stats.accel>stats.steady*2)
 assert.ok(stats.coast<stats.steady*.4)
 assert.ok(stats.wet>stats.steady)
 assert.ok(stats.rest<1e-6)
 if(process.env.MOTOR_SAMPLE){
  const n=samples.length*2,wav=Buffer.alloc(n+44)
  wav.write('RIFF');wav.writeUInt32LE(n+36,4);wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22)
  wav.writeUInt32LE(rate,24);wav.writeUInt32LE(2*rate,28)
  wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(n,40)
  samples.forEach((v,i)=>wav.writeInt16LE(v,44+i*2))
  fs.writeFileSync(process.env.MOTOR_SAMPLE,wav)
 }
 }finally{await b.close()}
})()
