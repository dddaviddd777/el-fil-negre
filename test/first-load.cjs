const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const path=require('path')
const assert=require('node:assert/strict')
;(async()=>{
 const srv=spawn(process.execPath,['server.mjs'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'6384'},windowsHide:true})
 let browser
 try{
  await new Promise((ok,fail)=>{srv.stdout.once('data',ok);srv.once('error',fail);srv.once('exit',fail)})
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const c=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,serviceWorkers:'block'})
  const p=await c.newPage()
  p.setDefaultTimeout(30000)
  const url='http://127.0.0.1:6384/'
  const texture='**/old_stone_wall_02_diff_1k.jpg'
  let release
  const gate=new Promise(ok=>{release=ok})
  await p.route(texture,async route=>{await gate;await route.continue()})
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>document.querySelector('#loadStatus').textContent.includes('/'))
  // The other assets can arrive first. The menu must still wait for this wall.
  await p.waitForTimeout(1700)
  assert.equal(await p.locator('#loader').isVisible(),true)
  assert.equal(await p.locator('#home').evaluate(el=>el.inert),true)
  release()
  await p.waitForSelector('#loader',{state:'hidden'})
  await p.locator('#choose').tap();await p.locator('#start').tap();await p.locator('#menu').tap()
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('elfilnegre-v1')))
  const before=await read()
  assert.ok(before?.p)
  await p.unroute(texture)
  await p.route(texture,route=>route.abort(),{times:1})
  await p.reload({waitUntil:'domcontentloaded'})
  await p.waitForSelector('#retryLoad',{state:'visible'})
  await Promise.all([p.waitForEvent('load'),p.locator('#retryLoad').tap()])
  await p.waitForSelector('#loader',{state:'hidden'})
  await p.waitForSelector('#resume')
  assert.deepEqual((await read()).p,before.p)
  console.log('Delayed wall, failed request, retry and saved position OK')
 }finally{if(browser)await browser.close();srv.kill()}
})().catch(err=>{console.error(err);process.exitCode=1})
