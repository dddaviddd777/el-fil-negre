import * as T from 'three'
export function random(seed:number){let n=seed|0;return ()=>((n=(Math.imul(1664525,n)+1013904223)|0)>>>0)/4294967296}
export const painted=(w:number,h:number,fn:(c:CanvasRenderingContext2D)=>void)=>{
 const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d')!)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
// Bind before the first request. The menu must not show untextured walls on a cold load.
const textures=new T.LoadingManager()
const load=new T.TextureLoader(textures)
export const texturesReady=new Promise<boolean>(resolve=>{
 let ok=true
 textures.onError=()=>{ok=false}
 textures.onLoad=()=>resolve(ok)
})
export function onTextureProgress(progress:(count:number,total:number)=>void){
 textures.onProgress=(_,count,total)=>progress(count,total)
}
export function tex(name:string,srgb=false){
 const t=load.load((window as any).embedded?.[name]??name)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t
}
export function stone(n:string,color:number,strength=1){
 const m=new T.MeshStandardMaterial({map:tex(n+'_diff_1k.jpg',true),normalMap:tex(n+'_nor_gl_1k.jpg'),color,roughness:.89,normalScale:new T.Vector2(strength,strength),vertexColors:true,side:T.DoubleSide})
 return m
}
export function inscription(lines:string[],dark=false,graffiti=false){
 const gate=lines[0]==='ARRÊTE !',innocents=lines[0].startsWith('OSSEMENS')
 const carved=gate||lines[0]==='D. M.'||lines[0].startsWith('OSSEMENS')||lines[0].startsWith('HAGUE')||lines[0].startsWith('FONTAINE')
 const w=1024,h=graffiti?512:gate?222:innocents?893:lines.length>2?684:lines.length===2?486:240
 const t=painted(w,h,c=>{
  const rng=random(lines[0].length+19)
  if(!graffiti){
   const gr=c.createLinearGradient(0,0,0,h)
   gr.addColorStop(0,dark?'#252321':'#938779');gr.addColorStop(.24,dark?'#2f2c2a':'#d6cebb')
   gr.addColorStop(.68,dark?'#272623':'#c6bda8');gr.addColorStop(1,dark?'#1f201f':'#9b8e79')
   c.fillStyle=gr;c.fillRect(0,0,w,h)
   for(let j=0;j<105;j++){
    const u=rng()*w,v=rng()*h,s=4+rng()*122
    const a=c.createRadialGradient(u,v,0,u,v,s)
    a.addColorStop(0,rng()>.3?'#3e2d1847':'#ffffff53');a.addColorStop(1,'#68635200')
    c.fillStyle=a;c.fillRect(u-s,v-s,s*2,s*2)
   }
   for(let j=0;j<5;j++){
    c.strokeStyle='#49372b75';c.lineWidth=.6+rng()*2.2
    let x=w*rng(),y=j%2?h:0;c.beginPath();c.moveTo(x,y)
    for(let i=0;i<18;i++)c.lineTo(x+=rng()*21-10,y+=(j%2?-1:1)*rng()*13)
    c.stroke()
   }
  }
  c.textAlign='center';c.textBaseline='middle'
  if(innocents||gate){
   // Lime bloom, water runnels and an uneven chisel line on the exposed edges.
   for(let j=0;j<68;j++){
    const x=rng()*w,width=rng()*32+3,len=h*(.08+rng()*.91)
    const v=c.createLinearGradient(x,0,x,len)
    v.addColorStop(0,rng()>.45?'#452e1444':'#66503322');v.addColorStop(1,'#715e4500')
    c.fillStyle=v;c.fillRect(x,0,width,len)
   }
   for(let j=0;j<1400;j++){
    const x=rng()*w,y=rng()>.5?0:h
    c.fillStyle=rng()>.3?'#3e2e226b':'#f6ead578'
    c.fillRect(x,y,1+rng()*12,(y?-1:1)*rng()**3*(gate?15:31))
   }
   if(innocents)for(let j=1;j<5;j++){
    c.strokeStyle='#402f2161';c.lineWidth=2
    c.beginPath();c.moveTo(6,j*h*.188+23);c.lineTo(w-6,j*h*.188+31);c.stroke()
   }
  }else if(carved){
   c.lineWidth=2;c.strokeStyle='#4b433166';c.strokeRect(13,13,w-26,h-26)
   c.strokeStyle='#fff5d457';c.strokeRect(16,16,w-32,h-32)
  }
  c.fillStyle=dark?'#efe4c8':carved?'#19130f':'#2c251f'
  if(graffiti){c.fillStyle=['#a14336','#b49663','#788a94','#202220'][Math.floor(rng()*4)];c.transform(1,-.12,-.32,.93,100,60)}
  lines.forEach((l,i)=>{
   c.font=(graffiti?'italic 900 ':'normal ')+Math.floor(Math.min(graffiti?234:172,1740/l.length,h*.83/lines.length))+'px Georgia, serif'
   c.shadowColor=dark?'black':'#e7dcc7';c.shadowOffsetY=3
   const y=h*(.5+(i-(lines.length-1)/2)*.79/lines.length)
   if(innocents||gate){
    c.save()
    c.font=(innocents?170:68)+'px Georgia, serif'
    // Cut one character at a time, keeping the original layout of the stone.
    const spacing=innocents?2.3:1.8
    const width=Array.from(l).reduce((a,ch)=>a+c.measureText(ch).width+spacing,0)
    const fit=(innocents?.915:i===0?.31:.876)*w/width
    c.translate(w*.5,h*(.5+(i-(lines.length-1)/2)*(innocents?.185:.396))+(gate?8:4))
    c.scale(fit,1);c.translate(-width/2,0);c.textAlign='left';c.shadowColor='transparent'
    for(const ch of l){
     c.save()
     const d=innocents?1:.27
     c.rotate((rng()-.5)*.069*d);c.translate(0,(rng()-.5)*10*d)
     c.fillStyle='#ffefcfe3';c.fillText(ch,1.3,innocents?4:2)
     c.lineWidth=innocents?2.3:1.1;c.strokeStyle='#31261c';c.strokeText(ch,0,0)
     c.fillStyle=rng()>.22?'#271f1a':'#392f23';c.fillText(ch,0,0)
     c.restore();c.translate(c.measureText(ch).width+spacing,0)
    }
    c.restore();return
   }
   if(carved){
    c.strokeStyle='#392d25';c.lineWidth=1.6
    c.strokeText(l,w*.5,y,w*.92)
   }
   c.fillText(l,w*.5,y,w*.92)
   if(graffiti)for(let j=0;j<20;j++){c.globalAlpha=.6;c.fillRect(180+rng()*623,272,2+rng()*5,10+rng()*96)}
  })
  c.shadowOffsetY=0
  if(innocents)for(let i=0;i<7200;i++){
   c.fillStyle=rng()<.45?'#30190578':'#ffe6c46b'
   c.fillRect(rng()*w,rng()*h,rng()**2*9,1+rng()*4)
  }
  if(!graffiti)for(let i=0;i<29000;i++){c.fillStyle=rng()>.5?'#23150e2b':'#ded4b748';c.fillRect(rng()*w,rng()*h,1+rng()*4,1+rng()*4)}
 })
 return new T.MeshStandardMaterial({map:t,bumpMap:graffiti?null:t,bumpScale:innocents?.013:gate?.006:.0018,side:T.DoubleSide,transparent:graffiti,depthWrite:!graffiti,roughness:.93,color:innocents?0xafa492:gate?0xf9f8f2:carved?0xddd4c6:0xffffff})
}
export function cookie(){
 return painted(512,512,c=>{
  const g=c.createRadialGradient(256,256,1,256,256,255)
  ;['#fffdf9','#fffdf9','#f8f2ea','#dacbb7','#e7daca','#a79c87','#706b60','#777162','#35312c','#181815','#010100'].forEach((col,i)=>g.addColorStop(i/10,col))
  c.fillStyle=g;c.fillRect(0,0,512,512)
 })
}
