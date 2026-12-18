const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const http=require('node:http'),path=require('node:path')
const {readFile}=require('node:fs/promises')
const old=process.env.OLD_DIST
const current=path.resolve(__dirname,'../dist')
const version=require('../package.json').version
const expected=new RegExp(version.replaceAll('.','\\.'))
const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json',txt:'text/plain'}
let dir=old||current,next=false
const server=http.createServer(async(req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
 try{
  if(!/^[a-zA-Z0-9_.-]+$/.test(file))throw Error()
  let bytes=await readFile(path.join(dir,file))
  if(next&&file==='sw.js')bytes=String(bytes).replace('filnegre-','filnegre-test-')
  res.writeHead(200,{'Content-Type':mime[file.split('.').pop()],'Cache-Control':'no-store'})
  res.end(bytes)
 }catch{res.writeHead(404);res.end()}
})
;(async()=>{
 let b
 try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
  const url='http://127.0.0.1:'+server.address().port+'/'
  b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:393,height:852}})
  const errors=[]
  let p
  async function load(){
   p=await c.newPage()
   p.setDefaultTimeout(35000)
   p.on('pageerror',err=>errors.push(err.message))
   await p.goto(url)
   await loaded()
  }
  async function loaded(){
   await p.waitForSelector('#loader',{state:'hidden'})
   await p.evaluate(()=>navigator.serviceWorker.ready)
   await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
  }
  const saved=async(id='v1')=>p.evaluate(id=>JSON.parse(localStorage.getItem('elfilnegre-'+id)),id)
  const tap=k=>p.locator('#'+k).tap()
  const check=async version=>{
   assert.match(await p.textContent('#credit'),version)
   const {field,survey,p:pos}=await saved()
   assert.equal(field.notes,'Prova antiga · 1786')
   assert.equal(field.photos[0],record.field.photos[0])
   assert.deepEqual(survey.pins,record.survey.pins)
   assert.equal(survey.bits,record.survey.bits)
   assert.deepEqual(pos,record.p)
  }
  async function update(){
   await p.evaluate(async()=>{
    const r=await navigator.serviceWorker.ready
    await r.update()
    // Poll the registration after addAll resolves. update() only starts the download.
    for(let i=0;i<200;i++){
     if(!r.installing&&r.waiting?.state==='installed')return
     await new Promise(resolve=>setTimeout(resolve,80))
    }
    throw Error('New service worker did not finish precaching')
   })
  }
  await load()
  if(await p.locator('#start').isHidden())await tap('choose')
  await tap('start');await p.keyboard.press('j');await p.locator('#book button').first().tap()
  await p.fill('#notes','Prova antiga · 1786');await tap('keepNotes')
  await p.keyboard.press('k');await tap('map');await tap('pin');await tap('back');await tap('menu')
  const record=await saved()
  assert.equal(record.survey.pins.length,1);assert.equal(record.field.photos.length,1)
  if(old){
   await check(/0\.(?:13\.1|16\.[01]|17\.[01]|18\.0|21\.0)/)
   const replacement=c.waitForEvent('serviceworker')
   dir=current;await update()
   const worker=await replacement
   console.log('Old build running, new cache waiting')
   await p.close()
   // Chrome may keep the previous client alive briefly after a window closes.
   await worker.evaluate(async()=>{
    for(let i=0;i<200;i++){
     if(!self.registration.waiting&&self.registration.active?.state==='activated')return
     await new Promise(resolve=>setTimeout(resolve,80))
    }
    throw Error('New service worker did not activate after closing the client')
   })
   await load()
   await check(expected)
   console.log('Upgraded to '+version+' with note, image, marker and position')
  }
  await tap('settings')
  await p.waitForFunction(()=>document.getElementById('offlineStatus').textContent.includes('Disponible'))
  await tap('monitor');await tap('accept')
  await tap('pilot');await p.waitForSelector('#meter:not([hidden])')
  await p.waitForFunction(()=>/\d+ FPS/.test(document.getElementById('meter').textContent))
  await tap('guide');await p.waitForTimeout(1400)
  next=true;await update()
  assert.ok(await p.isVisible('#walk'))
  await tap('menu')
  const pilot=await saved('ossari')
  assert.ok(pilot.passed>0)
  await Promise.all([p.waitForEvent('load'),tap('update')])
  await loaded()
  assert.ok(await p.isVisible('#leave'))
  assert.match(await p.textContent('#stat'),/Ossari/)
  assert.deepEqual((await saved('ossari')).p,pilot.p)
  await check(expected)
  console.log('In-game update deferred while moving, active slot restored')
  await tap('leave')
  await c.setOffline(true);await p.close();await load();await check(expected)
  await tap('resume')
  await tap('torch');await tap('menu')
  assert.equal((await saved()).light,false)
  const names=await p.evaluate(()=>window.caches.keys())
  assert.equal(names.length,1)
  console.log('Reopened offline & played, cache',names,'errors',errors)
  assert.deepEqual(errors,[])
 }finally{if(b)await b.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
