import * as T from 'three'
import {type Echo} from './pursuit.ts'
import {clamp,ground,high,yaw,wall,type P} from './level.ts'

type Ring=[y:number,rx:number,rz:number,z?:number,x?:number]
type Joint={bone:T.Bone,index:number,x:number,y:number,z:number,parent?:Joint}
type Shaping=(x:number,y:number,z:number,angle:number)=>[number,number,number,number]
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const wrap=(a:number)=>Math.atan2(sin(a),cos(a))

// One skinned surface, measured in metres. Cross sections follow the spine,
// limbs, seams and wet locks of hair. Blend the rings across articulations.
function makeFigure(){
 const pos:number[]=[],rgb:number[]=[],uv:number[]=[],indices:number[]=[],joints:number[]=[],weights:number[]=[]
 const bones:T.Bone[]=[]
 let seed=1717
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function joint(x:number,y:number,z:number,parent?:Joint):Joint{
  const bone=new T.Bone()
  bone.position.set(x-(parent?.x??0),y-(parent?.y??0),z-(parent?.z??0))
  parent?.bone.add(bone)
  return {x,y,z,parent,bone,index:bones.push(bone)-1}
 }
 const hip=joint(0,.914,0),spine=joint(0,1.05,0,hip),neck=joint(0,1.49,.046,spine)
 const head=joint(0,1.594,.125,neck)
 const coat=0x383731,skin=0x998e7a,cloth=0x211f1b,boot=0x26211b
 function loft(j:Joint,rings:Ring[],tone:number,n=16,shape?:Shaping,blend?:[number,number]){
  const base=pos.length/3,color=new T.Color(tone)
  for(const [row,[y,w,r,z=0,x=0]] of rings.entries())for(let i=0;i<n;i++){
   const a=2*pi*i/n,xx=x+sin(a)*w,zz=z+cos(a)*r
   const [X,Y,Z,tint]=shape?.(xx,y,zz,a)??[xx,y,zz,1]
   const dirt=.73+.16*sin(33*X+61*Y+7*Z)*sin(51*X-18*Z)+.21*rand()
   const gain=tint*dirt*(.88+.12*sin(119*X+21*Y+19*Z))
   pos.push(X,Y,Z);rgb.push(color.r*gain,color.g*gain,color.b*gain)
   uv.push(X*2.7+Z*1.3,Y*1.8-Z*.93)
   const f=blend?clamp((Y-blend[0])/(blend[1]-blend[0])):1
   joints.push(j.index,j.parent?.index??0,0,0);weights.push(f,1-f,0,0)
   if(row){
    const c=base+row*n+i,d=base+row*n+(i+1)%n
    indices.push(c-n,d-n,c,c,d-n,d)
   }
  }
 }
 const folds:Shaping=(x,y,z,a)=>{
  const wave=sin(a*11+sin(11*y)+z*4)+.47*sin(19*a-y*4.2)
  const hem=clamp((.77-y)*6)
  const tuck=sin(y*65+3*sin(a*2)+x*7)
  const offset=.008*wave+.004*tuck
  return [x+sin(a)*offset,y-hem*(.077*wave+.061*sin(4*a)+.038*sin(21*a)),z+cos(a)*offset,.88+.17*wave+.14*tuck-hem*.42]
 }
 loft(hip,[[.75,.12,.083],[.81,.171,.12],[.92,.17,.126],[1.04,.138,.093]],cloth)
 const body:Ring[]=[]
 const widths=[[.59,.232,.217,.022],[.81,.198,.177,.019],[.96,.181,.143,.003],[1.07,.153,.127,-.012],[1.19,.148,.116,-.014],[1.34,.192,.141,-.024],[1.428,.238,.128,-.028],[1.478,.209,.128,-.019],[1.521,.129,.114,.015],[1.55,.064,.08,.041]]
 for(let k=1;k<widths.length;k++){
  const [y,w,d,z]=widths[k-1],r=widths[k]
  const count=Math.ceil((r[0]-y)/.024)
  for(let i=0;i<count;i++){
   const t=i/count
   body.push([T.MathUtils.lerp(y,r[0],t),T.MathUtils.lerp(w,r[1],t),T.MathUtils.lerp(d,r[2],t),T.MathUtils.lerp(z,r[3],t)])
  }
 }
 loft(spine,body,coat,48,(x,y,z,a)=>{
  const [u,v,w,g]=folds(x,y,z,a)
  const ribs=clamp((y-1.11)*12)*clamp((1.435-y)*15)*sin(105*y+Math.abs(x)*18+cos(a))
  const seam=Math.abs(x-.014*sin(7*y))<.017&&z>0
  return [u,v,w+.005*ribs*cos(a),g*(seam?.27:1+ribs*.18)]
 },[.93,1.2])
 // Strips of the frayed hem
 for(let i=0;i<13;i++){
  const a=i*2.4,r=.003+rand()*.013,h=.34+rand()*.31
  const strips:Ring[]=[]
  for(let n=0;n<7;n++){
   const y=h+(.85-h)*n/6
   strips.push([y,r*(.24+n*.15),.005,.014+cos(a)*(.258-.098*n/6),sin(a)*(.247-.051*n/6)+.012*sin(y*25+a)])
  }
  loft(hip,strips,0x29251d,5)
 }
 loft(neck,[[1.452,.092,.078,.029],[1.53,.078,.082,.062],[1.58,.060,.068,.103],[1.66,.065,.060,.127]],0x787263,22,undefined,[1.47,1.55])
 // Sagging jaw, deep sockets and a narrow bridge, mostly behind the hair.
 loft(head,[[1.537,.012,.014,.195],[1.553,.04,.055,.18],[1.574,.059,.071,.172],[1.59,.066,.083,.162],[1.607,.07,.092,.152],[1.625,.078,.107,.144],[1.64,.080,.103,.142],[1.65,.083,.105,.138],[1.663,.083,.105,.137],[1.676,.084,.109,.14],[1.699,.086,.107,.139],[1.728,.088,.102,.136],[1.762,.077,.093,.132],[1.791,.051,.058,.131],[1.802,.002,.003,.13]],skin,48,(x,y,z,a)=>{
  const socket=Math.exp(-((Math.abs(x)-.038)**2/.00049+(y-1.659)**2/.00031))*clamp(cos(a)*2)
  const nose=Math.exp(-(x*x/.00010+(y-1.625)**2/.00087))*clamp(cos(a)*2)
  const mouth=Math.exp(-(x*x/.0011+(y-1.591-Math.abs(x)*.13)**2/.00008))*clamp(cos(a)*2)
  return [x,y,z-.025*socket+.024*nose-.019*mouth,clamp(1.02-2.3*socket-1.9*mouth,.014,1)]
 })
 loft(head,[[1.566,.082,.074,.071],[1.64,.094,.099,.098],[1.712,.099,.111,.134],[1.77,.091,.092,.132],[1.799,.061,.064,.131],[1.812,.022,.021,.131],[1.813,.001,.001,.131]],0x15120f,32)
 for(let i=0;i<55;i++){
  const a=2*pi*(i+.22*rand())/55,front=clamp(cos(a)*2)
  const h=1.36+rand()*.19+front*.067,flow=.052*(rand()-.5)
  const hair:Ring[]=[]
  for(let k=0;k<=11;k++){
   const t=k/11,y=h+(1.812-h)*t
   const r=.107*Math.sqrt(clamp(1-((Math.max(0,y-1.697))/.116)**2))
   const w=(.001+.013*Math.sin(pi*t)**.54)*(.88+.21*rand())
   const X=.94*r*sin(a)+flow*(1-t)+.008*sin(12*t+a*5)+front*.021*(1-t)
   const Z=.134+r*cos(a)*1.13+front*(1-t)*.061+.009*sin(18*t+a*2)
   hair.push([y,w,w*.64,Z,X])
  }
  loft(head,hair,i%5?0x110e0b:0x231e14,5)
 }
 const sides=[-1,1].map(side=>{
  const arm=joint(side*.207,1.421,.002,spine),elbow=joint(side*.24,1.024,-.027,arm)
  const wrist=joint(side*.244,.642,.026,elbow)
  const thigh=joint(side*.088,.914,0,hip),knee=joint(side*.094,.488,.018,thigh),ankle=joint(side*.096,.095,0,knee)
  const limb=(j:Joint,rows:Ring[],tone:number,n=18,blend?:[number,number],crease=false)=>{
   loft(j,rows.map(([y,w,r,z,x=0])=>[y,w,r,z,x*side]),tone,n,crease?((x,y,z,a)=>{
    const f=sin(57*y+cos(3*a)*1.42+z*2)+.55*sin(6*a+11*y)
    return [x+.005*sin(a)*f,y+.005*sin(a*3+9*y),z+.006*cos(a)*f,.88+f*.23]
   }):((x,y,z,a)=>{
    const grime=clamp((y-.53)*6)
    const vein=.0025*sin(7*a+9*y+sin(28*y))
    return [x+sin(a)*vein,y,z+cos(a)*vein,(.32+grime*.43)*(.74+.25*sin(5*a+27*y+side*2))]
   }),blend)
  }
  limb(arm,[[.97,.044,.057,-.027,.239],[1.037,.053,.058,-.024,.239],[1.082,.054,.06,-.018,.236],[1.17,.052,.059,-.014,.228],[1.29,.061,.072,-.009,.225],[1.37,.074,.081,-.003,.216],[1.429,.074,.084,0,.203],[1.478,.058,.052,-.007,.196],[1.493,.006,.02,-.009,.183]],coat,23,[1.49,1.377],true)
  limb(elbow,[[.627,.027,.02,.025,.244],[.69,.028,.027,.021,.246],[.774,.033,.039,.005,.248],[.889,.043,.05,-.012,.246],[.953,.047,.048,-.02,.244],[1.035,.037,.039,-.026,.24]],skin,18,[1.04,.966])
  const cuff=side>0?.853:.711
  limb(elbow,[[cuff,.049,.054,.005,.247],[cuff+.03,.053,.064,0,.246],[.889,.055,.061,-.018,.245],[.925,.063,.071,-.016,.246],[.99,.052,.059,-.026,.242],[1.057,.042,.053,-.025,.24]],coat,22,[1.057,.961],true)
  limb(wrist,[[.523,.012,.042,.04,.248],[.552,.023,.049,.034,.25],[.599,.026,.045,.032,.246],[.641,.025,.028,.025,.244],[.655,.019,.02,.02,.243]],0x948778,14,[.655,.613])
  for(let i=0;i<5;i++){
   const z=.002+i*.023,y=i===4?.501:.426+Math.abs(1-i)*.012
   limb(wrist,[[y,.003,.003,z+.025,.222],[y+.008,.007,.007,z+.021,.228],[y+.036,.008,.009,z+.007,.243],[y+.061,.009,.009,z,.25],[i===4?.601:.558,.013,.012,z,i===4?.232:.25]],0x877b6b,8)
  }
  limb(thigh,[[.46,.061,.076,.02,.097],[.53,.065,.076,.017,.096],[.615,.078,.084,.015,.096],[.735,.083,.092,.008,.091],[.834,.091,.101,0,.088],[.951,.079,.095,0,.08]],cloth,20,[.95,.824],true)
  limb(knee,[[.086,.041,.045,0,.096],[.181,.044,.055,-.01,.096],[.244,.053,.061,-.009,.096],[.345,.062,.074,-.005,.101],[.404,.058,.072,.005,.101],[.481,.061,.077,.016,.094],[.539,.052,.056,.016,.094]],cloth,18,[.53,.448],true)
  limb(ankle,[[.007,.046,.128,.071,.096],[.021,.055,.14,.071,.096],[.052,.057,.136,.07,.096],[.075,.055,.119,.052,.096],[.119,.046,.066,.001,.096],[.19,.048,.054,-.008,.096]],boot,20,[.17,.092])
  return {arm:arm.bone,elbow:elbow.bone,wrist:wrist.bone,thigh:thigh.bone,knee:knee.bone,ankle:ankle.bone,side}
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.setIndex(indices);geo.computeVertexNormals()
 // Mottled silt, runoff and grit, in the bind pose so the surface follows skinning.
 const pixels=new Uint8Array(256*256*4)
 const field=Float32Array.from({length:256*256},rand)
 const value=(x:number,y:number)=>field[(x&255)+256*(y&255)]
 function noise(x:number,y:number){
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
  return (value(i,j)*(1-u)+value(i+1,j)*u)*(1-v)+(value(i,j+1)*(1-u)+value(i+1,j+1)*u)*v
 }
 for(let i=0;i<65536;i++){
  const x=i%256,y=i>>8
  const stain=noise(x/24,y/33)*.36+noise(x/3,y/14)*.26+noise(x/4,y/5)*.24+rand()*.32
  const v=clamp(1.7*stain-.44,.035,1),rust=clamp((noise(x/16,y/24)-.5)*.69)
  pixels.set([v*255,v*(252-rust*130),v*(248-rust*159),255],4*i)
 }
 const grain=new T.DataTexture(pixels,256,256)
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true
 grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:grain,bumpMap:grain,bumpScale:.006,roughness:.72,side:T.DoubleSide})
 const mesh=new T.SkinnedMesh(geo,mat)
 mesh.add(hip.bone);mesh.bind(new T.Skeleton(bones))
 mesh.receiveShadow=mesh.castShadow=true
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.92,0),1.42)
 const shade=new T.DataTexture(Uint8Array.from({length:64*64*4},(_,i)=>{
  const x=(i>>2)%64-32,y=(i>>8)-32
  return i%4===3?Math.round(215*Math.exp(-(x*x+y*y)/198)):0
 }),64,64)
 shade.needsUpdate=true
 const contact=new T.Mesh(new T.PlaneGeometry(1.13,1.35,6,6).rotateX(-pi/2),
  new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 mesh.add(contact)
 return {mesh,contact,hip:hip.bone,spine:spine.bone,neck:neck.bone,head:head.bone,sides}
}

