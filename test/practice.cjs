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
 p.setDefaultTimeout(35000)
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


 const choose=async i=>{await hit('choose');await p.locator('#choices button').nth(i).click()}
 const delay=ms=>p.waitForTimeout(ms)
 await hit('start');await visible('walk')
 await key('j');await p.locator('#book button').first().click();await p.fill('#notes','Torno pel pou.');await hit('keepNotes')
 await key('k');await delay(400);await key('m');await hit('pin');await hit('back');await pause()
 const initial=await save()
 assert.equal(initial.field.photos.length,1);assert.equal(initial.survey.pins.length,1)
 await hit('practice');await visible('lesson');await shot('practice')
 if(mobile){
  const session=await c.newCDPSession(p)
  async function drag(x,y,endX,endY,ms){
   const send=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
   await send('touchStart',x,y);await send('touchMove',endX,endY);await delay(ms);await send('touchEnd',endX,endY)
  }
  const rect=await p.locator('#stick').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2
  await drag(x,y,x,y-54,2650);await drag(192,400,303,397,570)
  await hit('torch');await hit('torch')
 }else{
  await p.keyboard.down('w');await delay(2300);await p.keyboard.up('w')
  await p.mouse.move(455,420);await p.mouse.move(670,435,{steps:4})
  await key('f');await key('f');await key('Tab')
 }
 await delay(310)
 console.log('Practice',await p.textContent('#instruction'))
 await hit('gear');await visible('kit');await hit('accept')
 if(!mobile)await p.mouse.click(560,427)
 await delay(880);console.log(await p.textContent('#instruction'),await p.textContent('#kind'))
 await visible('description');assert.match(await p.textContent('#title'),/Pràctica acabada/)
 assert.match(await p.textContent('#description'),/Ja controles/);await hit('accept')
 await hit('start');await visible('confirmReset');await hit('accept')
 await choose(13);await visible('interact');await key('r');await delay(530);await key('g');await visible('description')
 await hit('accept')
 await p.reload();await ready();await visible('resume')
 const end=await save()
 assert.equal(end.surfaced,true)
 const discovered=Buffer.from(initial.survey.bits,'base64'),restored=Buffer.from(end.survey.bits,'base64')
 assert.ok(discovered.some(Boolean))
 assert.ok(discovered.every((byte,i)=>(byte&restored[i])===byte))
 assert.ok(initial.seen.every(id=>end.seen.includes(id)))
 assert.equal(end.field.notes,initial.field.notes);assert.equal(end.field.notes,'Torno pel pou.')
 assert.equal(end.field.photos[0],initial.field.photos[0]);assert.deepEqual(end.survey.pins,initial.survey.pins)
 await hit('resume');await pause();assert.equal((await save()).surfaced,false)
 await hit('start');await hit('erase');await pause()
 const cleared=await save();assert.equal(cleared.field.photos.length,0);assert.equal(cleared.survey.pins.length,0)
 console.log(mobile?'Touch':'Desktop','practice, notes, photo, marker, virtual exit, reload, descend, reset OK')
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
