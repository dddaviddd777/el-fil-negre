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
   const cursor=async()=>{
    await p.waitForFunction(native=>{
     const hud=document.getElementById('walk'),view=document.getElementById('view')
     return !hud.hidden&&getComputedStyle(view).cursor==='none'&&
       (document.pointerLockElement===view)===native
    },native)
   }
   const lit=async on=>await p.waitForFunction(on=>document.getElementById('torch').getAttribute('aria-pressed')===String(on),on)
   if(!native)await p.addInitScript(()=>{HTMLCanvasElement.prototype.requestPointerLock=()=>Promise.reject(new Error('unsupported'))})
   await p.goto(pathToFileURL(path.resolve(process.env.GAME_FILE||path.join(__dirname,'..','El-fil-negre.html'))).href)
   await id('loader').waitFor({state:'hidden',timeout:30000})
   await hit('choose');await hit('start');await cursor();await visible('interact');await visible('hint')
   const a=await save()
   assert.match(await id('interact').textContent(),/\[R\]/)
   await shot('controls')
   for(const k of ['q','e']){
    await p.keyboard.down(k);await sleep(330);await visible('walk')
    await shot('lean-'+k);await p.keyboard.up(k);await sleep(300)
   }
   await key('Tab');await cursor();await scene();await cursor()
   await key('c');assert.ok(await id('hint').isHidden())
   assert.ok(await id('torch').isHidden());await cursor()
   await key('c');await visible('hint');await visible('torch')
   assert.equal(await id('beamWidth').count(),0)
   await key('f');await lit(false)
   await key('b');await p.mouse.click(565,364,{button:'right'});await lit(false)
   await key('f');await lit(true)
   await key('m');await visible('atlas')
   const stored=await save()
   assert.equal(stored.stance,0);assert.deepEqual(stored.p,a.p)
   assert.ok(!('narrow' in stored))
   await hit('back');await cursor()
   await key('t');await visible('kit');assert.match(await id('rightLean').textContent(),/E$/)
   await hit('accept');await cursor()
   await key('?');await visible('shortcuts');await shot('help')
   await hit('accept');await cursor()
   await key('r');await visible('description');await hit('accept');await cursor()
   await key('Space');await visible('description');await hit('accept');await cursor()
   await key('z');await key('p');assert.equal((await save()).stance,1)
   const beforeLook=await save()
   await hit('resume');await key('z');await cursor()
   console.log(native?'native':'fallback','lean, actions, cursor, lamp, map and help OK')
   await p.mouse.move(530,330,{steps:3});await p.mouse.move(740,300,{steps:6})
   await key('p');await visible('resume');const after=await save()
   assert.ok(Math.abs(after.angle-beforeLook.angle)>.06)
   await hit('resume');await cursor()
   await key('c');assert.ok(await id('hint').isHidden())
   await key('c');await visible('hint')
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
   await key('p');await visible('home')
   assert.equal(await p.evaluate(()=>document.pointerLockElement),null)
   await hit('lost');await cursor();assert.ok(await id('hint').isHidden())
   await key('Tab');await cursor();assert.ok(await id('map').isHidden())
   await key('c');await key('c');assert.ok(await id('hint').isHidden())
   assert.deepEqual(errors,[]);await c.close()
   console.log('Controls toggle, mouse look, six window sizes, blind mode OK')
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
