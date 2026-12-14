const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const {dist}=await import('../src/level.ts')
 const mobile=process.argv.includes('touch')
 const c=await b.newContext(mobile?{isMobile:true,hasTouch:true,viewport:{width:393,height:852}}:{viewport:{width:1180,height:755}})
 const p=await c.newPage()
 const error=[]
 p.on('console',e=>{if(e.type()==='error'){error.push(e.text().slice(-600));console.log(e.text().slice(-600))}});p.on('pageerror',e=>{error.push(e.message.slice(-300));console.log(e.message.slice(-300))})
 p.setDefaultTimeout(28000)
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:path.join(process.env.SHOTS||process.env.TEMP||require('os').tmpdir(), 'filnegre-')+(mobile?'mobile-':'pc-')+n+'.jpg',quality:92})}
 const key=k=>p.keyboard.press(k)
 const hit=k=>mobile?p.locator('#'+k).tap():p.locator('#'+k).click()
 const save=(id='v1')=>p.evaluate(id=>JSON.parse(localStorage.getItem('elfilnegre-'+id)),id)
 const hidden=async k=>assert.ok(await p.locator('#'+k).isHidden(),k+' visible')
 const visible=async k=>await p.locator('#'+k).waitFor({state:'visible'})
 const ready=async()=>await p.waitForSelector('#loader',{state:'hidden',timeout:60000})
 await p.goto(process.env.GAME_URL||pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname,'..','El-fil-negre.html'))).href)
 await ready()
 assert.ok((await p.textContent('#credit')).includes(require('../package.json').version))
 const pause=()=>mobile?hit('menu'):key('p')
 const delay=t=>p.waitForTimeout(t)
 const ride=()=>mobile?hit('interact'):key('r')
 const session=await c.newCDPSession(p)
 const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
 async function stick(y,x=0){
  const r=await p.locator('#stick').boundingBox(),a=r.x+r.width/2,b=r.y+r.height/2
  await send('touchStart',a,b);await send('touchMove',a+50*x,b-50*y)
 }
 const release=()=>send('touchEnd',0,0)
 await hit('start');await visible('walk')
 await shot('walk')
 if(mobile)await stick(1);else await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#interact').textContent.includes('Pujar al patinet'))
 if(mobile)await release();else await p.keyboard.up('w')
 await shot('parked')
 if(!mobile){
  await p.keyboard.down('ArrowLeft');await delay(60);await p.keyboard.up('ArrowLeft')
 }
 await ride();await p.waitForSelector('#walk.riding')
 await shot('rider')
 if(mobile){
  await hit('hide');await hidden('stick')
  await p.touchscreen.tap(194,310);await visible('stick')
 }else{
  await key('c');await hidden('hint');await hidden('interact')
  await key('c');await visible('hint');await visible('interact')
 }
 if(mobile)await stick(1);else await p.keyboard.down('w')
 await delay(1690);await shot('moving')
 if(mobile){await release();await stick(-1)}else{await p.keyboard.up('w');await p.keyboard.down('s')}
 await delay(830)
 if(mobile){await release();await p.setViewportSize({width:852,height:393});await shot('landscape')}
 else await p.keyboard.up('s')
 await pause()
 const active=await save()
 console.log('mounted',active.scooters.active,'travelled',active.passed,'position',active.p)
 assert.equal(active.scooters.active,0);assert.ok(active.passed>9)
 if(process.env.GAME_URL){
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offlineStatus').textContent.includes('Disponible'),null,{timeout:75000})
  await c.setOffline(true)
  console.log('Offline cache ready, resuming without network')
 }
 await p.reload();await ready();await hit('resume');await p.waitForSelector('#walk.riding')
 await ride();await p.waitForSelector('#walk:not(.riding)');await pause()
 const parked=await save();assert.equal(parked.scooters.active,-1)
 assert.notDeepEqual(parked.scooters.parked[0],active.scooters.parked[0])
 await p.reload();await ready();await hit('resume');await visible('walk')
 await shot('returned')
 assert.deepEqual((await save()).scooters.parked,parked.scooters.parked)
 await ride();await p.waitForSelector('#walk.riding');await pause()
 await hit('pilot');await visible('walk');await shot('pilot')
 await pause();await hit('leave');await hit('resume');await p.waitForSelector('#walk.riding')
 await pause();await hit('choose')
 const shortcut=p.getByRole('button',{name:/Trobar un patinet elèctric/})
 if(mobile)await shortcut.tap();else await shortcut.click()
 await visible('walk');await pause()
 const nearby=await save()
 assert.equal(nearby.scooters.active,-1)
 assert.ok(dist(nearby.p,nearby.scooters.parked[0])<3.4)
 assert.deepEqual(error,[])
 console.log(mobile?'touch':'desktop','scooter, braking, parking, boarding again, slots OK')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
