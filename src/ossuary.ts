import * as T from 'three'
import {random} from './materials.ts'
import sample from './relief.ts'
const rand=random(10452)
const byte=(v:number)=>Math.max(0,Math.min(255,v))
function field(arr:Uint8Array,w:number,h:number){
 const tex=new T.DataTexture(arr,w,h,T.RGBAFormat)
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
function gradient(a:number,b:number,q:Uint8Array,i:number){
 const r=126/Math.hypot(a,b,1)
 q[4*i]=128-r*a;q[4*i+1]=128-r*b;q[4*i+2]=128+r;q[4*i+3]=255
}
// The front of the cranium is sampled from the Blender Studio CC0 sculpture.
// Reconstruct a mesh for volume and a fine field for small ridges and occlusion.
export function cranium(){
 const w=200,h=224,depth=Uint8Array.from(atob(sample),c=>c.charCodeAt(0))
 const color=new Uint8Array(w*h*4),nor=new Uint8Array(w*h*4)
 const Z=(x:number,y:number)=>x<0||y<0||x>=w||y>=h?0:depth[x+w*y]*.5
 function smooth(x:number,y:number,r:number){
  let d=0,n=0
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   const k=Z(x+i,y+j)
   if(k){d+=k;n++}
  }
  return d/Math.max(1,n)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=x+y*w,z=Z(x,y),u=Math.abs(x-100)
  let rise=0
  for(const distance of [4,13,26])for(let a=0;a<8;a++){
   const X=Math.round(x+Math.cos(a*.7854)*distance),Y=Math.round(y+Math.sin(a*.7854)*distance)
   rise+=Math.max(0,Math.min(1,(Z(X,Y)-z)/(.77*distance)))
  }
  // Orbital sockets, nasal cavity and the gap under the cheekbones retain very little light.
  const orbit=Math.exp(-(((u-41)/29)**2+((y-92)/23)**2)*1.45)
  const nose=Math.exp(-((u/14)**2+((y-55)/15)**2)*1.33)
  const teeth=y<17?.76+.22*Math.sin(x*.578):1
  const shade=Math.exp(-rise*.22)*Math.max(.06,1-(orbit*1.35+nose*1.7))*teeth
  // A broken suture, mineral pitting and dirt caught under the cheekbones.
  const fissure=Math.abs(x-108-7*Math.sin(y*.076)-2.4*Math.cos(y*.57)+rand()*1.7)
  const seam=y>157&&fissure<1.38?.5+.41*rand():1
  const patina=.89+.079*Math.sin(y*.096+Math.cos(x*.17))+.066*Math.sin(.31*x-.45*y)
  const mottling=seam*patina*(.92+.113*Math.sin(x*.18+Math.cos(y*.3))+.105*Math.sin(x*.089-y*.082)+.38*(rand()-.5))
  const value=shade*mottling*clamp01((z-18)/66)*(.76+.24*clamp01((215-y)/37))*(rand()<.048?.32:1)
  color[4*i]=byte(value*162);color[4*i+1]=byte(value*141);color[4*i+2]=byte(value*106);color[4*i+3]=255
  const x1=Z(x+1,y)-Z(x-1,y),y1=Z(x,y+1)-Z(x,y-1)
  gradient(.53*x1+.39*(rand()-.5),.53*y1+.4*(rand()-.5),nor,i)
 }
 function sculpt(nx:number,ny:number,cols:number,bands:number){
 const pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const x=Math.round(i/nx*(w-1)),y=Math.round(j/ny*(h-1))
  const z=smooth(x,y,4)
  pos.push((x-99.5)*.00075,(y-110)*.00075,(Math.max(0,z)-55)*.001)
  uv.push((x+.5)/w,(y+.5)/h)
  if(i&&j){
   const b=i+j*(nx+1)
   for(const [a,c,d] of [[b-nx-2,b-nx-1,b],[b,b-1,b-nx-2]]){
    if(Math.max(pos[a*3+2],pos[c*3+2],pos[d*3+2])>-.049)idx.push(a,c,d)
   }
  }
 }
 // Close the temporal and parietal sides so oblique views do not stretch the face texture.
 const start=pos.length/3
 for(let j=0;j<=bands;j++)for(let i=0;i<=cols;i++){
  const a=i/cols*Math.PI*2,t=j/bands*Math.PI,h=Math.cos(t)
  const span=Math.sin(t),x=Math.sin(a)*span
  pos.push(.069*x,.022+.060*h,-.049+.048*Math.cos(a)*span)
  uv.push(.5+.224*x,.78+.107*h)
  if(i&&j){
   const b=start+i+j*(cols+1)
   idx.push(b-cols-2,b-1,b,b-cols-2,b,b-cols-1)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
 }
 const mat=new T.MeshStandardMaterial({map:field(color,w,h),normalMap:field(nor,w,h),roughness:.87,normalScale:new T.Vector2(.76,.76)})
 return {geo:sculpt(31,35,16,10),mid:sculpt(13,15,8,5),far:sculpt(7,8,6,4),mat}
}
function clamp01(x:number){return Math.min(1,Math.max(0,x))}
// Generate an irregular stack of paired condyles and round broken shafts, in relief.
export function ossuaryMaterial(){
 const w=1024,h=w,z=new Float32Array(w*h),shade=new Float32Array(w*h)
 const lookup=(i:number,j:number)=>(i+w)%w+(j+h)%h*w
 function tip(x:number,y:number,r:number,s:number,phi:number,k:number,back:number){
  const co=Math.cos(phi),si=Math.sin(phi),a=Math.ceil(r*1.35)
  for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++){
   const X=(i*co+j*si)/r,Y=(j*co-i*si)/s
   const d=X*X+Y*Y+.103*Math.cos(4*X-3*Y+k*9)+.088*Math.sin(5.5*X+3*Y)+.055*Math.cos(8*Y-7*X)
   if(d>=1)continue
   const value=back+r*(.74*Math.sqrt(1-d)+.062*Math.sin(7*X+Y)+.029*rand()+.037*Math.sin(13*Y-4*X))
   const id=lookup(Math.round(x)+i,Math.round(y)+j)
   if(value>z[id]){z[id]=value;shade[id]=k}
  }
 }
 for(let layer=0;layer<=1;layer++)for(let row=0;row<32;row++)for(let j=0;j<21;j++){
  const x=(j+(row%2)*.5)*w/21+rand()*14+layer*7,y=row*32+rand()*12+layer*12
  const r=13+rand()*7,s=r*(.61+.62*rand()),phi=(rand()-.5)*2.15,k=.5+rand()*.63,back=layer*8+3*rand()
  if(rand()<.8){
   for(const f of [-1,1])tip(x+f*r*.77*Math.cos(phi),y+f*r*.77*Math.sin(phi),r*.79,s,phi,k*(.92+rand()*.15),back)
  }else tip(x,y,r*1.18,s,phi,k,back)
 }
 const normal=new Uint8Array(w*h*4),col=new Uint8Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=x+y*w,d=z[i]
  let occl=0
  for(const n of [3,11])for(const a of [-n,n]){
   occl+=Math.max(0,z[lookup(x+a,y)]-d)+Math.max(0,z[lookup(x,y+a)]-d)
  }
  const stain=.82+.17*Math.sin(.024*x-.055*y+Math.cos(.14*x))+.125*Math.sin(.057*x+.032*y)+.069*Math.cos(.32*x+.26*y)
  const ao=Math.exp(-occl*.093),p=shade[i]*(.21+.89*clamp01((d-5)/19))*(.71+.51*rand())*ao*(rand()<.049?.34:1)*stain
  col[i*4]=byte(125*p+2);col[i*4+1]=byte(105*p+1);col[i*4+2]=byte(72*p+1);col[i*4+3]=255
  gradient((z[lookup(x+1,y)]-z[lookup(x-1,y)])*.56+(rand()-.5)*.31,(z[lookup(x,y+1)]-z[lookup(x,y-1)])*.56+(rand()-.5)*.31,normal,i)
 }
 return new T.MeshStandardMaterial({map:field(col,w,h),normalMap:field(normal,w,h),side:T.DoubleSide,roughness:.98,vertexColors:true})
}
export function condyle(){
 const geom=new T.SphereGeometry(1,9,5),a=geom.attributes.position,colors=[]
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.93+.07*Math.sin(6*x+y)
  const d=1-.36*Math.exp(-20*x*x)
  a.setXYZ(i,x*k,y*d*k,z*d*k+.12*Math.sin(5*x+y*1.5))
  const ao=Math.max(.035,d*d*(z*.45+.49))
  colors.push(ao,ao*.958,ao*.92)
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals()
 return geom
}
