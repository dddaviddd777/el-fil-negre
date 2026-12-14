const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const {at}=await import('../src/level.ts')
 const mobile=process.argv.includes('touch')
 const c=await b.newContext(mobile?{isMobile:true,hasTouch:true,viewport:{width:393,height:852}}:{viewport:{width:1280,height:768}})
 const p=await c.newPage()
 const error=[]
 p.on('console',e=>{if(e.type()==='error'){error.push(e.text().slice(-600));console.log(e.text().slice(-600))}});p.on('pageerror',e=>{error.push(e.message.slice(-300));console.log(e.message.slice(-300))})
 p.setDefaultTimeout(15500)
 const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:path.join(process.env.SHOTS||require('os').tmpdir(), process.env.TAG||'filnegre-')+(mobile?'mobile-':'pc-')+n+'.jpg',quality:92})}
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


 await shot('menu')
 for(const i of [5,6,8]){
   await hit('choose');await p.locator('#choices button').nth(i+1).click()
   await key('c');await shot(i)
   await key('p')
 }
 assert.deepEqual(error,[])
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
