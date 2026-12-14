const {chromium}=require('playwright')
const path=require('node:path')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  for(const native of [true,false]){
   const c=await b.newContext({viewport:{width:1280,height:768}})
   const p=await c.newPage(),errors=[]
   p.setDefaultTimeout(11000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-600))})
   const id=k=>p.locator('#'+k)
   const hit=k=>id(k).click()
   const visible=k=>id(k).waitFor({state:'visible'})
   const key=k=>p.keyboard.press(k)
   const scene=()=>p.mouse.click(565,364)
   const sleep=t=>p.waitForTimeout(t)
   const shot=async n=>{
    if(!native||!process.env.SHOTS)return
    await sleep(180);await p.screenshot({path:path.join(process.env.SHOTS,n+'.jpg'),quality:92})
   }
   const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('elfilnegre-v1')))
   const cursor=async free=>{
    await p.waitForFunction(([free,native])=>{
     const hud=document.getElementById('walk')
     return !hud.hidden&&hud.classList.contains('free')===free&&
       (document.pointerLockElement?.id==='view')===(native&&!free)
    },[free,native])
   }
   const lit=async on=>await p.waitForFunction(on=>document.getElementById('torch').getAttribute('aria-pressed')===String(on),on)
   if(!native)await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('unsupported'))})
   await p.goto(pathToFileURL(path.resolve(process.env.GAME_FILE||path.join(__dirname,'..','El-fil-negre.html'))).href)
   await id('loader').waitFor({state:'hidden',timeout:30000})
   await hit('start');await cursor(false);await visible('interact');await visible('hint')
   const a=await save()
   assert.match(await id('interact').textContent(),/\[R\]/)
   await shot('controls')
   for(const k of ['q','e']){
    await p.keyboard.down(k);await sleep(330);await visible('walk')
    await shot('lean-'+k);await p.keyboard.up(k);await sleep(300)
   }
   await key('Tab');await cursor(true);await shot('cursor')
   await p.mouse.move(1279,2,{steps:5});await sleep(600)
   await hit('torch');await lit(false);await hit('torch');await lit(true)
   await hit('beamWidth');assert.equal(await id('beamWidth').getAttribute('aria-pressed'),'true')
   await hit('map');await visible('atlas')
   const stored=await save()
   assert.equal(stored.angle,a.angle);assert.equal(stored.pitch,a.pitch);assert.deepEqual(stored.p,a.p)
   await hit('back');await cursor(true)
   await hit('gear');await visible('kit');assert.match(await id('rightLean').textContent(),/E$/)
   await hit('accept');await cursor(true)
   await hit('help');await visible('shortcuts');await shot('help')
   await hit('accept');await cursor(true)
   await hit('interact');await visible('description');await hit('accept');await cursor(true)
   await scene();await cursor(false)
   await key('f');await lit(false);await key('f');await lit(true)
   await key('r');await visible('description');await hit('accept');await cursor(false)
   await key('Space');await visible('description');await hit('accept');await cursor(false)
   await key('?');await visible('shortcuts');await key('Escape');await cursor(false)
   console.log(native?'native':'fallback','lean, actions, cursor, lamp, map and help OK')
   await scene();await cursor(true);await key('Tab');await cursor(false)
   await p.mouse.move(402,330);await p.mouse.move(351,266,{steps:4})
   await key('p');await visible('resume');const after=await save()
   assert.ok(Math.abs(after.angle-a.angle)>.06)
   await hit('resume');await cursor(false)
   await key('h');assert.ok(await id('hint').isHidden())
   await key('h');await visible('hint')
   for(const [width,height] of [[960,620],[850,540],[1280,720],[720,590],[640,560],[460,700]]){
    await p.setViewportSize({width,height});await sleep(110)
    await shot('desk-'+width)
    const overlaps=await p.evaluate(()=>{
     const ids=['hint','interact','guide','mini','status','torch','menu']
     const issues=[]
     for(const [i,name] of ids.entries()){
      const a=document.getElementById(name).getBoundingClientRect()
      if(!a.width||a.left<0||a.right>innerWidth+.01||a.bottom>innerHeight+.01)issues.push(name+' outside')
      for(const other of ids.slice(i+1)){
       const z=document.getElementById(other).getBoundingClientRect()
       if(a.left<z.right&&a.right>z.left&&a.top<z.bottom&&a.bottom>z.top)issues.push([name,other])
      }
     }
     return issues
    })
    assert.deepEqual(overlaps,[],width+'px '+JSON.stringify(overlaps))
   }
   await key('Tab');await cursor(true);await hit('menu');await visible('home')
   await hit('lost');await cursor(false);assert.ok(await id('hint').isHidden())
   await key('Tab');await cursor(true);await visible('torch');assert.ok(await id('map').isHidden())
   await key('Tab');await cursor(false);assert.ok(await id('hint').isHidden())
   assert.deepEqual(errors,[]);await c.close()
   console.log('Cursor toggle, mouse look, six window sizes, blind mode OK')
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
