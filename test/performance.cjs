const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const {at}=await import('../src/level.ts')
 const mobile=process.argv.includes('touch')
 const c=await b.newContext(mobile?{isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:393,height:852}}:{viewport:{width:1180,height:755}})
 const p=await c.newPage()
 const error=[]
 p.on('console',e=>{if(e.type()==='error'){error.push(e.text().slice(-600));console.log(e.text().slice(-600))}});p.on('pageerror',e=>{error.push(e.message.slice(-300));console.log(e.message.slice(-300))})
 p.setDefaultTimeout(40000)
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:path.join(process.env.TEMP||require('os').tmpdir(), 'filnegre-')+(mobile?'mobile-':'pc-')+n+'.jpg',quality:92})}
 const key=k=>p.keyboard.press(k)
 const hit=k=>mobile?p.locator('#'+k).tap():p.locator('#'+k).click()
 const save=(id='v1')=>p.evaluate(id=>JSON.parse(localStorage.getItem('elfilnegre-'+id)),id)
 const hidden=async k=>assert.ok(await p.locator('#'+k).isHidden(),k+' visible')
 const visible=async k=>await p.locator('#'+k).waitFor({state:'visible'})
 const ready=async()=>await p.waitForSelector('#loader',{state:'hidden',timeout:30000})
 await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=function(){return Promise.reject()}})
 await p.goto(pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname,'..','El-fil-negre.html'))).href)
 await ready()

 const pause=()=>mobile?hit('menu'):key('p')


 const renderer=await p.evaluate(()=>{
  const g=document.getElementById('view').getContext('webgl2')
  const ext=g.getExtension('WEBGL_debug_renderer_info')
  return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)
 })
 console.log('Render',renderer)
 for(const i of [5,6,8]){
  await hit('choose')
  const point=p.locator('#choices button').nth(i+1)
  await (mobile?point.tap():point.click())
  await visible('walk')
  if(mobile&&i===6)await p.setViewportSize({width:852,height:393})
  if(mobile&&i===8)await p.setViewportSize({width:393,height:852})
  await p.waitForTimeout(4200)
  const measure=async()=>p.evaluate(async()=>{
    const initial=performance.now()
    const canvas=document.getElementById('view'),times=[]
    const next=()=>new Promise(ok=>requestAnimationFrame(ok))
    let start=await next(),t=start
    do{
     const time=await next()
     times.push(time-t);t=time
    }while(t-start<4200)
    if(!canvas.width||!canvas.height||performance.now()<=initial)throw Error('Missing canvas')
    return {fps:+(1000*times.length/(t-start)).toFixed(1),frames:times.length,ms:Math.round(t-start),size:[canvas.width,canvas.height]}
  })
  const data=await measure()
  // Exercise moving shadows and water with a complete camera turn.
  await p.keyboard.down('ArrowRight')
  const moving=await measure()
  await p.keyboard.up('ArrowRight')
  await pause();const note=await save()
  assert.equal(note.light,true)
  console.log('point',i,JSON.stringify(data))
  console.log('turn',i,JSON.stringify(moving))
  assert.ok(data.frames>0&&moving.frames>0)
  if(mobile)assert.equal(data.size[0]>data.size[1],i===6)
 }
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
