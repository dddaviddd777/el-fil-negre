// Compile an in-memory test entry only. No test hooks in the shipped game.
const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const source=fs.readFileSync('src/main.ts','utf8').replaceAll('requestAnimationFrame(frame)','void 0')
const code=buildSync({stdin:{contents:source+`
window.sceneTest=(range,mode,phase,lit=true)=>{
 p=at(682);angle=p.angle;pitch=-.128;light=lit
 const q=at(682+range)
 const echo={point:q,range,heading:angle+(mode==='ambush'?0:Math.PI),speed:mode==='chase'?3.45:0,phase,mode,peek:mode==='ambush'?1:0}
 figure.clear()
 for(let n=0;n<40;n++)figure.pose(echo,.035,p)
 world.torch.shadow.needsUpdate=true
 world.draw(p,angle,pitch,lit,0,1,1.565)
 const mesh=figure.actor.mesh
 mesh.computeBoundingBox()
 return {width:mesh.boundingBox.max.x-mesh.boundingBox.min.x,height:mesh.boundingBox.max.y,
  floor:mesh.boundingBox.min.y,tris:mesh.geometry.index.count/3,shadow:mesh.castShadow,solid:!mesh.material.transparent}
}
window.runTest=()=>{
 resetPresence()
 const draw=world.draw,events=[]
 const sound=audio.presence.bind(audio)
 audio.presence=(kind,v)=>{events.push(kind);sound(kind,v)}
 // Simulate the player's real stride and time, rendering only the decisive frame.
 world.draw=()=>{}
 for(let i=0;i<600;i++){
  const n=662+i*.075
  p=at(n);angle=p.angle;pitch=-.08
  if(i===100)found=1
  if(i===505)found=2
  keys.add('KeyW');update(.044)
 }
 keys.clear();world.draw=draw
 update(.044)
 const actor=!!figure.actor?.mesh.visible,active=!!audio.channel,mode=pursuit.mode
 show('home')
 const stopped=!audio.channel
 leaveSlot()
 return {actor,active,mode,stopped,events,cleared:!figure.actor?.mesh.visible&&!fear&&!audio.channel&&!audio.hushed}
}
`,loader:'ts',resolveDir:path.resolve('src')},bundle:true,format:'iife',write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[],mobile=process.argv.includes('touch')
 const p=await b.newPage(mobile?{isMobile:true,hasTouch:true,viewport:{width:393,height:852}}:{viewport:{width:1056,height:668}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(-1100))}})
 await p.route('http://game.test/**',r=>{
  const file=path.basename(new URL(r.request().url()).pathname)||'index.html'
  return file==='game.js'?r.fulfill({body:code,contentType:'application/javascript'}):r.fulfill({path:path.resolve('dist',file)})
 })
 await p.goto('http://game.test/index.html')
 await p.locator('#loader').waitFor({state:'hidden',timeout:45000})
 for(const id of ['dread','accept'])await p.locator('#'+id)[mobile?'tap':'click']()
 await p.locator('#walk').waitFor({state:'visible'})
 await p.keyboard.press('c')
 for(const [range,mode,phase] of [[3,'observe',0],[5,'ambush',0],[2,'chase',.32],[7,'observe',0]]){
  const r=await p.evaluate(args=>sceneTest(...args),[range,mode,phase])
  console.log(mode,range,r)
  assert.ok(r.shadow&&r.solid&&r.width<1&&r.height>1.3&&r.height<2&&Math.abs(r.floor)<.16&&r.tris<18000)
  if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,(mobile?'phone':'desk')+'-'+range+'.jpg'),quality:95})
 }
 const sim=await p.evaluate(()=>runTest())
 console.log(sim)
 assert.ok(sim.actor&&sim.cleared&&sim.stopped&&sim.active&&sim.events.includes('step'))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
