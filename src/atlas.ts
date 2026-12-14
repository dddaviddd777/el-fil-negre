import {Depth,cells,unit,heading,grid,gates,tile,museum} from './depth.ts'
import {rooms} from './explore.ts'
import {Discovery} from './discovery.ts'
import roadNames from './noms.ts'
import surface from './surface.ts'
import {atlasPaths as paths,sites,doors,places,zone,point,clamp,locate,types,P,dist} from './level.ts'
const el=(s:string)=>document.getElementById(s)!
export function nearbyLabel(p:P){
 let min=46,title=''
 for(const [name,x,z] of roadNames){
  const d=dist(p,{x:+x,z:+z})
  if(d<min){min=d;title=String(name)}
 }
 return title
}
export class Atlas{
 depth=new Depth()
 access=false
 exhibits:number[]=[]
 private lastMini?:{x:number,z:number,a:number,version:number}
 version=0
 private drawLower(c:CanvasRenderingContext2D,x:(v:number)=>number,z:(v:number)=>number,s:number,mini=false){
  const w=s*unit
  for(const [key,{p}] of cells){
   if(this.partial&&!this.depth.known.has(key))continue
   c.save();c.translate(x(p.x),z(p.z));c.rotate(heading)
   c.fillStyle='#cca97e';c.fillRect(-w*.5,-w*.5,w+.52,w+.52)
   c.restore()
  }
  for(const [i,p] of gates.entries()){
   if(this.partial&&!this.depth.known.has(tile(p)))continue
   c.fillStyle='#151914';c.strokeStyle='#ffce86';c.lineWidth=1.5
   c.beginPath();c.arc(x(p.x),z(p.z),mini?5:9,0,7);c.fill();c.stroke()
   if(!mini){c.textAlign='center';c.font='11px Mono';c.fillStyle='#ffdfaa';c.fillText(i?'II':'I',x(p.x),z(p.z)+4)}
  }
  for(const q of this.depth.pins){
   c.fillStyle='#dc6041';c.strokeStyle='#ffeecc';c.beginPath();c.arc(x(q.x),z(q.z),mini?3:6,0,7);c.fill();c.stroke()
  }
 }
 canvas=el('paper') as HTMLCanvasElement
 center={x:-85,z:105}
 scale=1
 street=false;trail=true
 partial=true
 seen=new Set<number>()
 chambers:number[]=[]
 survey=new Discovery()
 get known(){return this.survey.paths()}
 get knownDistance(){
  const m=Math.round(this.survey.distance)
  return m>=1000?(m/1000).toFixed(2).replace('.',',')+' km':m+' m'
 }
 pos=true
 p={x:0,z:0};angle=0
 track:P[]=[]
 constructor(){
  const c=this.canvas
  const touches=new Map<number,number[]>()
  const pin=()=>{const t=Array.from(touches.values());return touches.size===2?Math.hypot(t[1][0]-t[0][0],t[1][1]-t[0][1]):0}
  c.onpointerdown=e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId)}
  c.onpointermove=e=>{
   const t=touches.get(e.pointerId);if(!t)return
   const prev=pin();touches.set(e.pointerId,[e.clientX,e.clientY])
   if(prev){this.zoom(pin()/prev);return}
   this.center.x-=(e.clientX-t[0])/this.scale;this.center.z-=(e.clientY-t[1])/this.scale;this.paint()
  }
  c.onpointercancel=c.onpointerup=c.onlostpointercapture=e=>{touches.delete(e.pointerId)}
  c.onwheel=e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0017),e.clientX,e.clientY)}
  el('focus').onclick=()=>this.focus()
  el('all').onclick=()=>this.fit()
  el('plus').onclick=()=>this.zoom(1.7)
  el('minus').onclick=()=>this.zoom(.59)
  el('trace').onclick=()=>{this.trail=!this.trail;this.version++;this.paint()}
  el('street').onclick=()=>{this.street=!this.street;this.paint()}
 }
 zoom(r:number,x=innerWidth*.5,y=innerHeight*.5){
  const before=this.scale
  this.scale=clamp(r*before,.095,45)
  this.center.x+=(x-innerWidth*.5)*(1/before-1/this.scale)
  this.center.z+=(y-innerHeight*.5)*(1/before-1/this.scale)
  this.paint()
 }
 focus(){this.center={...this.p};this.scale=this.partial?clamp(Math.min(innerHeight,innerWidth)/48,5,16):Math.min(innerHeight,innerWidth)/182;this.paint()}
 fit(){
  if(this.depth.below){
   const ps=[...cells].filter(([k])=>!this.partial||this.depth.known.has(k)).map(([,v])=>v.p)
   if(!ps.length)ps.push(grid(0,15))
   const xs=ps.map(p=>p.x),zs=ps.map(p=>p.z)
   const left=Math.min(...xs),top=Math.min(...zs),right=Math.max(...xs),base=Math.max(...zs)
   this.scale=clamp(Math.min((innerWidth-134)/(14+right-left),(innerHeight-218)/(14+base-top)),1,16)
   this.center={x:(left+right)/2+32/this.scale,z:(top+base)/2}
  }else if(this.partial){
   const b=this.survey.bounds(this.p)
   this.center={x:b.x,z:b.z}
   this.scale=clamp(Math.min((innerWidth-110)/(b.w+12),(innerHeight-204)/(b.h+12)),.09,16)
  }else{
   this.center={x:-85,z:110};this.scale=Math.min((innerHeight-115)/1720,(innerWidth-46)/920)
  }
  this.paint()
 }
 mini(p:P,a:number,track:P[]){
  const m=this.lastMini
  if(m&&m.version===this.version&&dist(m,p)<.04&&Math.abs(m.a-a)<.006)return
  this.lastMini={x:p.x,z:p.z,a,version:this.version}
  const c=(el('mini') as HTMLCanvasElement).getContext('2d')!
  c.setTransform(2,0,0,2,168,168)
  c.clearRect(-85,-85,170,170)
  const s=this.partial?3.7:1.76
  const x=(t:number)=>(t-p.x)*s,y=(t:number)=>(t-p.z)*s
  c.save();c.beginPath();c.arc(0,0,82,0,Math.PI*2);c.clip();c.fillStyle='#0b110fea';c.fillRect(-84,-84,168,168)
  c.lineCap=c.lineJoin='round'
  if(this.depth.below)this.drawLower(c,x,y,s,true)
  else if(this.partial){
   c.beginPath()
   for(const {a,b} of this.known){
    if(Math.min(a.x,b.x)>p.x+25||Math.max(a.x,b.x)<p.x-25||Math.min(a.z,b.z)>p.z+25||Math.max(a.z,b.z)<p.z-25)continue
    c.moveTo(x(a.x),y(a.z));c.lineTo(x(b.x),y(b.z))
   }
   c.strokeStyle='#edbf81';c.lineWidth=6;c.stroke();c.strokeStyle='#452e1e';c.lineWidth=3.3;c.stroke()
   for(const i of this.seen){
    const q=sites[i];if(!q)continue
    c.fillStyle='#ffdc9b';c.beginPath();c.arc(x(q.x),y(q.z),3.7,0,Math.PI*2);c.fill()
   }
  }else for(const [k,,ps] of paths){
   c.beginPath();ps.forEach(([u,v],i)=>{if(!i)c.moveTo(x(u),y(v));else c.lineTo(x(u),y(v))})
   c.strokeStyle=['#f9c072','#f9c072','#c2c7b9','#7ebdca','#adac9b','#d7826c'][k];c.lineWidth=3.1;c.stroke()
  }
  if(this.trail){
   c.beginPath()
   for(let i=Math.max(0,track.length-380);i<track.length;i++){
    const q=track[i]
    if(!i||i===track.length-380||dist(track[i-1],q)>2)c.moveTo(x(q.x),y(q.z));else c.lineTo(x(q.x),y(q.z))
   }
   c.strokeStyle='#7edacf';c.lineWidth=1.5;c.stroke()
  }
  if(!this.depth.below){
  for(const [i,q] of doors.entries()){
   if(this.partial&&!this.survey.exits.has(i))continue
   c.save();c.translate(x(q.x),y(q.z));c.rotate(Math.PI*.25);c.fillStyle='#171d1d';c.strokeStyle='#ffcd89';c.fillRect(-4,-4,8,8);c.strokeRect(-4,-4,8,8);c.restore()
  }
  for(const i of this.chambers){
   const q=rooms[i].p
   c.strokeStyle='#e7d5ac';c.lineWidth=1.2;c.beginPath();c.arc(x(q.x),y(q.z),this.partial?9:5,0,Math.PI*2);c.stroke()
  }
  for(const pin of this.survey.pins){
   const u=x(pin.x),v=y(pin.z)
   if(Math.hypot(u,v)>84)continue
   c.beginPath();c.moveTo(u,v);c.lineTo(u,v-11);c.lineTo(u+9,v-9);c.lineTo(u,v-6)
   c.strokeStyle='#ff9975';c.fillStyle='#ff9975';c.lineWidth=1.5;c.fill();c.stroke()
  }
  }
  c.restore()
  c.strokeStyle='#dec79783';c.lineWidth=.85;c.beginPath();c.arc(0,0,82,0,Math.PI*2);c.stroke()
  c.textAlign='center';c.font='11px Mono';c.fillStyle='#efeada';c.fillText('N',0,-65)
  c.save();c.rotate(a)
  c.beginPath();c.moveTo(0,0);c.arc(0,0,36,-2.16,-.98);c.fillStyle='#63ffee38';c.fill()
  c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath()
  c.fillStyle='#79f9e9';c.fill();c.strokeStyle='#012420';c.stroke();c.restore()
 }
 paint(){
  const c=this.canvas,ctx=c.getContext('2d')!,w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio)
  c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr)
  const s=this.scale,x=(x:number)=>w/2+(x-this.center.x)*s,z=(z:number)=>h/2+(z-this.center.z)*s
  const position=locate(this.p)
  const below=this.depth.below
  const pin=el('pin'),marked=below?this.depth.pins.some(q=>dist(q,this.p)<1.5):this.survey.nearby(this.p)
  pin.hidden=!this.pos
  pin.classList.toggle('marked',!!marked)
  pin.querySelector('span')!.textContent=marked?'Treu la marca':'Marca aquí'
  pin.title=marked?'Treu la banderola':'Marca el punt on ets'
  el('progress').textContent=this.knownDistance+' cartografiats   ·   '+this.seen.size+(this.seen.size===1?' fita':' fites')+'   ·   '+this.survey.exits.size+(this.survey.exits.size===1?' sortida':' sortides')
  el('progress').hidden=!this.partial
  el('all').textContent=this.partial?'Enquadrar':'Tot el pla'
  for(const id of ['charted','complete']){
   const on=this.partial===(id==='charted')
   el(id).classList.toggle('on',on);el(id).setAttribute('aria-pressed',String(on))
  }
  el('atlas').classList.toggle('chart',this.partial)
  el('where').textContent=this.pos?zone(this.p)+' · '+types[position.s.k]:'Xarxa de galeries'
  if(below){
   el('where').textContent='Galeria XVII · Nivell inferior · Ficció'
   el('progress').textContent=this.depth.known.size+' trams descoberts · I i II indiquen els pous'
  }
  el('key').hidden=below
  if(this.pos&&this.street){
   const street=nearbyLabel(this.p)
   if(street)el('where').textContent=(below?'XVII · Ficció':'Nivell superior')+' · '+street
  }
  el('focus').hidden=el('trace').hidden=!this.pos
  el('locate').classList.toggle('on',this.pos);el('street').classList.toggle('on',this.street);el('trace').classList.toggle('on',this.trail)
  const stroke=(color:string,width:number)=>{ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
  const line=(q:number[][])=>q.forEach(([a,b],i)=>{if(i===0)ctx.moveTo(x(a),z(b));else ctx.lineTo(x(a),z(b))})
  const label=(title:string,u:number,v:number,col:string,rot=0,size=11)=>{
   ctx.save();ctx.translate(u,v);ctx.rotate(rot);ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font=size+'px Mono, monospace';ctx.fillStyle=col;ctx.lineWidth=3.5;ctx.strokeStyle='#101715e8';ctx.strokeText(title,0,0);ctx.fillText(title,0,0);ctx.restore()
  }
  const light=ctx.createRadialGradient(w/2,h/2,1,w/2,h/2,Math.max(w,h)*.69)
  light.addColorStop(0,'#1b2c2a');light.addColorStop(1,'#0b1112')
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
  const step=s<.4?200:s<2?50:s<6?20:s<20?5:2
  ctx.beginPath()
  for(let a=x(0)%(s*step);a<w;a+=s*step){ctx.moveTo(a,0);ctx.lineTo(a,h)}
  for(let a=z(0)%(s*step);a<h;a+=s*step){ctx.moveTo(0,a);ctx.lineTo(w,a)}
  stroke('#6175734a',.6)
  ctx.fillStyle='#94b6ae44'
  for(let i=x(0)%(s*step);i<w;i+=s*step)for(let j=z(0)%(s*step);j<h;j+=s*step){
   ctx.fillRect(i-2,j-.5,4,1);ctx.fillRect(i-.5,j-2,1,4)
  }
  ctx.lineJoin=ctx.lineCap='round'
  if(this.street){
   ctx.beginPath();surface.streets.forEach(line);stroke('#303c38',clamp(7.5*s,1.3,42))
   ctx.beginPath();surface.streets.forEach(line);stroke('#63716d',.5)
  }
  if(below)this.drawLower(ctx,x,z,s)
  else for(const layer of [2,3,4,5,0,1]){
   ctx.beginPath()
   if(this.partial){
    for(const {a,b,k} of this.known)if(k===layer){ctx.moveTo(x(a.x),z(a.z));ctx.lineTo(x(b.x),z(b.z))}
   }else for(const [k,,p] of paths)if(k===layer)line(p)
   const size=clamp(1.75*s,1.6,22)
   stroke('#070e0d',size+2)
   stroke(['#ffd089','#ffad64','#dedbc4','#7ebdca','#adac9b','#d7826c'][layer],size)
   if(s>3)stroke('#101616',size*.61)
  }
  const occupied:{u:number,v:number,name:string}[]=[]
  if(this.street&&s>.67)for(const [n,a,b,ang] of (s>1.6?[...roadNames,...surface.labels]:surface.labels)){
   const up=String(n)
   if(occupied.some(q=>Math.hypot(q.u-x(+a),q.v-z(+b))<(q.name===up?376:159)))continue
   const u=x(+a),v=z(+b)
   if(u>-80&&u<w+80&&v>50&&v<h-30){label(up,u,v,'#b4c6bc',+ang*Math.PI/180,s>2?13:10);occupied.push({u,v,name:up})}
  }
  if(this.pos&&this.trail&&this.track.length>1){
   ctx.beginPath();this.track.forEach((p,i,a)=>{if(!i||dist(a[i-1],p)>2)ctx.moveTo(x(p.x),z(p.z));else ctx.lineTo(x(p.x),z(p.z))});ctx.setLineDash([4,5]);stroke('#71faf1',2.4);ctx.setLineDash([])
  }
  if(!below){
  if(this.access&&s>1.3)gates.forEach((v,i)=>{
   if(!this.partial||this.depth.known.has(tile(v))||this.known.some(t=>dist(t.a,v)+dist(t.b,v)<dist(t.a,t.b)+.5))label(i?'↓ II':'↓ I',x(v.x)+16,z(v.z),'#ffd199')
  })
  if(s>2)museum.forEach(({p,title},i)=>{if(!this.partial||this.exhibits.includes(i))label('○ '+title,x(p.x),z(p.z)-21,'#ffdea6')})
  const tagged:{x:number,y:number,width:number}[]=[]
  sites.forEach((p,i)=>{
   if(this.partial&&!this.seen.has(i))return
   const u=x(p.x),v=z(p.z)
   if(!this.partial&&s<.7&&i!==5&&i!==0)return
   ctx.beginPath();ctx.arc(u,v,s>2?6:3,0,7);ctx.fillStyle='#151511';ctx.fill();stroke('#ffcd8b',1.8)
   if(s>2.7){
    const title=(i+1)+' · '+places[i],box=Math.min(220,title.length*6.8+14)
    if(u<0||u>w||v<0||v>h)return
    const cap=w<680?w-103:w-136
    const mid=clamp(u,box/2+6,w-box/2-6)
    const candidates=[[u-box/2-10,v],[u+box/2+10,v],[mid,v-24],[mid,v+24],[mid,v-47]]
    const pos=candidates.find(([a,b])=>{
     if(a<box/2+6||a+box/2>w-6||b<(w<680?144:99)||b>h-91)return false
     if(a+box/2>cap&&b>h*.25&&b<h*.32+198)return false
     if(this.pos&&Math.abs(z(this.p.z)-b)<22&&Math.abs(x(this.p.x)-a)<box/2+16)return false
     if(this.partial&&this.known.some(({a:p,b:q})=>{
      const dx=x(q.x)-x(p.x),dz=z(q.z)-z(p.z)
      const t=dz===0?0:clamp((b-z(p.z))/dz)
      if(Math.abs(z(p.z)+dz*t-b)>12)return false
      return Math.abs(x(p.x)+dx*t-a)<box/2+4
     }))return false
     return !tagged.some(q=>Math.abs(b-q.y)<17&&Math.abs(a-q.x)<(q.width+box)/2)
    })
    if(pos){label(title,pos[0],pos[1],'#ffdea6');tagged.push({x:pos[0],y:pos[1],width:box})}
   }
  })
  doors.forEach((p,i)=>{
   if(this.partial&&!this.survey.exits.has(i))return
   const u=x(p.x),v=z(p.z)
   ctx.beginPath();ctx.moveTo(u,v-12);ctx.lineTo(u+11,v);ctx.lineTo(u,v+12);ctx.lineTo(u-11,v);ctx.closePath();ctx.fillStyle='#17211e';ctx.fill();stroke('#ffedbf',1.6)
   label(String.fromCharCode(i+65),u,v,'#ffecb4')
  })
  for(const i of this.chambers){
   const r=rooms[i],u=x(r.p.x),v=z(r.p.z)
   if(u<0||u>w||v<0||v>h)continue
   const radius=clamp(s*r.r,4,36)
   ctx.beginPath();ctx.arc(u,v,radius,0,Math.PI*2)
   ctx.fillStyle='#b784413d';ctx.fill();stroke('#f3d9ad',1.45)
   if(s>1.3)label(r.title,clamp(u,84,w-84),v+radius+18,'#ffdea6')
  }
  for(const pin of this.survey.pins){
   const u=x(pin.x),v=z(pin.z)
   if(u<0||u>w||v<0||v>h)continue
   const dir=u>w-80?-1:1,width=dir*(21+String(pin.number).length*6)
   ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u,v-39);ctx.lineTo(u+width,v-39);ctx.lineTo(u+width-dir*4,v-30);ctx.lineTo(u+width,v-21);ctx.lineTo(u,v-21)
   ctx.fillStyle='#a44231';ctx.fill();stroke('#ffc39c',1.5)
   label(String(pin.number),u+width*.45,v-30,'#ffefe1',0,12)
  }
  }
  if(this.pos){
   ctx.save();ctx.translate(x(this.p.x),z(this.p.z));ctx.rotate(this.angle)
   ctx.beginPath();ctx.arc(0,0,36,-2.16,-.98);ctx.lineTo(0,0);ctx.fillStyle='#63ffee42';ctx.fill()
   ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,9);ctx.lineTo(0,5);ctx.lineTo(-8,9);ctx.closePath()
   ctx.fillStyle='#79f9e9';ctx.fill();stroke('#012420',1.8);ctx.restore()
  }
  const y=h<500?85:w<=850?158:125
  label(step+' m',24+s*step*.5,y,'#b3bfb4')
  ctx.beginPath();ctx.moveTo(24,y+10);ctx.lineTo(24+s*step,y+10);stroke('#bbcabe',1.5)
  if(h>500){
   ctx.save();ctx.translate(w-46,w<680?160:120)
   ctx.beginPath();ctx.moveTo(-6,10);ctx.lineTo(0,-12);ctx.lineTo(6,10);ctx.lineTo(0,6);ctx.closePath()
   ctx.fillStyle='#ecce9b';ctx.fill();label('N',0,-22,'#ecc78a');ctx.restore()
  }
 }
}