export class Shadow {
 private actor?:ReturnType<typeof makeFigure>
 private scene:T.Scene
 private time=0
 private stride=0
 private run=0
 private look=0
 private tilt=0
 private lean=0
 constructor(scene:T.Scene){this.scene=scene}
 prepare(){
  if(this.actor)return
  this.actor=makeFigure();this.actor.mesh.visible=false
  this.scene.add(this.actor.mesh)
 }
 clear(){
  if(this.actor)this.actor.mesh.visible=false
  this.look=this.time=this.stride=this.run=this.tilt=this.lean=0
 }
 pose(e:Echo|undefined,dt:number,p:P){
  if(!e){
   const dirty=!!this.actor?.mesh.visible
   if(dirty)this.clear()
   return dirty
  }
  this.prepare()
  const {mesh,contact,hip,spine,neck,head,sides}=this.actor!
  const {x,z}=e.point,y=ground(x,z)
  mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.y=pi-e.heading
  this.time+=dt
  const bed=contact.geometry.attributes.position
  for(let i=0;i<bed.count;i++){
   const u=bed.getX(i),v=bed.getZ(i)
   bed.setY(i,ground(x-u*cos(e.heading)+v*sin(e.heading),z-u*sin(e.heading)-v*cos(e.heading))-y+.015)
  }
  bed.needsUpdate=true
  const t=this.time,breath=sin(t*2.7+.44*sin(1.43*t)),still=e.mode==='observe'||e.mode==='ambush'
  const ease=1-Math.exp(-dt*10)
  this.stride+=(clamp(e.speed/1.26)-this.stride)*ease
  this.run+=(clamp((e.speed-1.6)/1.88)-this.run)*ease
  this.tilt+=((still?.27:-.095)-this.tilt)*dt*3.4
  const space=clamp((wall(e.point).d-.36)/.33)
  this.lean=clamp(this.lean+(e.peek-this.lean)*(1-Math.exp(-dt*3.3)),-space,space)
  const look=e.mode==='ambush'?0:clamp(wrap(yaw(e.point,p)-e.heading),-1.02,1.02)
  this.look+=clamp(look-this.look,-dt*2,dt*2)
  const run=this.run,gait=this.stride,cycle=e.phase*pi
  const lower=clamp(1.88-high(x,z),0,.28)
  const flex=.035+lower+.027*run+gait*(.032-.034*sin(cycle)**2)
  hip.position.y=.914-flex
  hip.position.x=gait*.028*sin(cycle)
  hip.rotation.set(.019,.096*gait*cos(cycle),-.042*gait*sin(cycle))
  spine.rotation.set(.29+run*.16+breath*.017,.12*gait*-cos(cycle)+.084,.093+.043*gait*sin(cycle)+this.lean*.24)
  neck.rotation.set(.137+.068*sin(t*.71)-.22*run,this.look*.31,-.17+this.tilt)
  head.rotation.set((still?.14:-.205)-.21*run+breath*.014,this.look*.69,this.tilt+.07)
  for(const {arm,elbow,wrist,thigh,knee,ankle,side} of sides){
   const a=((e.mode==='ambush'?2-e.phase%2:e.phase)+(side<0?1:0))%2,flight=Math.max(0,-sin(pi*a))
   const stroke=(a<1?1-a*2:-cos(pi*(a-1)))*gait
   // Feet remain planted during stance. Solve a two-link leg to the floor
   // elevation at the heel, lift the trailing heel for the swing phase.
   const reach=stroke*(.284+.092*run)+.033*side*(1-gait)
   const height=ground(x+sin(e.heading)*reach-side*.096*cos(e.heading),z-cos(e.heading)*reach-side*.096*sin(e.heading))-y
   const drop=.819-flex-height-flight*gait*(.115+.136*run)
   const span=clamp(Math.hypot(reach,drop),.11,.8189)
   const bend=Math.acos(clamp((span*span-.426**2-.393**2)/(2*.426*.393),-1,1))
   thigh.rotation.x=-Math.atan2(reach,drop)-Math.atan2(.393*sin(bend),.426+.393*cos(bend))-.019
   knee.rotation.x=bend
   ankle.rotation.x=-thigh.rotation.x-bend-.019+flight*.41*gait
   const reachOut=Math.max(0,-side*this.lean)
   arm.rotation.set(-.19+stroke*(.38+.35*run)+.132*side+.48*reachOut,.09*side,side*(.061+.058*run+.31*reachOut)-.07)
   elbow.rotation.x=-.29-.61*run-.15*stroke-.19*side
   wrist.rotation.set(.15+sin(2.2*t+side)*.04,-.11*side,-.06*side)
  }
  return true
 }
}
