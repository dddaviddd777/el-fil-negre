import {Vehicles} from './vehicle.ts'
import {Hands} from './hands.ts'
import {Moisture} from './moisture.ts'
import {bottom} from './depth.ts'
import {quarry,items,shafts,monuments} from './quarry.ts'
import {furnish} from './chambers.ts'
import {rooms,roomAt,throats} from './explore.ts'
import {Air} from './air.ts'
import {Resolution} from './quality.ts'
import {well,lower,upper} from './pilot.ts'
import {Lantern} from './torch.ts'
import * as T from 'three'
import {random,inscription,stone,cookie,tex} from './materials.ts'
import {cranium,condyle,ossuaryMaterial} from './ossuary.ts'
import {fragment,weather} from './stonework.ts'
import {P,clamp,mix,paths,edges,sites,doors,portalPose,sections,point,ground,high,at,locate,dist,wall,yaw,on,blocks,points,closeBy,chambers} from './level.ts'
const rand=random(1967),N=14
const props=new Map<number,((b:Batch)=>void)[]>()
const key=(x:number,z:number)=>Math.floor(x/N)*10000+Math.floor(z/N)
function queue(p:P,f:(b:Batch)=>void){const k=key(p.x,p.z);if(!props.has(k))props.set(k,[]);props.get(k)!.push(f)}
const slabs=stone('stone_block_wall',0xe8e3d8,1.08)
const rock=stone('rock_face',0xb7b9b8,1.04)
const old=stone('old_stone_wall_02',0xe4ddca,1.08)
slabs.color.setRGB(3.55,5.2,8.35)
rock.color.setRGB(1.37,1.77,2.52)
old.color.setRGB(1.22,1.3,1.4)
const rough=stone('medieval_wall_02',0xffffff,.82),rubble=stone('castle_wall_slates',0xffffff,1.2)
rough.color.setRGB(1.48,1.46,1.44)
rubble.color.setRGB(.82,.78,.74)
const grains=stone('medieval_wall_02',0xffffff,1.12);grains.color.setRGB(1.46,1.52,1.58)
const flints=[fragment(3),fragment(13),fragment(120)]
for(const m of [slabs,rock,old,rough,rubble])weather(m)
const floor=weather(stone('gravel_floor',0xc6bda8,.82),true)
floor.color.setRGB(.66,.76,.84)
// The shallow water has a local reflection plane. Only draw a second, smaller
// view within sight of a flooded passage. Hide the bed in the reflected pass.
const ripple={value:new T.Vector3(0,0,-100)}
const wet=floor.clone()
wet.normalMap=null;wet.map=null;wet.roughness=.154;wet.color.setRGB(.042,.073,.065)
const poolHeight=ground(well.x,well.z)+.304
const poolRoutes=sections.flat().filter(s=>s.k===3)
const waterTime={value:0},reflectionFrame={value:new T.Matrix4()},sheenGain={value:0}
const reflection=new T.WebGLRenderTarget(544,320,{depthBuffer:true})
const mirror=new T.PerspectiveCamera()
wet.customProgramCacheKey=()=>'undergroundWater'
wet.onBeforeCompile=shader=>{
 shader.uniforms.uTime=waterTime;shader.uniforms.footRing=ripple
 shader.uniforms.pool={value:new T.Vector2(well.x,well.z)}
 shader.uniforms.waterScene={value:reflection.texture}
 shader.uniforms.frame=reflectionFrame
 shader.uniforms.gain=sheenGain
 shader.vertexShader='varying vec3 waterP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n waterP=position;')
 shader.fragmentShader='varying vec3 waterP; uniform float uTime; uniform vec3 footRing; uniform vec2 pool; uniform sampler2D waterScene; uniform mat4 frame; uniform float gain;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
 float t=uTime;
 vec2 st=waterP.xz;
 float w=.035*sin(dot(st,vec2(14.,8.))+t*1.7+sin(st.x*7.))+.019*cos(dot(st,vec2(12.,9.))-t*2.);
 float e=.021*sin(dot(st,vec2(-21.,26.))+t*1.3+2.*sin(st.y*3.1))+.008*cos(dot(st,vec2(42.,37.))-t*3.);
 float ring=length(fract(st/2.7+.2)-.5);
 float phase=fract(.473*t+dot(floor(st/2.7+.2),vec2(.81,.52)));
 float drop=.072*sin(127.*(ring-phase*.39))*exp(-43.*abs(ring-phase*.39))*(1.-phase);
 float age=t-footRing.z;
 vec2 delta=st-footRing.xy;
 float rippleR=length(delta)-age*.83;
 if(age>=0.&&age<1.6){
  vec2 kick=delta/max(.02,length(delta))*sin(rippleR*48.)*exp(-abs(rippleR)*6.)*.23*(1.-age*.625);
  w+=kick.x;e+=kick.y;
 }
 float radius=distance(st,pool);
 if(radius<1.){
   float wave=mod(t,3.8)*.72;
   float ring2=radius-wave;
   drop=.088*sin(75.*ring2)*exp(-17.*abs(ring2));
   w=w*.17+drop;e=e*.24+.5*drop;
 }
 normal=normalize(normal+mat3(viewMatrix)*vec3(w+drop,0.,e+drop));
 `).replace('#include <opaque_fragment>',`
 vec4 proj=frame*vec4(waterP,1.);
 vec2 coord=.5+.5*proj.xy/max(.001,proj.w);
 vec2 disturbance=vec2(w*.33+e*.07, e*.35+w*.4+drop*.68);
 float glide=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 vec3 reflected=texture2D(waterScene,clamp(coord+disturbance,vec2(.002),vec2(.998))).rgb;
 outgoingLight=outgoingLight*(.42-.27*glide)+gain*reflected*(.43+.56*glide)*vec3(.78,.89,.97);
 if(radius<1.)outgoingLight+=vec3(.021,.044,.046)*(.28+1.-smoothstep(.16,.59,radius))*(1.+drop*6.);
 #include <opaque_fragment>`)
}
const mirrorEye=new T.Vector3(),mirrorAim=new T.Quaternion()
let mirrorTime=-1,mirrorLight=-1
function reflectWater(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,now:number,light:number){
 const p=camera.position,q=locate(p,poolRoutes)
 const wellDistance=dist(well,p)
 sheenGain.value=Math.max(clamp((12-q.d)/6),clamp((5-wellDistance)/2))
 if(!sheenGain.value)return
 // Surface ripples remain animated between reflection updates.
 if(now-mirrorTime<.085&&Math.abs(light-mirrorLight)<.4&&mirror.aspect===camera.aspect&&mirrorEye.distanceToSquared(p)<.00001&&mirrorAim.angleTo(camera.quaternion)<.003)return
 mirrorTime=now;mirrorLight=light;mirrorEye.copy(p);mirrorAim.copy(camera.quaternion)
 const surface=wellDistance<5?poolHeight:ground(q.x,q.z)+.095
 mirror.position.set(p.x,2*surface-p.y,p.z)
 mirror.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
 mirror.aspect=camera.aspect;mirror.near=.04;mirror.far=29;mirror.fov=camera.fov+8
 mirror.updateProjectionMatrix();mirror.updateMatrixWorld()
 reflectionFrame.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 wet.visible=floor.visible=camera.visible=false
 renderer.setRenderTarget(reflection)
 renderer.render(scene,mirror)
 renderer.setRenderTarget(null)
 wet.visible=floor.visible=camera.visible=true
}
const ivory=ossuaryMaterial()
ivory.shadowSide=T.BackSide
// Transfer mineral colour variation from a CC0 Paris ossuary photograph to the tips.
const shaft=new T.CylinderGeometry(.61,.86,1,7,5).rotateZ(Math.PI/2)
const shaftPos=shaft.attributes.position
const shaftCol=[]
for(let i=0;i<shaftPos.count;i++){
 const x=shaftPos.getX(i)
 shaftPos.setY(i,shaftPos.getY(i)+.29*Math.sin(x*5))
 const tint=.62+.29*shaftPos.getZ(i)
 shaftCol.push(tint,tint,tint)
}
shaft.setAttribute('color',new T.Float32BufferAttribute(shaftCol,3))
const boneTip=condyle(),tipMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,map:tex('ossuaire-paris.jpg',true)})
tipMat.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 float mineral=dot(texture2D(map,vMapUv).rgb,vec3(.39,.5,.11));
 diffuseColor.rgb*=.49+mineral*1.72;`)
}
const rails=new T.MeshStandardMaterial({roughness:.43,metalness:.43,vertexColors:true})
const plain=new T.MeshStandardMaterial({roughness:.84,vertexColors:true,side:T.DoubleSide})
const guideInk=plain.clone(),forkInk=plain.clone()
function chalk(n:number){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const ctx=canvas.getContext('2d')!
 ctx.lineCap=ctx.lineJoin='round'
 for(let r=0;r<3;r++){
  ctx.beginPath();ctx.lineWidth=7-r*2;ctx.strokeStyle=['#311e18cd','#592d1b','#a8633b'][r]
  if(!n)ctx.arc(64+r,64-r,48,0,Math.PI*2)
  else for(const [x,y] of n===1?[[64,15],[118,108],[12,108],[64,15]]:[[64,8],[110,64],[64,118],[18,64],[64,8]])ctx.lineTo(x+r,y-r)
  ctx.stroke()
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const marks=[0,1,2].map(chalk)
const inscriptions=marks.map(map=>new T.MeshStandardMaterial({map,roughness:.96,alphaTest:.32,side:T.DoubleSide}))
const railing=new T.MeshStandardMaterial({roughness:.65,metalness:.34,vertexColors:true})
const patina=new T.MeshStandardMaterial({metalness:.57,roughness:.57,vertexColors:true})
patina.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 rustP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rustP=position;')
 shader.fragmentShader='varying vec3 rustP;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
  vec3 u=rustP*39.;
  float tarnish=sin(u.x+u.y*.42+sin(u.z*1.4))*cos(u.z-u.y*.88+sin(u.x*2.7));
  float pits=fract(sin(dot(floor(rustP*485.),vec3(.232,.194,.177)))*638.213);
  diffuseColor.rgb*=mix(vec3(.32,.23,.17),vec3(.86,.99,.96),smoothstep(-.4,.32,tarnish+pits*.4))*(.62+.6*pits);
 `);
}
const lamps=new T.MeshBasicMaterial({color:0xffdd9b})
const {geo:skullGeo,mid:skullMid,far:skullFar,mat:skullMat}=cranium()
const stoneGeo=new T.DodecahedronGeometry(1,0)
const stoneMat=new T.MeshStandardMaterial({roughness:.91,flatShading:true})
const unit=new T.BoxGeometry(1,1,1).toNonIndexed(),plane=new T.PlaneGeometry().toNonIndexed()
const cylinders=new Map<number,T.BufferGeometry>()
const signs=new Map<string,T.Material>()
const lightPos:T.Vector3[]=[],lampWatts=new Map<T.Vector3,number>()
function source(x:number,y:number,z:number,watts:number){const v=new T.Vector3(x,y,z);lightPos.push(v);lampWatts.set(v,watts)}
const dim=new T.Color(),ta=new T.Vector3(),tb=new T.Vector3(),obj=new T.Object3D()
type Pack={p:number[],u:number[],c:number[],idx:number[]}
export class Batch {
 root=new T.Group()
 buffers=new Map<T.Material,Pack>()
 groups=new Map<T.BufferGeometry,{m:T.Matrix4[],c:T.Color[],material:T.Material}>()
 pack(material:T.Material){
  if(!this.buffers.has(material))this.buffers.set(material,{p:[],u:[],c:[],idx:[]})
  return this.buffers.get(material)!
 }
 instance(geo:T.BufferGeometry,material:T.Material,x:number,y:number,z:number,rx:number,ry:number,rz:number,sx:number,sy:number,sz:number,col:number){
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(sx,sy,sz);obj.updateMatrix()
  if(!this.groups.has(geo))this.groups.set(geo,{m:[],c:[],material})
  const g=this.groups.get(geo)!;g.m.push(obj.matrix.clone());g.c.push(new T.Color(col))
 }
 item(geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,a=0,col=0xffffff,tilt=0){
  const q=this.pack(m),p=geo.attributes.position,u=geo.attributes.uv,base=q.p.length/3
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,-a,tilt,'YXZ');obj.updateMatrix()
  const round=geo!==unit&&geo!==plane
  const textured=m===rock||m===slabs||m===old||m===ivory||m===rubble||m===rough
  dim.setHex(col)
  for(let i=0;i<p.count;i++){
   ta.fromBufferAttribute(p,i).applyMatrix4(obj.matrix)
   q.p.push(ta.x,ta.y,ta.z);q.idx.push(base+i)
   q.u.push(u.getX(i)*(textured?w*(round?3.5:.48):1),u.getY(i)*(textured?h*.48:1))
   q.c.push(dim.r,dim.g,dim.b)
  }
 }
 box(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,a=0,col=0xffffff,tilt=0){this.item(unit,m,x,y,z,w,h,d,a,col,tilt)}
 cyl(m:T.Material,p:P,y:number,r:number,h:number,color:number,rt=r){
  const k=Math.round(rt/r*100)
  if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(k/100,1,1,20).toNonIndexed())
  this.item(cylinders.get(k)!,m,p.x,y,p.z,r,h,r,0,color)
 }
 label(p:P,angle:number,y:number,w:number,lines:string[],dark=false,graffiti=false,aspect=0){
  const k=lines.join(' ')+dark+graffiti
  if(!signs.has(k))signs.set(k,inscription(lines,dark,graffiti))
  this.item(plane,signs.get(k)!,p.x,y,p.z,w,w*(aspect||(graffiti?.5:lines.length>2?.65:lines.length>1?.46:.234)),1,angle)
 }
 finish(){
  for(const [m,g] of this.buffers){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(g.u,2))
   geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));geo.setIndex(g.idx);geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,m);mesh.castShadow=m!==lamps&&m!==floor&&m!==wet;mesh.receiveShadow=true;this.root.add(mesh)
  }
  for(const [geo,g] of this.groups){
   // Split long galleries into short batches so the near detail doesn't extend around corners.
   const cell=geo===skullGeo||geo===boneTip||geo===shaft
   const batches=new Map<number,number[]>()
   g.m.forEach(({elements:e},i)=>{
    const bin=cell?Math.floor(e[12]/3.5)*65536+Math.floor(e[14]/3.5):0
    if(!batches.has(bin))batches.set(bin,[])
    batches.get(bin)!.push(i)
   })
   for(const indices of batches.values()){
    const mesh=new T.InstancedMesh(geo,g.material,indices.length)
    indices.forEach((j,i)=>{mesh.setMatrixAt(i,g.m[j]);mesh.setColorAt(i,g.c[j])})
    mesh.castShadow=geo===skullGeo;mesh.receiveShadow=true;this.root.add(mesh)
   }
  }
  return this.root
 }
}
function patch(q:Pack,i:number,w:number,reverse=false){
 if(reverse)q.idx.push(i,i+1,i+w,i+w,i+1,i+w+1)
 else q.idx.push(i,i+w,i+1,i+w,i+w+1,i+1)
}
function topSample(X:number,Z:number){
 const noise=Math.sin(X*33.19+Z*18)*Math.cos(Z*33.98-X*3.47)
 return ground(X,Z)+high(X,Z)+noise*.064
}
function roof(x:number,z:number){
 const d=N/20,X=Math.floor(x/d)*d,Z=Math.floor(z/d)*d,u=(x-X)/d,v=(z-Z)/d
 const n=topSample(X+d,Z),m=topSample(X,Z+d)
 if(u+v<=1)return topSample(X,Z)*(1-u-v)+n*u+m*v
 return topSample(X+d,Z+d)*(u+v-1)+n*(1-v)+m*(1-u)
}
const cup=sections[58][1].b
const chapelAngle=yaw(sections[58][1].a,cup)
const crossPos=on(sections[58][1],sections[58][1].len+2.012)
const signCentres=sites.map((p,i)=>{
 const side=i%2===0?-1:1,a=at(points[i]+(i===0?2.4:0))
 return wall({x:a.x+Math.cos(a.angle)*side*.79,z:a.z+Math.sin(a.angle)*side*.79})
})
function terrain(b:Batch,x:number,z:number){
 const n=20
 const bed=b.pack(floor),roof=b.pack(rock),base=bed.p.length/3,upperBase=roof.p.length/3
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const X=x+j*N/n,Z=z+i*N/n
   const near=locate({x:X,z:Z})
   const damp=near.s.k===3&&near.d<1.6
   const a=clamp(1.14-near.d*(near.s.k===1?.4:.64),.25,1)*(damp?.6:1)
   const f=ground(X,Z),noise=Math.sin(X*33.19+Z*18)*Math.cos(Z*33.98-X*3.47)
   const low=near.s.k===4&&near.d<1.7&&!roomAt({x:X,z:Z})&&locate({x:X,z:Z},sections[0]).d>3
   bed.p.push(X,f+noise*.012,Z)
   roof.p.push(X,f+(low?1.55+noise*.075:high(X,Z)+noise*.064),Z)
   bed.c.push(a,a,a);roof.c.push(a,a,a)
   bed.u.push(X/2.75,Z/2.75);roof.u.push(X/3.9,Z/3.9)
   if(i<n&&j<n){
    const idx=i*(n+1)+j
    patch(bed,base+idx,n+1,false);patch(roof,upperBase+idx,n+1,true)
   }
 }
}
function floorLamp(p:P,flux=3.65){
 const y=ground(p.x,p.z)
 source(p.x,y+.215,p.z,flux)
 queue(p,b=>{
  b.cyl(patina,p,y+.008,.051,.019,0x645645)
  b.cyl(lamps,p,y+.022,.032,.011,0xffffff)
 })
}
function strata(){
 // Different quarry practices leave different overhead reinforcements.
 for(let t=38;t<1480;t+=6.37){
  const u=at(t)
  if(t>620&&t<780||wall(u).d>1.46||sites.some(s=>dist(s,u)<5))continue
  const w=Math.min(wall(u).d+.07,1.42),angle=u.angle
  const offset=(side:number,d:number)=>({x:u.x+side*Math.cos(angle)+d*Math.sin(angle),z:u.z+side*Math.sin(angle)-d*Math.cos(angle)})
  queue(u,b=>{
   const g=ground(u.x,u.z),r=random(t*460)
   if(t<625){
    const y=g+Math.max(1.99,high(u.x,u.z)-.23)
    for(const side of [-1,1]){
     const v=offset(side*(w-.11),0)
     for(let j=0;j<7;j++){
      const dy=(y-g)/7
      b.box(t<202?rough:old,v.x,g+(j+.5)*dy,v.z,.22+r()*.05,dy-.006,.33+r()*.09,angle,0xb9a584,.024*r())
     }
     b.box(old,v.x,y-.1,v.z,.38,.16,.53,angle,0xe2d6c3)
    }
    for(const s of [-1,1]){
     const c=offset(s*(w+.21)*.5,0)
     b.box(rough,c.x,y+.099,c.z,w+.2,.34,.45,angle,0x948470)
    }
    if(t>438&&t<550){
     for(const side of [-1,1]){
      const v=offset(side*(w-.215),0)
      for(let j=0;j<4;j++)b.box(patina,v.x,g+j*.43+.29,v.z,.027,.039,.41,angle,0x532c1a)
     }
    }
   }else if(t>818&&Math.sin(t*.16)>.12){
    const v=offset((r()<.5?-1:1)*(w-.105),0)
    for(let i=0;i<6;i++)b.box(old,v.x,g+.201+i*.38,v.z,.22,.376,.41,angle,0x9c8b73)
    b.box(rough,v.x,g+2.32,v.z,.36,.19,.56,angle,0xdac6a7)
   }
   for(let j=0;j<15;j++){
    const v=offset((r()<.5?-1:1)*(.59+r()*.29)*w,r()*4-2)
    const size=.034+r()*.099
    b.instance(flints[j%3],grains,v.x,ground(v.x,v.z)+.004,v.z,r()*.2,r()*6,r()*.17,size,.014+.29*size,size*.67,0x847564)
   }
   if(t>50&&r()>.55){
    // Torn edges in puddles leave some of the path dry.
    const v=b.pack(wet),base=v.p.length/3,mid=offset(r()*.4-.2,1.86)
    for(let i=-1;i<17;i++){
     const a=i/16*Math.PI*2,f=i<0?0:1+.16*Math.cos(a*3+1)+.08*Math.sin(a*7)
     const x=mid.x+Math.sin(a)*f*.26,z=mid.z+Math.cos(a)*f*.41
     v.p.push(x,ground(x,z)+.007,z);v.u.push(x,z);v.c.push(.77,.8,.82)
     if(i>0)v.idx.push(base,base+i,base+i+1)
    }
   }
  })
 }
 for(const {p,s,d,angle} of throats)queue(p,b=>{
  for(let i=-3;i<=3;i++){
   const v=on(s,d+i*.19)
   b.box(rock,v.x,ground(v.x,v.z)+1.285,v.z,1.65,.91+i%2*.076,.232,angle,0x827565,i*.033)
   for(const side of [-1,1]){
    const a=on(s,d+i*.19,side*.48)
    b.box(rough,a.x,ground(a.x,a.z)+.413,a.z,.22,.95,.206,angle,0xa6967f)
   }
  }
 })
}
function prepare(){
 strata()
 // Masonry crossing under the aqueduct. Keep the centreline clear.
 for(const side of [-1,1])for(let n=0;n<3;n++){
  const p=at(points[2]+side*(2.06+n*.657)),a=p.angle,g=ground(p.x,p.z)
  queue(p,b=>{
   for(let k=-6;k<=6;k++){
    const t=k*.239,u=1.029*Math.sin(t)
    b.box(old,p.x+Math.cos(a)*u,g+1.53+Math.cos(t)*.77,p.z+Math.sin(a)*u,.237,.314,.648,a,k===0?0xe9d5a9:0xb6a382,-t)
   }
   for(const s of [-1,1]){
    const x=p.x+s*.99*Math.cos(a),z=p.z+s*.99*Math.sin(a)
    for(let j=0;j<5;j++)b.box(slabs,x,g+j*.316+.14,z,.302,.309,.647,a,0xb6a386)
    b.box(rough,x,g+1.595,z,.42,.172,.661,a,0xdfc9a6)
   }
  })
 }
 // A pair of old recessed rails and timber sleepers in the quarry workshop.
 const shop=sites[3],heading=shop.angle
 for(let j=-5;j<=5;j++){
  const t=j*.593,v={x:shop.x+Math.sin(heading)*t,z:shop.z-Math.cos(heading)*t}
  queue(v,b=>{
   b.box(rough,v.x,ground(v.x,v.z)-.004,v.z,1.35,.043,.144,heading,0x64503a)
   for(const s of [-1,1]){
    const x=v.x+.497*s*Math.cos(heading),z=v.z+.497*s*Math.sin(heading),y=ground(x,z)
    b.box(patina,x,y+.026,z,.069,.038,.608,heading,0x765034)
    b.cyl(patina,{x,z},y+.05,.018,.012,0x504537)
   }
  })
 }
 for(const s of [-1,1])floorLamp({x:shop.x+s*1.17*Math.cos(heading),z:shop.z+s*1.17*Math.sin(heading)},2.15)
 let run=0
 for(const e of edges){
  const pieces=Math.ceil(e.len/2.5),len=e.len/pieces
  for(let l=0;l<pieces;l++){
   const p=on(e,(l+.5)*len),near=locate(p)
   const k=near.s.k,isEntrance=dist(p,sites[5])<3.96
   const local=near.s.i<3
   const renewed=local&&(Math.abs(near.along-points[7])<6.45||Math.abs(near.along-points[9])<5.7)
   const basin=dist(p,well)<6.9
   const oss=k===1&&!isEntrance
   const flank=(near.s.dx*(p.z-near.z)-near.s.dz*(p.x-near.x))>0
   const isGallery=k===0&&near.along<626
   const fractured=k>1||isGallery&&!flank
   const m=oss?ivory:isEntrance?old:local?(flank?rough:rubble):isGallery?(flank?rough:rubble):k===0?slabs:k===2?rough:rock
   // Keep UVs local even when a wall is kilometres from the start. Otherwise
   // nearby texels collapse together, producing a stippled normal map.
   const tile=oss?(local?(renewed?1.16:1.28):1.49):m===rubble?3.15:k===0?2.45:3.65
   const uv=(run+len*l)%tile,seed=rand()*1e8

   const normalX=e.dz/e.len,normalZ=-e.dx/e.len
   const sign=(near.x-p.x)*normalX+(near.z-p.z)*normalZ<0?-1:1
   const face=Math.atan2(-normalX*sign,normalZ*sign)
   queue(p,b=>{
    const r=random(seed),v=b.pack(m),base=v.p.length/3,n=Math.max(2,Math.ceil(len/(oss?.135:.18))),h=oss?17:15
    const cap=(u:number,z:number)=>Math.min(high(u,z)-.13,(local?(basin?2.16:renewed?1.93:2.08):1.95)+.086*Math.sin(u*1.14-z*.4)+.097*Math.sin(z*.57+u*.36)+.032*Math.sin(u*4-z*5.3))
     const skullRow=(f:P,j:number)=>{
      const wobble=.035*Math.cos(f.x*1.5+f.z*.73)+.022*Math.sin(f.x*.6-f.z*2.3)
      if(dist(f,cup)<3.2){
       const left=(f.x-cup.x)*Math.cos(chapelAngle)+(f.z-cup.z)*Math.sin(chapelAngle)
       if(j===0)return .68+wobble*.64
       if(j===1)return 1.54+.249*Math.cos(left*2.9)+wobble
      }
      if(renewed)return (j===0?.73:j===1?1.34:cap(f.x,f.z)-.112)+wobble*.46
      if(local&&near.along>804){
       const band=Math.floor(near.along/41)%4
       if(band===1&&j<2)return .64+j*.74+.146*Math.cos(f.x*2.35+f.z*2.26)+wobble
       if(band===2&&j===1)return 1.29+.235*Math.abs(Math.sin(.83*f.x-.72*f.z))+wobble
       if(band===3&&j<2)return .71+.6*j+wobble*.46
      }
      if(local&&j===1)return 1.37+.124*Math.sin((f.x+f.z)*1.24)+wobble
      if(j===0)return .59+wobble*1.44
      if(j===1)return 1.43+.164*Math.sin(.53*f.x-.77*f.z)+wobble
      return cap(f.x,f.z)-.092
     }
    for(let i=0;i<=n;i++)for(let j=0;j<=h;j++){
     const delta=i/n*len
     const c=on(e,l*len+delta),t=j/h
     const Y=oss?-.06+t*(cap(c.x,c.z)+.06):-.14+t*3.23
     const wave=Math.sin(c.x*2.7+c.z*.97+Y*2.3)+.58*Math.cos(c.x-c.z*1.9-Y*3.8)
     const relief=(wave*.031+(r()-.47)*.092)*(fractured?1.5:oss?.64:.84)
     const nearText=Y>.95&&Y<1.93&&signCentres.some((q,i)=>i!==5&&Math.abs(q.x-c.x)<.94&&Math.abs(q.z-c.z)<.94)
     const inset=i===0||i===n?0:-sign*((nearText?relief*.18:relief)+(oss?.032:0))
     const a=on(e,l*len+delta,inset)
     const bed=local&&oss?(renewed?.31:.09):0
     const edge=oss?clamp((cap(c.x,c.z)-Y)*4.2):clamp((high(a.x,a.z)-Y)*2.1)
     const color=local&&oss?.68+.19*Math.sin(c.x*.84+c.z*.71)*Math.cos(Y*8):.78
     const course=oss&&local?Math.min(Math.abs(Y-skullRow(c,0)),Math.abs(Y-skullRow(c,1))):1
     const contact=(1-.52*Math.exp(-course*course/.009))*(nearText&&oss?.68:1)
     const shade=contact*(color+.17*Math.sin(a.x*1.35+a.z*.57+Y*.42)+relief*1.7)*(.21+.79*clamp((Y-bed)*2.83))*(.31+.69*edge)
     v.p.push(a.x,ground(a.x,a.z)+Y,a.z);v.c.push(shade,shade,shade)
     v.u.push((uv+delta)/tile,Y/(oss?(local?1.29:1.56):2.48))
     if(i<n&&j<h)patch(v,base+i*(h+1)+j,h+1,sign>0)
    }
    const nx=normalX*sign,nz=normalZ*sign
    const baseY=ground(p.x,p.z)
    for(let j=0;j<len*(oss?2:11);j++){
     const a=on(e,r()*len+l*len),d=.045+r()*.29
     a.x+=nx*d;a.z+=nz*d
     const rad=.009+r()**3*.033
     b.instance(stoneGeo,stoneMat,a.x,ground(a.x,a.z)+.003,a.z,r(),r()*4,r(),rad,.004+rad*.37,rad*.74,r()>.4?0x493f34:0x786952)
    }
    if((isGallery&&(fractured||near.along>418)||k===2&&Math.cos(p.x*.2+p.z*.083)>.74)&&len>.3&&near.d<1.46){
     const rows=7
     for(let j=0;j<rows;j++){
      const count=Math.ceil(len/(.38+r()*.43))
      for(let t=0;t<count;t++){
       if(r()>(k===0?.37:.25))continue
       const a=on(e,(t+.5)*len/count+l*len)
       const h=ground(a.x,a.z)+.157+.342*j+r()*.07
       if(h>.77&&h<2.1&&signCentres.some(q=>dist(q,a)<1.17))continue
       const offset=.014+r()*.065
       b.instance(flints[Math.floor(r()*3)],grains,a.x-nx*.092,h,a.z-nz*.092,r()*.27-.12,-face+r()*.135-.065,r()*.16-.08,len/count*(.91+r()*.16),.299+r()*.107,offset+.276,r()>.46?0xd7c9b3:0xf7eed4)
      }
     }
    }
    if(oss&&len>.065){
     // Behind the facing, the top course falls away into an unlit recess.
     b.box(rock,p.x-nx*.105,baseY+2.42,p.z-nz*.105,len+.046,1.58,.154,face,0x423e35)
     for(const row of [0,1,2]){
      const number=Math.floor(len/(.17+.009*Math.sin(p.x*.68+p.z*.33)))
      if(row===1&&!local&&dist(p,cup)>3.15&&dist(p,sites[6])>12&&Math.sin(p.x*.101+p.z*.08)<-.12)continue
      for(let j=0;j<number;j++){
       const a=on(e,(j+.44+r()*.12)*len/number+l*len),u=.905+r()*.216
       if(r()<(local?(renewed?.022:row===2?.21:.069):(row===2?.29:.078)))continue
       if((row===1||local&&row===2)&&signCentres.some((t,j)=>j>5&&dist(t,a)<(local?.56:.69)))continue
       const y=skullRow(a,row)
       const depth=local?.016+r()*.031:.05+r()*.032
       b.instance(skullGeo,skullMat,a.x+nx*depth,ground(a.x,a.z)+y+r()*.033,a.z+nz*depth,r()*.76-.32,-face+r()*1.14-.57,r()*.8-.37,u*(.91+.18*r()),u*(.86+.25*r()),u,[0xeedbc0,0xcbbb99,0x897460,0xb9ae8c,0xdcccb1][Math.floor(r()*5)])
      }
     }
     for(let j=0;j<len*(local?156:81);j++){
      const a=on(e,(r()+l)*len),ht=cap(a.x,a.z),h=j<len*15?ht-.042+r()*.044:.12+r()*(ht-.23)
      if(renewed&&h<.37)continue
      if(h<ht-.13&&(Math.abs(h-skullRow(a,0))<.087||Math.abs(h-skullRow(a,1))<.078))continue
      if(h>.9&&h<1.93&&signCentres.some(q=>dist(q,a)<.83))continue
      const dep=local?.012+r()*.033:.021+r()*.029
      b.instance(boneTip,tipMat,a.x+nx*dep,ground(a.x,a.z)+h,a.z+nz*dep,r()*.6-.3,-face+r()*.83-.39,r()*3.14,.033+r()*.016,.019+r()*.016,.027+r()*.047,r()>.4?0xb6a380:0x897656)
     }
     if(local){
      // Long bones rest across the recessed stacks, in broken courses.
      const randomBone=random(307+Math.abs(Math.floor(739*p.x+593*p.z)))
      for(let j=0;j<len*(renewed?9:6.4);j++){
       const u=(l+.08+.84*randomBone())*len,a=on(e,u)
       const h=.425+Math.floor(randomBone()*32)*.043
       if(Math.abs(h-skullRow(a,1))<.142||Math.abs(h-skullRow(a,0))<.124||signCentres.some(q=>dist(q,a)<.73))continue
       const width=.145+.245*randomBone(),tilt=(randomBone()-.5)*.63
       const x=a.x+nx*.053,z=a.z+nz*.053,y=ground(x,z)+h
       const tint=randomBone()>.45?0x84725a:0x635039
       b.instance(shaft,tipMat,x,y,z,0,-face,tilt,width,.016,.018,tint)
       for(const end of [-1,1]){
        const spread=end*.47*width
        b.instance(boneTip,tipMat,x+spread*Math.cos(face),y+spread*tilt,z+spread*Math.sin(face),.2,-face,tilt,.029,.026,.026,tint)
       }
      }
     }
     if(renewed){
      const cuts=Math.ceil(len/.59)
      for(let j=0;j<cuts;j++){
       const q=on(e,(l+(j+.5)/cuts)*len),floorY=ground(q.x,q.z)
       b.box(old,q.x+nx*.036,floorY+.147,q.z+nz*.036,len/cuts-.007,.372,.296,face,j%3===0?0xc0ad8e:0xd9ccb1)
       b.box(slabs,q.x+nx*.055,floorY+.323,q.z+nz*.055,len/cuts-.004,.046,.314,face,0x918374)
      }
     }else b.box(slabs,p.x,baseY+.052,p.z,len+.035,.149,.22,face,0x92816d)
     if(!local&&len>1.3&&r()<.107&&dist(p,cup)>3.2&&!signCentres.some(q=>dist(q,p)<1.2)){
       b.box(rough,p.x+nx*.036,baseY+1.29,p.z+nz*.036,.29,2.7,.28,face,0xa6987d)
     }
    }else if(k>1&&len>1.6&&r()<.091){
     const n=['LÉTHÉ','XXI','LE SUD','MÉMOIRE','SANS FIN','LES OMBRES','ICI ?','MARS 87','LE VIDE']
     b.label({x:p.x+nx*.086,z:p.z+nz*.086},face,ground(p.x,p.z)+1.4,1.35,[n[Math.floor(r()*n.length)]],false,true)
    }
   })
  }
  run+=e.len
 }
 for(const [i,list] of sections.entries())for(const s of list){
  const angle=yaw(s.a,s.b)
  if(i<3){
   for(let j=0;j<s.len;j+=1.3){
    const len=Math.min(1.3,s.len-j),p=on(s,j+len*.5)
    if(dist(p,sites[5])<1.58)continue
    queue(p,b=>{
     const along=s.run+j
     const steps=Math.max(2,Math.ceil(len/.099))
     if(along>723&&along<757){
      const f=b.pack(forkInk),base=f.p.length/3
      for(let q=0;q<=steps;q++){
       const t=j+q/steps*len,d=s.run+t
       const side=clamp((d-725)/12)*clamp((757-d)/7)*(.48+.052*Math.sin(d*1.78))
       for(const edge of [-1,1]){
        const v=on(s,t,side+edge*(.031+.007*Math.sin(d*13)))
        f.p.push(v.x,roof(v.x,v.z)-.009,v.z)
        f.c.push(.042,.012,.008);f.u.push(0,0)
       }
       if(q)patch(f,base+(q-1)*2,2)
      }
     }
     const v=b.pack(guideInk),idx=v.p.length/3
     for(let q=0;q<=steps;q++){
      for(const sign of [-1,1]){
       const f=on(s,j+q/steps*len,sign*(.022+.004*Math.sin((s.run+j+q)*2.8)))
       v.p.push(f.x,roof(f.x,f.z)-.0058,f.z)
       v.c.push(.015,.014,.011);v.u.push(0,0)
      }
      if(q)patch(v,idx+(q-1)*2,2)
     }
    })
   }
  }
  if(s.k===3||s.k===4)for(let j=0;j<s.len;j+=.72){
   const len=Math.min(.72,s.len-j),p=on(s,j+len*.5)
   const d=locate(p,[...sections[0],...sections[1],...sections[2]]).d
   if(d<1.9||s.k===4&&roomAt(p,.46))continue
   queue(p,b=>{
    if(s.k===3){
     if(roomAt(p,-.42))return
     // Fade the surface beneath the dry museum path at junctions.
     const v=b.pack(wet),base=v.p.length/3
     for(const u of [j,j+len])for(const w of [-1.04,1.04]){
      const x=on(s,u,w)
      const elev=clamp((locate(x,[...sections[0],...sections[1],...sections[2]]).d-2)/2)
      v.p.push(x.x,ground(x.x,x.z)+elev*.114-.019,x.z)
      v.c.push(.58,.8,.82);v.u.push(x.x*.32,x.z*.32)
     }
     patch(v,base,2)
    }else b.box(rock,p.x,ground(p.x,p.z)+1.69,p.z,1.48,.57,len+.08,angle,0x998e7c)
   })
  }
  const pitch=i<3?8.63:42
  for(let j=(pitch-(s.run+6)%pitch);j<s.len;j+=pitch){
   const p=on(s,j),g=ground(p.x,p.z),side=rand()>.5?1:-1
   if(i<3&&s.run+j>=lower&&s.run+j<=upper)continue
   if(dist(p,sites[5])<6||dist(p,sites[10])<4)continue
   if(i<3||rand()<.285){
    if(i<3&&(s.k===1||s.run>400)){
     floorLamp(on(s,j,.762*side),4.8)
     if(s.k===1)floorLamp(on(s,j,-.79*side),2.32)
    }else{
     const u=on(s,j,.869),y=g+1.844
     source(u.x-.11*Math.cos(angle),y,u.z-.11*Math.sin(angle),i<3?5.95:1.55)
     queue(p,b=>{
      b.box(patina,u.x,y,u.z,.12,.267,.165,angle,0x382f25)
      b.cyl(lamps,u,y,.079,.19,0xffffff)
      for(let j=-2;j<=2;j++)b.cyl(patina,u,y+j*.048,.084,.013,0x40392d)
      b.box(patina,u.x,y+.29,u.z,.021,.41,.026,angle,0x393126)
     })
    }
   }
   if(s.k===0&&s.run>200&&s.run<421&&wall(p).d>.87&&rand()<.31)arch(p,angle)
  }
  if(i===0&&s.run<460)for(let j=0;j<s.len;j+=1.2){
   const d=Math.min(1.2,s.len-j),p=on(s,j+d*.5,.899)
   const Y=ground(p.x,p.z)+Math.min(2.07,high(p.x,p.z)-.155)
   queue(p,b=>{
    b.box(patina,p.x,Y,p.z,.115,.118,d+.014,angle,0x574b3c)
    b.box(patina,p.x-.069*Math.cos(angle),Y-.05,p.z-.069*Math.sin(angle),.018,.021,d+.02,angle,0x796552)
    if(j%4.8<.04)b.box(patina,p.x,Y,p.z,.132,.155,.05,angle,0x231e1a)
   })
  }
 }
 for(const d of [29,111,559,564,573,581,589,599,608,619,1469,1484]){
  const p=at(d);arch(p,p.angle)
 }
 const titles=[['AVENUE DE','MONTSOURIS'],['65  ·  G  ·  1781'],['AQUEDUC','D’ARCUEIL'],['ATELIER'],['CATACOMBES BASSES'],[],['OSSEMENS DU','CIMETIÈRE DES','INNOCENS','DÉPOSÉS EN','AVRIL 1786'],['HAGUE RESTAURÉE','2015'],['FONTAINE DE LA','SAMARITAINE'],['D. M.','COMBAT AU CHÂTEAU','DES TUILERIES','LE 10 AOUT 1792'],['CRYPTE DE','LA PASSION']]
 sites.forEach((p,i)=>{
  if(i===5)return
  const side=i%2===0?-1:1,a=at(points[i]+(i===0?2.4:0))
  const pos={x:a.x+Math.cos(a.angle)*side*.79,z:a.z+Math.sin(a.angle)*side*.79}
  const nearest=wall(pos),face=Math.atan2(-(a.x-nearest.x),a.z-nearest.z)
  const offset=i>5?.168:.093
  const x=nearest.x-Math.sin(face)*offset,z=nearest.z+Math.cos(face)*offset
  queue(p,b=>{
   const w=i===0?.73:i===6?.79:1.04,h=i===6?w*.908:titles[i].length>2?w*.695:titles[i].length>1?w*.483:w*.271
   const y=ground(x,z)+1.428
   b.box(old,x,y,z,w+.045,h,.105,face,i===6?0x948677:0xd3c5a9)
   b.label({x:x-.054*Math.sin(face),z:z+.054*Math.cos(face)},face,y,w,titles[i],false,false,i===6?.87:0)
   if(i>=6&&i<=8){
    const base=ground(x,z)
    const foot=y-h*.5-base
    if(i===6||i===7)b.item(plane,inscriptions[i-5],x-.078*Math.sin(face),base+foot-.264,z+.078*Math.cos(face),.19,.19,1,face)
    b.box(rough,x,base+foot*.5,z,.34,foot+.02,.144,face,0xc9baa1)
    b.box(old,x,base+foot-.047,z,.421,.096,.176,face,0xa69680)
    b.box(old,x,base+.075,z,.419,.18,.196,face,0x7d715d)
    const along={x:Math.cos(face),z:Math.sin(face)}
    for(const k of [-1,1])for(const j of [-1,1]){
     const sx=x+k*along.x*(w*.5-.046)-Math.sin(face)*.058,sz=z+k*along.z*(w*.5-.046)+Math.cos(face)*.058
     b.box(patina,sx,y+j*(h*.5-.043),sz,.015,.015,.012,face,0x756149)
    }
   }else if(i===9)b.box(rough,x,y-1.04,z,.293,1.36,.138,face,0xb9a98c)
  })
 })
 for(const [i,p] of sites.entries()){
   if(i===3||i===4){
     floorLamp({x:p.x+.45,z:p.z+.18},3.41)
   }
  }
 for(const r of rooms){
  const v=r.pos(-1.22,1.67)
  floorLamp(v,r.i===3?1.12:2.41)
  queue(r.p,b=>{
   furnish(b,r,{old,slabs,rock,patina,plain,rough})
   if(r.i!==4&&r.i!==7)return
   const mesh=b.pack(wet),base=mesh.p.length/3,steps=32
   for(let j=0;j<=9;j++)for(let k=0;k<=steps;k++){
    const t=k*Math.PI*2/steps,f=j*(r.r+.17)/9
    const x=r.p.x+f*Math.cos(t),z=r.p.z+f*Math.sin(t)
    mesh.p.push(x,ground(x,z)+.094,z);mesh.c.push(.53,.71,.72);mesh.u.push(x*.31,z*.31)
    if(j<9&&k<steps)patch(mesh,base+j*(steps+1)+k,steps+1,true)
   }
  })
 }
 // Side chapel inspired by the undulating skull bands and pale stone cross.
 const sg=ground(crossPos.x,crossPos.z)
 const loc=(u:number,v:number)=>({x:crossPos.x+Math.cos(chapelAngle)*u+Math.sin(chapelAngle)*v,z:crossPos.z+Math.sin(chapelAngle)*u-Math.cos(chapelAngle)*v})
 for(const i of [-1,0,1])floorLamp(loc(i*1.23,-.76),i===0?1.87:2.83)
 queue(crossPos,b=>{
  const q=new T.Shape()
  q.moveTo(-.25,0);q.lineTo(.25,0);q.lineTo(.25,.045)
  q.quadraticCurveTo(.075,.067,.067,.224);q.lineTo(.067,.677)
  q.quadraticCurveTo(.067,.878,.31,.878);q.lineTo(.44,.878);q.lineTo(.44,1.061);q.lineTo(.32,1.061)
  q.quadraticCurveTo(.09,1.061,.09,1.29);q.lineTo(.09,1.37);q.lineTo(-.09,1.37);q.lineTo(-.09,1.29)
  q.quadraticCurveTo(-.09,1.061,-.32,1.061);q.lineTo(-.44,1.061);q.lineTo(-.44,.878);q.lineTo(-.31,.878)
  q.quadraticCurveTo(-.067,.878,-.067,.677);q.lineTo(-.067,.224)
  q.quadraticCurveTo(-.075,.067,-.25,.045);q.closePath()
  const geo=new T.ExtrudeGeometry(q,{depth:.127,bevelSegments:2,steps:1,bevelSize:.008,bevelThickness:.008,curveSegments:7})
  b.box(rough,crossPos.x,sg+.106,crossPos.z,.96,.29,.62,chapelAngle,0x645644)
  b.box(old,crossPos.x,sg+.263,crossPos.z,1.02,.054,.66,chapelAngle,0x968978)
  b.item(geo,old,crossPos.x,sg+.29,crossPos.z,1,1,1,chapelAngle,0xfffcf2)
  geo.dispose()
 })
 // Dry-laid gallery. Short raking lights reveal the silhouettes against the wall.
 for(const k of [-.82,.22,1.31]){
  floorLamp({x:well.x+1.383*Math.cos(k),z:well.z+1.383*Math.sin(k)},k===.22?1.28:1.04)
 }
 for(const d of [627.9,634.4,642.8,648.7,663.5,669.8,676.9,683.8,690.3,697.7,704.2,710.65,714.83,719.7,724.3,731,738.2,744.8,757,766.5,773.8]){
  const mid=at(d),a=mid.angle,side=Math.floor(d*.67)%2?1:-1
  const support=d>660&&d!==714.83&&d!==719.7
  for(const s of [-1,1]){
   const f={x:mid.x+s*Math.cos(a)*.89,z:mid.z+s*Math.sin(a)*.89}
   const edge=wall(f)
   if(dist(edge,mid)>1.38)continue
   const lam={x:mid.x+s*Math.cos(a)*(support?.823:.76),z:mid.z+s*Math.sin(a)*(support?.823:.76)}
   if(s===side||d<655||d===719.7||d===714.83)floorLamp(lam,d===714.83?1.6:d<655?2.45:2.73)
   if(!support||s!==side)continue
   const base=ground(f.x,f.z),h=high(f.x,f.z)
   const pos=(u:number)=>({x:mid.x+s*Math.cos(a)*u,z:mid.z+s*Math.sin(a)*u})
   const pier=pos(1.09),rod=pos(.943)
   // A narrow recessed light on one edge of the limestone pier.
   source(rod.x-s*.18*Math.cos(a),base+1.24,rod.z-s*.18*Math.sin(a),1.39)
   queue(f,b=>{
    for(let i=0;i<6;i++)b.box(rough,pier.x,base+(i+.5)*(h+.09)/6,pier.z,.246,(h+.09)/6-.007,.312,a,0x998e7c)
    for(const j of [0,h-.136])b.box(old,pier.x,base+j+.063,pier.z,.301,.148,.401,a,0x776a57)
    b.box(patina,rod.x,base+h*.475,rod.z,.039,h*.811,.052,a,0x302a1f)
    b.box(lamps,rod.x-s*.021*Math.cos(a),base+h*.475,rod.z-s*.021*Math.sin(a),.008,h*.726,.017,a)
    for(const k of [.1,.45,.855])b.box(patina,rod.x,base+h*k,rod.z,.055,.028,.075,a,0x4f4b39)
   })
  }
 }
 for(const i of [6,7,8]){
  const q=signCentres[i],a=sites[i],v=dist(a,q)
  floorLamp({x:q.x+(a.x-q.x)*.58/v,z:q.z+(a.z-q.z)*.58/v},i===8?3.5:2.47)
 }
 // Painted quarry supports immediately before the portal.
 for(const d of [631.4,638.1,644.9]){
  const mid=at(d),a=mid.angle
  for(const s of [-1,1]){
   const along=(x:number,z:number)=>({x:mid.x+Math.cos(a)*s*x+Math.sin(a)*z,z:mid.z+Math.sin(a)*s*x-Math.cos(a)*z})
   const p=along(.998,0),y=ground(p.x,p.z),h=high(p.x,p.z)
   queue(mid,b=>{
    b.box(old,p.x,y+h/2,p.z,.305,h+.27,.5,a,0x292522)
    for(const j of [0,h-.22]){
     b.box(old,p.x,y+j+.07,p.z,.375,.182,.571,a,0x241e1b)
     b.box(old,p.x,y+j+.17,p.z,.375,.044,.577,a,0xe8dbc4)
    }
    const bar=along(.843,0)
    b.box(old,bar.x,y+h*.435,bar.z,.012,h*.708,.322,a,0xe7d9bb)
    const v=b.pack(old),idx=v.p.length/3
    for(const [across,up]of [[-.161,0],[.161,0],[0,.164]]){
     const x=along(.835,across);v.p.push(x.x,y+h*.789+up,x.z);v.c.push(1,1,.97);v.u.push(across+.25,up)
    }
    v.idx.push(idx,idx+1,idx+2)
   })
  }
 }
 const gate=sites[5],a=gate.angle,g=ground(gate.x,gate.z)
 const offset=(across:number,along:number)=>({x:gate.x+Math.cos(a)*across+Math.sin(a)*along,z:gate.z+Math.sin(a)*across-Math.cos(a)*along})
 for(const i of [-1,1]){
  floorLamp(offset(i*.74,-1.15),2.44)
  floorLamp(offset(i*.72,3.8),3.82)
 }
 // A staggered run of low lights keeps the next stretch just visible through the doorway.
 for(const d of [7.6,12.9,18.3]){
  const lamp=at(points[5]+d)
  floorLamp({x:lamp.x+.61*Math.cos(lamp.angle),z:lamp.z+.61*Math.sin(lamp.angle)},2.4)
 }
 queue(gate,b=>{
  b.box(old,gate.x,g+2.335,gate.z,3.45,.83,.94,a,0x8e816b)
  // Deep lintel, with visible joints and a worn lower edge.
  for(let j=0;j<6;j++){
   const q=offset(0,.733+j*.543)
   b.box(old,q.x,g+2.182+j*.028,q.z,2.52,.62,.537,a,j%2?0xa29378:0x938974)
   for(const s of [-1,1]){
    const face=offset(s*(.966+.02*j),.733+j*.543)
    b.box(old,face.x,g+1,face.z,.316,2.28,.537,a,0xc0ad8e)
   }
  }
  for(const s of [-1,1]){
   const r=offset(0,s*.494)
   b.box(old,r.x,g+1.911,r.z,1.56,.061,.137,a,0xb5a98e)
   b.box(old,r.x,g+2.366,r.z,2.26,.072,.162,a,0xafa58c)
  }
  for(const i of [-1,1]){
   const {x,z}=offset(1.026*i,0)
   b.box(old,x,g+1.05,z,.649,2.38,.979,a,0x242222)
   for(const j of [.086,2.055]){
    b.box(old,x,g+j,z,.714,.139,1.049,a,0x272321)
    b.box(rough,x,g+j-.063,z,.737,.052,1.076,a,0xc4b89f)
   }
   for(const lateral of [-1,1]){
   const v=b.pack(old),idx=v.p.length/3
   for(const [d,ht,u,t] of [[-.31,1.04,0,.52],[0,.145,.2,.04],[.31,1.04,.4,.52],[0,1.945,.2,1]]){
    const c=offset(1.026*i+d*.823,lateral*.495)
    v.p.push(c.x,g+ht,c.z);v.c.push(1.19,1.19,1.19);v.u.push(u,t)
   }
   v.idx.push(idx,idx+1,idx+2,idx,idx+2,idx+3)
   }
  }
  const sigil=offset(1.026,-.504)
  b.item(plane,inscriptions[0],sigil.x,g+1.18,sigil.z,.205,.205,1,a)
  const pos=offset(0,-.496)
  b.box(old,pos.x,g+2.118,pos.z,2.064,.472,.151,a,0xebd8b7)
  // Crumbled lower arris. Vary the mortar colour and depth without covering the inscription.
  const chip=random(8207)
  for(let i=0;i<42;i++){
   const h=.012+.024*chip(),d=offset((i-20.5)*.048,-.566)
   b.box(rough,d.x,g+1.889+h*.13,d.z,.05,h,.021+.014*chip(),a,chip()>.3?0xb9ae98:0x8e816b,(chip()-.5)*.12)
  }
  b.label(offset(0,-.575),a,g+2.119,2.026,['ARRÊTE !','C’EST ICI L’EMPIRE DE LA MORT'],false,false,.216)
 })
 for(const [i,p] of blocks.entries()){
  if(p.type==='cross')continue
  const y=ground(p.x,p.z)
  if(p.type==='barrel')for(let i=0;i<5;i++){
    const a=i/5*Math.PI*2
    floorLamp({x:p.x+1.4*Math.sin(a),z:p.z+1.4*Math.cos(a)},1.49)
  }
  queue(p,b=>{
   if(p.type==='well'){
    // A hollow curbstone made from staggered voussoirs, with a damp inner edge.
    const makeRing=(count:number,radius:number,inside:number,bottom:number,h:number,start:number,light:number)=>{
     const shape=new T.Shape(),theta=Math.PI/count-.003
     shape.absarc(0,0,radius,-theta,theta,false)
     shape.absarc(0,0,inside,theta,-theta,true);shape.closePath()
     const block=new T.ExtrudeGeometry(shape,{depth:h,curveSegments:4,bevelThickness:.004,bevelSize:.004,bevelSegments:1})
     block.rotateX(-Math.PI/2)
     const uv=block.attributes.uv,vertex=block.attributes.position
     for(let q=0;q<uv.count;q++){
      const side=Math.abs(block.attributes.normal.getY(q))<.8
      uv.setXY(q,vertex.getZ(q)*.34+.42,side?vertex.getY(q)*1.6+.34:vertex.getX(q)*1.6)
     }
     for(let j=0;j<count;j++){
      const tone=.87+.17*Math.sin(j*23+bottom*13)
      const color=new T.Color(light).multiplyScalar(tone).getHex()
      const wear=1+.003*Math.sin(61*j+bottom)
      b.item(block,old,p.x,y+bottom+.002*Math.cos(j*11),p.z,wear,1,wear,j*Math.PI*2/count+start,color)
     }
     block.dispose()
    }
    makeRing(16,.866,.514,-.079,.163,0,0x645648)
    makeRing(13,.79,.555,.093,.178,.13,0x807460)
    makeRing(13,.785,.556,.281,.154,.37,0xaa9b80)
    makeRing(16,.855,.57,.445,.151,.03,0xdaceb0)
    b.cyl(wet,p,poolHeight-.01,.564,.02,0xd4dedb)
    for(const [z,r] of [[.658,.014],[.868,.011],[1.046,.022]]){
     const ring=new T.TorusGeometry(.736,r,7,72).rotateX(-Math.PI/2).toNonIndexed()
     b.item(ring,railing,p.x,y+z,p.z,1,1,1,0,0x4c4236);ring.dispose()
    }
    for(let j=0;j<32;j++){
     const a=j*Math.PI/16+.21,v={x:p.x+.736*Math.sin(a),z:p.z+.736*Math.cos(a)}
     const post=j%4===0
     b.cyl(railing,v,y+.817,post?.019:.009,.453,j%5===0?0x513824:0x3c3128)
     if(post){
      b.cyl(patina,v,y+.603,.053,.012,0x423626)
      b.cyl(patina,v,y+.863,.025,.021,0x503d2c)
     }
     if(post){
      b.cyl(rails,v,y+.617,.041,.045,0x5c5142,.031)
      b.cyl(rails,v,y+1.036,.032,.055,0x65594b)
      b.cyl(rails,v,y+1.081,.028,.034,0x948063,.008)
     }
    }
   }else if(p.type==='barrel'){
    const r=random(1692),height=high(p.x,p.z),rad=(t:number)=>.724+.293*Math.pow(Math.sin(Math.PI*clamp(t)),1.28)
    const v=b.pack(ivory),base=v.p.length/3,n=74,h=34
    for(let i=0;i<=n;i++)for(let j=0;j<=h;j++){
     const a=i/n*Math.PI*2,t=j/h,d=rad(t)+r()*.026
     v.p.push(p.x+Math.sin(a)*d,y+height*t,p.z+Math.cos(a)*d)
     const l=.38+.46*Math.sin(t*Math.PI)+r()*.11
     v.c.push(l,l,l);v.u.push(4*i/n,t*1.61)
     if(i<n&&j<h)patch(v,base+i*(h+1)+j,h+1)
    }
    for(const t of [.135,.497,.846,.937]){
     const d=rad(t)+.031
     const n=Math.floor(d*Math.PI*2/.171)
     for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,u=.94+r()*.155
      b.instance(skullGeo,skullMat,p.x+Math.sin(a)*d,y+t*height+r()*.031,p.z+Math.cos(a)*d,r()*.4-.21,a+.52*r()-.26,r()*.39-.19,u,u,u,r()<.25?0xbdab8d:0xf0dfcb)
     }
    }
    for(let j=0;j<1230;j++){
     const t=r(),a=r()*Math.PI*2,d=rad(t)+.016
     if([.135,.497,.846,.937].some(T=>Math.abs(T-t)<.039))continue
     b.instance(boneTip,tipMat,p.x+Math.sin(a)*d,y+t*height,p.z+Math.cos(a)*d,r()*.5-.24,a+.24*r(),r()*3.14,.041,.025,.048,r()>.24?0xb09d7c:0x827156)
    }
    b.cyl(plain,p,y+height-.07,.82,.16,0x241e19)
    b.cyl(rough,p,y+.042,.86,.12,0x635444)
   }else for(let j=0;j<13;j++)b.box(p.type==='stone'?rock:slabs,p.x,y+j*.241,p.z,p.r*1.55,.25,p.r*1.6,i+j*.087)
  })
 }
 doors.forEach((p,i)=>{
  const {angle:a}=portalPose(i),g=ground(p.x,p.z)
  const back={x:p.x-Math.sin(a)*.72,z:p.z+Math.cos(a)*.72}
  lightPos.push(new T.Vector3(p.x,g+1.69,p.z))
  queue(p,b=>{
   for(let j=0;j<6;j++){
    const x=back.x-.13*j*Math.sin(a),z=back.z+.13*j*Math.cos(a)
    b.box(slabs,x,g+.139*j,z,1.4,.155,.19,a)
   }
   for(const side of [-.32,.32])b.box(patina,back.x+Math.cos(a)*side,g+1.44,back.z+Math.sin(a)*side,.046,2.3,.06,a,0x655341)
   for(let j=0;j<9;j++)b.box(patina,back.x,g+.31*j,back.z,.69,.048,.05,a,0x786952)
   b.label({x:back.x+Math.sin(a)*.05,z:back.z-Math.cos(a)*.05},a+Math.PI,g+1.81,1.01,['SORTIE  ·  '+String.fromCharCode(i+65)],true)
  })
 })
}
function arch(p:P,angle:number){
 const g=ground(p.x,p.z)
 queue(p,b=>{
  for(const s of [-1,1]){
   const x=p.x+Math.cos(angle)*s*1.014,z=p.z+Math.sin(angle)*s*1.014
   for(let j=0;j<6;j++)b.box(slabs,x,g+j*.285+.107,z,.303,.282,.427,angle,0xddd4c6)
   b.box(slabs,x,g+1.68,z,.369,.126,.514,angle)
   b.box(slabs,x,g+.105,z,.392,.252,.505,angle,0x9e9282)
  }
  for(let j=-6;j<=6;j++){
   const t=j*.241,x=.997*Math.sin(t)
   b.box(slabs,p.x+Math.cos(angle)*x,g+1.617+Math.cos(t)*.866,p.z+Math.sin(angle)*x,.244,.382,.43,angle,j===0?0xf8ebd1:0xded1b9,-t)
  }
 })
}
export class World{
 thread(enabled:boolean,order?:number[],split=false){
  guideInk.visible=enabled;forkInk.visible=enabled&&split
  inscriptions.forEach((v,i)=>{v.visible=!!order;if(order)v.map=marks[order[i]]})
 }
 scene=new T.Scene()
 private tools={slabs,old,rubble,rock,floor,iron:patina,plain,lamps,batch:()=>new Batch()}
 private layer?:ReturnType<typeof quarry>
 private shafts=shafts(this.tools)
 private exhibits=monuments(this.tools)
 private items=items(this.tools)
 below=false
 get surfaces(){return this.below&&this.layer?new Map([[0,this.layer.group]]):this.chunks}
 showLayer(below:boolean,accessible:boolean,taken?:number[],relic=-1){
  this.shadowWidth=0
  this.below=below
  if(below&&!this.layer){
   this.layer=quarry(this.tools)
   this.scene.add(this.layer.group)
  }
  if(this.layer)this.layer.group.visible=below
  if(this.stairs)this.stairs.visible=!below
  for(const g of this.chunks.values())g.visible=!below
  this.shafts.visible=accessible&&!below
  this.exhibits.visible=!below
  this.items.forEach((v,i)=>v.visible=i<4?!!taken&&!taken.includes(i)&&below===(i>0):!below&&relic===i-4)
 }
 camera=new T.PerspectiveCamera(73,1,.038,39)
 lantern=new Lantern(this.camera)
 vehicles=new Vehicles(this.scene,this.camera,this.lantern.body.matcap)
 hands=new Hands(this.camera,this.lantern.body.matcap)
 moisture=new Moisture(this.scene)
 air=new Air(this.scene,this.camera)
 model=0
 private adapted=0
 splash(p:P){ripple.value.set(p.x,p.z,performance.now()/1000)}
 renderer:T.WebGLRenderer
 quality=new Resolution()
 private lastLight=0
 private shadowEye=new T.Vector3(Infinity,0,0)
 private shadowAim=new T.Vector3()
 private shadowWidth=0
 private lag=new T.Quaternion()
 torch=new T.SpotLight(0xfff8eb,42,29,.72,.44,1.62)
 bounce=new T.PointLight(0xfff5e5,.82,5.9)
 bulbs=Array.from({length:8},()=>new T.PointLight(0xffce96,5,10.7))
 chunks=new Map<number,T.Group>()
 last=Infinity
 stairs?:T.Group
 ambient=new T.HemisphereLight(0xc9d2dc,0xabb4b6,.14)
 constructor(canvas:HTMLCanvasElement){
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap
  this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.09
  this.scene.fog=new T.FogExp2(0x0b0a09,.036);this.scene.background=new T.Color(0x050607)
  this.torch.map=cookie();this.torch.castShadow=true;this.torch.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?640:1024);this.torch.shadow.radius=1.6
  this.torch.shadow.autoUpdate=false
  this.torch.shadow.bias=-.00045;this.torch.shadow.normalBias=.028;this.torch.shadow.camera.near=.066;this.torch.shadow.camera.far=29
  this.scene.add(this.shafts,this.exhibits,...this.items,this.camera,this.torch,this.torch.target,this.bounce,this.ambient,...this.bulbs)
  prepare()
  this.resize()
 }
 resize(){
  const budget=matchMedia('(pointer:coarse)').matches?1010000:1760000
  this.renderer.setPixelRatio(this.quality.scale*Math.min(window.devicePixelRatio,1.6,Math.sqrt(budget/(innerWidth*innerHeight))))
  this.renderer.setSize(innerWidth,innerHeight,false)
  this.camera.aspect=innerWidth/innerHeight
  this.camera.fov=this.camera.aspect<1?87:74
  this.camera.updateProjectionMatrix()
 }
 stream(p:P){
  const k=key(p.x,p.z);if(k===this.last)return
  this.last=k;const live=new Set<number>()
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const x=(Math.floor(p.x/N)+i)*N,z=(Math.floor(p.z/N)+j)*N,a=key(x,z)
   live.add(a)
   if(this.chunks.has(a))continue
   const b=new Batch();terrain(b,x,z)
   for(const f of props.get(a)??[])f(b)
   const root=b.finish();this.scene.add(root);this.chunks.set(a,root)
  }
  for(const [a,root] of this.chunks)if(!live.has(a)){
   this.scene.remove(root);this.chunks.delete(a)
   for(const m of root.children)if(m instanceof T.InstancedMesh)m.dispose();else (m as T.Mesh).geometry.dispose()
  }
 }
 draw(p:P,angle:number,pitch:number,light:boolean,step:number,strength:number,eye?:number,roll=0){
  const s=locate(p),depth=this.below?bottom:ground(p.x,p.z),low=!this.below&&s.s.k===4
  if(!this.below)this.stream(p)
  this.camera.position.set(p.x,depth+(eye??(low&&!roomAt(p)?1.04:1.565))+step,p.z)
  this.camera.rotation.set(pitch,-angle,roll+step*.43,'YXZ')
  this.render(light,strength)
 }
 stair(t:number,count:number,down:boolean,look:number,pitch:number,light:boolean,strength:number){
  if(!this.stairs){
   const b=new Batch()
   for(let j=-15;j<=149;j++){
    const a=j*.26,X=Math.sin(a),Z=Math.cos(a),g=20-j*.154
    b.box(slabs,2600+X*1.03,g-.095,Z*1.03, .44,.19,1.43,-a,0xd7d3c3)
    b.box(old,2600+X*1.79,g+1.55,Z*1.79,.49,3.54,.18,-a)
    b.box(patina,2600+X*1.58,g+.89,Z*1.58,.44,.038,.045,-a,0x483f32,-.35)
    if(j%8===0)b.box(patina,2600+X*1.61,g+.85,Z*1.61,.045,.089,.29,-a,0x685544)
    if(j%22===0)b.box(lamps,2600+X*1.66,g+1.84,Z*1.66,.08,.23,.095,-a)
   }
   for(let j=0;j<52;j++)b.cyl(slabs,{x:2600,z:0},24-j*.51,.43,.504,0xcebfac)
   this.stairs=b.finish();this.scene.add(this.stairs)
  }
  const pos=t*count,a=pos*.26
  this.camera.position.set(2600+Math.sin(a)*1.11,21.5-pos*.154,Math.cos(a)*1.11)
  this.camera.rotation.set(pitch+(down?-.56:.12),-(Math.PI/2-a+look+(down?-.6:Math.PI+.6)),0,'YXZ')
  this.render(light,strength)
 }
 render(light:boolean,strength:number){
  const camera=this.camera,p=camera.position
  const now=performance.now()/1000,dt=now-this.lastLight;this.lastLight=now
  if(dt>.25||this.lag.angleTo(camera.quaternion)>.64)this.lag.copy(camera.quaternion)
  this.lag.slerp(camera.quaternion,1-Math.exp(-dt*27))
  const fire=this.model===2,flood=this.model===1
  const ember=fire?1+.054*Math.sin(now*12.32)+.064*Math.sin(now*17.9)+.033*Math.sin(now*37.18):1
  this.adapted+=((light?0:1)-this.adapted)*(1-Math.exp(-Math.min(dt,.13)*(light?3.7:.38)))
  this.renderer.toneMappingExposure=1.09+this.adapted*.84
  this.ambient.intensity=.14+this.adapted*.17
  this.torch.color.setHex(fire?0xffab5b:flood?0xc2e1ff:0xfff8eb)
  this.bounce.color.setHex(fire?0xff9440:flood?0xffdfa0:0xfff5e5)
  this.torch.angle=this.model?1.33:.79
  const showHand=this.lantern.group.visible&&!this.vehicles.riding
  this.vehicles.draw(camera,light,dt,!this.lantern.group.visible)
  this.air.update(camera,this.model,light,showHand,now,this.torch.angle)
  for(const part of this.lantern.group.children)part.visible=showHand&&!this.model
  this.torch.penumbra=.64
  this.lantern.update(camera,light,camera.rotation.z*2.33)
  this.hands.update(camera,[this.lantern.group,this.air.hand,this.air.fire],this.model,showHand,light,dt)
  this.moisture.update(p,now,this.below)
  if(!this.below)for(const root of this.chunks.values())for(const mesh of root.children)if(mesh instanceof T.InstancedMesh&&(mesh.material===skullMat||mesh.geometry===boneTip||mesh.geometry===shaft)){
   if(!mesh.boundingSphere)mesh.computeBoundingSphere()
   const d=mesh.boundingSphere!.distanceToPoint(p)
   const skull=mesh.material===skullMat,scale=this.quality.scale
   mesh.visible=d<(skull?13:6.4)*scale
   if(skull&&mesh.visible){
    mesh.geometry=d<2.6*scale?skullGeo:d<6*scale?skullMid:skullFar
    mesh.castShadow=d<5*scale
   }
  }
  this.torch.position.copy(ta.set(.105,-.134,-.027).applyQuaternion(camera.quaternion).add(p))
  this.torch.target.position.copy(tb.set(.014,-.049,-1).applyQuaternion(this.lag).multiplyScalar(5).add(p))
  // The headlamp casts the only shadow map. Reuse it for a stationary view.
  if(light&&(this.shadowEye.distanceToSquared(this.torch.position)>.000001||this.shadowAim.distanceToSquared(this.torch.target.position)>.000016||Math.abs(this.shadowWidth-this.torch.angle)>.001)){
   this.torch.shadow.needsUpdate=true
   this.shadowEye.copy(this.torch.position);this.shadowAim.copy(this.torch.target.position);this.shadowWidth=this.torch.angle
  }
  this.bounce.position.copy(p).addScaledVector(camera.getWorldDirection(ta),.27)
  this.bounce.position.y-=.14
  this.ambient.groundColor.setHex(light?(this.below?0xad9a7b:0xc2aa92):0xabb4b6)
  waterTime.value=performance.now()*.001
  this.torch.intensity=light?(fire?10:flood?18:32)*strength*ember:0
  this.bounce.intensity=light?(fire?4.7:flood?3.75:1.36)*strength*ember:.015
  const rank=(v:T.Vector3)=>v.distanceToSquared(p)*(1+2.35*clamp(-ta.subVectors(v,p).dot(tb)*.48))
  camera.getWorldDirection(tb)
  const sorted=(this.below?this.layer!.lights:lightPos).filter(t=>t.distanceToSquared(p)<200).sort((a,b)=>rank(a)-rank(b))
  // Reserve the same lights for nearby fixtures. Dim the distant ones as they
  // approach the edge of the light budget to avoid popping on turns.
  const limit=sorted[this.bulbs.length]?Math.sqrt(rank(sorted[this.bulbs.length])):13.6
  this.bulbs.forEach((l,i)=>{
   const v=sorted[i]
   if(!v){l.intensity=0;return}
   l.position.copy(v)
   const edge=clamp((limit-Math.sqrt(rank(v)))/1.82)
   l.intensity=(lampWatts.get(v)??5.2)*clamp((11.3-p.distanceTo(v))*.49)*edge*edge*(3-2*edge)
  })
  if(!this.below)reflectWater(this.renderer,this.scene,camera,now,this.torch.intensity)
  this.renderer.render(this.scene,camera)
 }
}
