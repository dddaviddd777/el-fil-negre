const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const mobile=process.argv.includes('touch')
 const c=await b.newContext(mobile?{isMobile:true,hasTouch:true,viewport:{width:393,height:852}}:{viewport:{width:1180,height:755}})
 const p=await c.newPage()
 const error=[]
 p.on('console',e=>{if(e.type()==='error'){error.push(e.text().slice(-600));console.log(e.text().slice(-600))}});p.on('pageerror',e=>{error.push(e.message.slice(-300));console.log(e.message.slice(-300))})
 p.setDefaultTimeout(35000)
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:path.join(process.env.SHOTS||process.env.TEMP||require('os').tmpdir(), 'filnegre-')+(mobile?'mobile-':'pc-')+n+'.jpg',quality:92})}
 const key=k=>p.keyboard.press(k)
 const hit=k=>mobile?p.locator('#'+k).tap():p.locator('#'+k).click()
 const save=(id='v1')=>p.evaluate(id=>JSON.parse(localStorage.getItem('elfilnegre-'+id)),id)
 const hidden=async k=>assert.ok(await p.locator('#'+k).isHidden(),k+' visible')
 const visible=async k=>await p.locator('#'+k).waitFor({state:'visible'})
 const ready=async()=>await p.waitForSelector('#loader',{state:'hidden',timeout:30000})

 await p.goto(process.env.GAME_URL||pathToFileURL(path.resolve(process.env.GAME_FILE || path.join(__dirname,'..','El-fil-negre.html'))).href)
 await ready()

 const pause=()=>mobile?hit('menu'):key('p')


 const choose=async i=>{await hit('choose');await p.locator('#choices button').nth(i)[mobile?'tap':'click']()}
 const delay=ms=>p.waitForTimeout(ms)
 const menu=async()=>{
  await visible('cover')
  assert.deepEqual(await p.locator('#modes button:visible b').allTextContents(),['Perdre’m a les fosques','La presència','Visita de l’ossari'])
  assert.equal(await p.locator('#practice,#expedition,#story,#riddle,#brief,#lesson').count(),0)
  assert.ok((await p.textContent('#credit')).includes(require('../package.json').version))
  await hidden('start')
 }
 await menu()
 await shot('menu')
 await hit('choose');await hit('fullPlan');await visible('paper');await hit('back');await menu()
 await hit('settings');await visible('options');await hit('accept');await menu()
 await hit('lost');await visible('walk')
 for(const k of ['mini','status','tip','map','hint'])await hidden(k)
 await pause();const lost=await save('lost')
 await hit('leave');await menu()
 await hit('dread');await visible('description')
 assert.equal(await p.textContent('#title'),'La presència')
 await hit('accept');await visible('walk');await pause()
 const fear=await save('presencia')
 await hit('leave');await menu()
 await hit('pilot');await visible('walk');await visible('guide')
 await pause();const pilot=await save('ossari')
 await hit('leave');await menu()
 console.log('Three modes, blind HUD, intro, atlas and settings OK')
 if(process.env.GAME_URL){
  await p.waitForFunction(()=>navigator.serviceWorker.controller&&document.querySelector('#offlineStatus').textContent.includes('Disponible'),null,{timeout:75000})
  await c.setOffline(true)
 }
 await hit('choose');await hit('start');await visible('walk')
 await key('j');await p.locator('#book button').first()[mobile?'tap':'click']();await p.fill('#notes','Torno pel pou.');await hit('keepNotes')
 await key('k');await delay(400);await key('m');await hit('pin');await hit('back');await pause()
 const initial=await save()
 assert.equal(initial.field.photos.length,1);assert.equal(initial.survey.pins.length,1)
 for(const id of ['expedicio','misteri']){
  // Simulate an in-app update begun inside a retired mode with a valid old save.
  await p.evaluate(id=>{
   const name='elfilnegre-'+id
   localStorage.setItem(name,localStorage.getItem('elfilnegre-v1'))
   sessionStorage.setItem('elfilnegre-return',name)
  },id)
  const before=await save(id)
  await p.reload();await ready();await menu();await visible('resume')
  await hit('resume');await visible('walk');await pause()
  assert.deepEqual(await save(id),before)
 }
 for(const [id,slot,record] of [['lost','lost',lost],['dread','presencia',fear],['pilot','ossari',pilot]]){
  await hit(id);await visible('walk');await pause()
  assert.deepEqual((await save(slot)).p,record.p)
  await hit('leave');await menu()
 }
 console.log('Retired slots ignored and preserved, active games resumed')
 await hit('choose');await hit('start');await visible('confirmReset');await hit('accept')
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
 await hit('choose');await hit('start');await hit('erase');await pause()
 const cleared=await save();assert.equal(cleared.field.photos.length,0);assert.equal(cleared.survey.pins.length,0)
 console.log(mobile?'Touch':'Desktop','menu, notes, photo, marker, virtual exit, reload, descend, reset OK')
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
