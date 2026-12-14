const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const {at}=await import('../src/level.ts')
 const mobile=process.argv.includes('touch')
 const c=await b.newContext(mobile?{isMobile:true,hasTouch:true,viewport:{width:393,height:852}}:{viewport:{width:1180,height:755}})
 const p=await c.newPage()
 const error=[]
 p.on('console',e=>{if(e.type()==='error'){error.push(e.text().slice(-600));console.log(e.text().slice(-600))}});p.on('pageerror',e=>{error.push(e.message.slice(-300));console.log(e.message.slice(-300))})
 p.setDefaultTimeout(15500)
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:path.join(process.env.TEMP||require('os').tmpdir(), 'filnegre-')+(mobile?'mobile-':'pc-')+n+'.jpg',quality:92})}
 const key=k=>p.keyboard.press(k)
 const hit=k=>mobile?p.locator('#'+k).tap():p.locator('#'+k).click()
 const save=(id='v1')=>p.evaluate(id=>JSON.parse(localStorage.getItem('elfilnegre-'+id)),id)
 const hidden=async k=>assert.ok(await p.locator('#'+k).isHidden(),k+' visible')
 const visible=async k=>await p.locator('#'+k).waitFor({state:'visible'})
 const ready=async()=>await p.waitForSelector('#loader',{state:'hidden',timeout:30000})
 await p.goto(pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname,'..','El-fil-negre.html'))).href)
 await ready()

 const pause=()=>mobile?hit('menu'):key('p')

 const {unit}=await import('../src/depth.ts')
 const stats=[]
 const pace=async (k,m)=>{
  const result=await p.evaluate(({k,m})=>new Promise(resolve=>{
    let n=0,total=0,sim=0,last=0,slow=0
    const press=down=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'Key'+k}))
    const frame=t=>{
     if(last===0)press(true)
     else{
      const dt=(t-last)/1000
      total+=dt;sim+=Math.min(.09,dt);n++
      if(dt>.05)slow++
     }
     last=t
     if(sim*(k==='W'?3.7:1.72)>=m){
      press(false);resolve({m,n,seconds:total,fps:n/total,sim,slow});return
     }
     requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }),{k,m})
  console.log(k,result)
  stats.push(result)
 }
 const act=async exp=>{
  const label=await p.locator('#interact').textContent()
  console.log(label)
  assert.match(label,new RegExp(exp))
  await key('r')
 }
 await hit('expedition');await hit('accept');await visible('walk')
 await act('provisions')
 await p.keyboard.down('Shift')
 await pace('W',6.4);await act('Baixar');await p.waitForTimeout(1000)
 await pace('W',unit*15-.04)
 await p.keyboard.up('Shift');await pace('A',unit*7-.04)
 await act('quadern')
 await pace('D',unit*7-.04)
 await p.keyboard.down('Shift');await pace('W',unit*15-.04)
 await p.keyboard.up('Shift');await act('Pujar')
 await visible('popup');assert.match(await p.locator('#title').textContent(),/ha tornat/)
 assert.equal(await save('expedicio'),null)
 console.log('Expedition walked',stats.reduce((t,r)=>t+r.n,0)/stats.reduce((t,r)=>t+r.seconds,0))
 await shot('success');await hit('accept')
 for(const n of [35,36]){
  await hit('choose');await p.locator('#choices button').nth(n).click()
  await visible('walk');await visible('interact');await shot('museum-'+n);await key('r')
  await visible('description');assert.match(await p.locator('#kind').textContent(),/documentat/)
  await hit('accept');await pause()
 }
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
