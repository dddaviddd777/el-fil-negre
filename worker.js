const version='CACHE_KEY'
const files=ASSETS
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(f=>new Request(f,{cache:'reload',credentials:'same-origin'})))
  // A replacement waits until the saved game is safe or all tabs close.
  if(!self.registration.active)await self.skipWaiting()
})()))
self.addEventListener('message',e=>{
  if(e.data==='APPLY_UPDATE')e.waitUntil(self.skipWaiting())
})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('filnegre-')&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  e.respondWith((async()=>{
    const cache=await caches.open(version)
    return await cache.match(e.request,{ignoreSearch:true}) || await fetch(e.request)
  })())
})
