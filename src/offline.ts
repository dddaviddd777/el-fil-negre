type InstallEvent=Event&{prompt:()=>Promise<void>}

export function offline(commit:()=>boolean){
 const status=document.getElementById('offlineStatus')!
 const install=document.getElementById('install')!
 const update=document.getElementById('update') as HTMLButtonElement
 if(location.protocol==='file:'){
  status.textContent='Versió en un sol fitxer. Ja pots jugar sense connexió. Obre sempre el mateix fitxer al mateix navegador per recuperar la partida.'
  document.getElementById('installHint')!.hidden=true
  return
 }
 if(!('serviceWorker' in navigator)){
  status.textContent='En aquest navegador la instal·lació sense connexió no està disponible.'
  return
 }
 let invitation:InstallEvent|undefined
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();invitation=e as InstallEvent;install.hidden=false
 })
 window.addEventListener('appinstalled',()=>{install.hidden=true;invitation=undefined})
 install.onclick=async()=>{
  install.hidden=true
  await invitation?.prompt().catch(()=>{install.hidden=false})
 }
 let applying=false,controlled=!!navigator.serviceWorker.controller
 const ready=()=>{status.textContent='Disponible sense connexió en aquest dispositiu.'}
 const fail=()=>{status.textContent='No s’ha completat la descàrrega. Torna a obrir el joc quan tinguis connexió.'}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(applying){location.reload();return}
  // A second tab may have applied the update. Never interrupt a live walk.
  if(controlled){
   update.hidden=false;update.textContent='Desar i obrir la nova versió'
   update.onclick=()=>{if(commit())location.reload()}
  }
  controlled=true;ready()
 })
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const waiting=(candidate:ServiceWorker)=>{
   if(!reg.active||candidate===reg.active)return
   update.hidden=false
   update.onclick=()=>{
    if(!commit())return
    if(candidate.state==='activated'){location.reload();return}
    applying=true;update.disabled=true;update.textContent='Actualitzant…'
    candidate.postMessage('APPLY_UPDATE')
   }
  }
  const listen=()=>{
   const candidate=reg.installing
   if(!candidate)return
   candidate.addEventListener('statechange',()=>{
    if(candidate.state==='installed')waiting(candidate)
    if(candidate.state==='redundant'&&!reg.active)fail()
   })
  }
  if(reg.waiting)waiting(reg.waiting)
  reg.addEventListener('updatefound',listen)
  listen()
  navigator.serviceWorker.ready.then(ready)
 }).catch(fail)
}
