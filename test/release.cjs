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

 const test=async (id,partial,button)=>{
  await hit('leave')
  await p.evaluate(({id,partial})=>{
   const k='elfilnegre-'+id,slot=JSON.parse(localStorage.getItem(k))
   Object.assign(slot,partial)
   localStorage.setItem(k,JSON.stringify(slot))
  },{id,partial})
  await hit(button);await visible('walk');await p.waitForTimeout(430)
 }
 const noHUD=async()=>{
  await visible('walk')
  for(const id of ['meter','status','road','guide','hint','dot','mini','compass','map','tip'])await hidden(id)
  if(mobile){
   for(const id of ['interact','stick','menu','gear','torch'])await visible(id)
   assert.equal(await p.textContent('#interact'),'Acció')
  }else{
   const overlays=await p.locator('#walk > :not(#veil):visible').evaluateAll(nodes=>nodes.map(el=>el.id||el.className))
   assert.deepEqual(overlays,[])
  }
 }
 const action=async(k='r')=>{await noHUD();await (mobile?hit('interact'):key(k))}
 await shot('menu')
 await hit('choose');await hit('start');await visible('walk');await pause()
 const normal=await save()
 await hit('dread');await visible('description')
 assert.ok((await p.textContent('#description')).includes(mobile?'Acció':'R o Espai'))
 await hit('accept');await p.waitForTimeout(380);await noHUD()
 await shot('presence-no-hud')
 if(mobile){
  await hit('hide');await hidden('stick');await hidden('interact')
  await p.touchscreen.tap(190,310);await noHUD()
 }else{
  for(const k of ['m','n','v','j','g','c','c'])await key(k)
  await noHUD()
 }
 for(const on of [false,true]){
  await (mobile?hit('torch'):key('f'))
  await p.waitForFunction(on=>document.getElementById('torch').getAttribute('aria-pressed')===String(on),on)
 }
 await pause()
 const old=await save('presencia')
 assert.equal(old.mode,2)
 await hidden('plan');await hidden('bookOpen')
 await test('presencia',{mode:3,mini:true,monitor:true,field:{...old.field,compass:true}},'dread')
 await noHUD();await pause()
 const migrated=await save('presencia')
 assert.equal(migrated.mode,2);assert.deepEqual(migrated.p,old.p)
 assert.equal(migrated.field.compass,true)
 await hit('resume');await noHUD()
 for(let i=0;i<3;i++){
  await pause();const q=at(670+i*30);await test('presencia',{p:q,angle:q.angle},'dread')
  if(!i)await shot('presence-key')
  await action(i===1?'Space':'r');await visible('popup')
  assert.equal(await p.textContent('#title'),['Una clau de llautó','Un rodet de cinta','La gravadora'][i])
  if(i<2)await hit('accept')
 }
 await hit('snap');await hit('accept');await noHUD();await pause()
 assert.equal((await save('presencia')).ending,0)
 await test('presencia',{found:2,ending:-1},'dread');await action();await hit('record');await hit('accept');await pause()
 assert.equal((await save('presencia')).ending,1)
 console.log('No HUD on entry, legacy saves and both endings OK',mobile?'touch':'desktop')
 await hit('leave');await hit('resume');await visible('walk')
 assert.deepEqual((await save()).p,normal.p)
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
