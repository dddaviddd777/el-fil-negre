import raw from './plan.ts'
export const {points,exits,walls,chambers,length:total}=raw
export const paths=raw.paths as [number,number,number[][]][]
export const places=['Avenue de Montsouris','La marca de Guillaumot','Aqüeducte d’Arcueil','L’Atelier','Catacombes basses','Entrada de l’ossari','Les hagues','El mur restaurat','Font de la Samaritaine','La Revolució','La Cripta de la Passió']
export const info=[
 'Els noms gravats sota terra recorden els carrers de la superfície. Avui, l’antiga avinguda de Montsouris es diu avenue René-Coty.',
 '65 G 1781. El número de l’obra, la inicial de l’inspector i l’any de consolidació de la galeria.',
 'Un aqüeducte del segle XVII travessa el subsòl per damunt d’aquestes galeries. El 1781, un esfondrament en va malmetre un tram.',
 'Els picapedrers deixaven massissos de roca o apilaven blocs de pedra per sostenir el sostre. Aquí pots passar entre els dos tipus de suport.',
 'La rampa comunicava dos nivells de pedrera. Els pilars toscans reforcen la volta.',
 '«Atura’t! Aquí és l’imperi de la mort.» A partir d’aquest llindar comença l’ossari municipal.',
 'Darrere les fileres de cranis i ossos llargs s’acumulen altres restes. Les plaques recorden els cementiris de procedència.',
 'Els murs restaurats descansen sobre una base de pedra. Els ossos s’apilen en sec, sense ciment.',
 'Aquest pou arribava a una petita capa freàtica. Els picapedrers en treien aigua per preparar el morter.',
 'La inscripció commemora les víctimes dels combats del 10 d’agost de 1792 a les Tulleries.',
 'Un pilar revestit d’ossos pren la forma d’una bóta. El 1897 s’hi va celebrar un concert de matinada.'
]
export const portals=['Denfert-Rochereau','Avenue René-Coty','Pou de les ombres','Escala del nord','Passatge del rellotge','Pou de la calç','Escala dels ecos','Pou de les aigües']
export const types=['Pedrera','Ossari municipal','Galeria de consolidació','Galeria inundada','Pas estret','Enllaç']
export type P={x:number,z:number}
export type Seg={a:P,b:P,dx:number,dz:number,len:number,run:number,k:number,i:number,w:number}
export const point=([x,z]:number[]):P=>({x,z})
export const dist=(a:P,b:P)=>Math.hypot(a.x-b.x,a.z-b.z)
export const clamp=(n:number,a=0,b=1)=>Math.max(a,Math.min(n,b))
export const mix=(a:number,b:number,q:number)=>a+(b-a)*q
// Smooth quarry ramps over the existing plan. Heights are game values.
// Use the same profile for floor, ceiling, player, shadows and props.
export function ramp(x:number,z:number){
 if(x>1&&x<54&&z>56&&z<110){
  const u=clamp(1-((x-27)/25)**2-((z-82)/24)**2)
  return -1.94*u*u*(3-2*u)
 }
 if(x> -97&&x< -43&&z>730&&z<780){
  const u=clamp(1-((x+70)/26)**2-((z-755)/24)**2)
  return 1.65*u*u*(3-2*u)
 }
 return 0
}
export const ground=(x:number,z:number)=>ramp(x,z)+.38*Math.sin(.072*x+.054*z)+.27*Math.cos(.091*z-.054*x)+.028*Math.sin(x*.48+z*.44)
export const high=(x:number,z:number)=>2.56+.21*Math.sin(x*.14+z*.077)+.17*Math.sin(z*.183-x*.122)-.27*clamp(Math.sin(.053*z-.037*x)*2-.68)*clamp(Math.sin(.16*z+.23*x)+.3)
export const id=(x:number,z:number)=>Math.floor(x/12)*10000+Math.floor(z/12)
function seg(p:number[],q:number[],run=0,k=0,i=0,w=2):Seg{
 const a=point(p),b=point(q)
 return {a,b,dx:b.x-a.x,dz:b.z-a.z,len:dist(a,b),run,k,i,w}
}
const near=new Map<number,Seg[]>(),solid=new Map<number,Seg[]>()
function add(map:Map<number,Seg[]>,s:Seg,margin:number){
 for(let x=Math.floor((Math.min(s.a.x,s.b.x)-margin)/12);x<=Math.floor((Math.max(s.a.x,s.b.x)+margin)/12);x++)
 for(let z=Math.floor((Math.min(s.a.z,s.b.z)-margin)/12);z<=Math.floor((Math.max(s.a.z,s.b.z)+margin)/12);z++){
 const key=x*10000+z
 if(!map.has(key))map.set(key,[])
 map.get(key)!.push(s)
 }}
export const sections:Seg[][]=[]
export const tour:Seg[]=[]
let run=0
for(const [i,[k,w,ps]] of paths.entries()){
 if(i>2)run=0
 const list:Seg[]=[]
 for(let j=1;j<ps.length;j++){
  const s=seg(ps[j-1],ps[j],run,k,i,w)
  if(s.len<.0001)continue
  add(near,s,12);list.push(s);if(i<3)tour.push(s)
  run+=s.len
 }
 sections.push(list)
}
export const edges:Seg[]=[]
for(const ring of walls)for(let i=1;i<ring.length;i++){
 const s=seg(ring[i-1],ring[i]);if(s.len>.0001){edges.push(s);add(solid,s,5)}
}
export function foot(p:P,s:Seg){
 const t=clamp(((p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz)/(s.len*s.len))
 return {x:s.a.x+t*s.dx,z:s.a.z+t*s.dz,t}
}
export function locate(p:P,list?:Seg[]){
 const candidates=list??near.get(id(p.x,p.z))??tour
 let s=candidates[0],d=Infinity
 for(const l of candidates){
  const q=foot(p,l),v=(q.x-p.x)**2+(q.z-p.z)**2
  if(v<d){s=l;d=v}
 }
 const q=foot(p,s)
 return {...q,d:Math.sqrt(d),s,along:s.run+q.t*s.len}
}
export function on(s:Seg,t:number,side=0){return {x:s.a.x+(s.dx*t-s.dz*side)/s.len,z:s.a.z+(s.dz*t+s.dx*side)/s.len}}
export const yaw=(a:P,b:P)=>Math.atan2(b.x-a.x,-(b.z-a.z))
export function at(d:number){
 const s=tour.find(s=>s.run+s.len>=d)??tour[tour.length-1]
 return {...on(s,clamp(d-s.run,0,s.len)),angle:yaw(s.a,s.b)}
}
export const sites=points.map(at)
export function closeBy(p:P,list:P[]){
 let d=Infinity,index=0
 list.forEach((v,i)=>{const a=dist(p,v);if(a<d){index=i;d=a}})
 return {d,index}
}
export const doors=exits.map(point)
export const blocks:{x:number,z:number,r:number,type:string}[]=[]
for(const [i,side,r,type] of [[3,2.1,.64,'stone'],[3,-2,.52,'pillar'],[8,1.63,.88,'well'],[10,-1.59,1.02,'barrel']] as const){
 const {x,z,angle}=sites[i]; blocks.push({x:x-Math.cos(angle)*side,z:z-Math.sin(angle)*side,r,type})
}
const spur=sections[58][1]
blocks.push({...on(spur,spur.len+2.012),r:.487,type:'cross'})
// The gate partly closes a wider junction. Keep the camera inside the clear opening.
const port=sites[5],nx=Math.cos(port.angle),nz=Math.sin(port.angle)
function gateClearance(p:P){
 const x=p.x-port.x,z=p.z-port.z
 if(Math.abs(x)>2.7||Math.abs(z)>2.7)return
 const side=x*nx+z*nz,along=x*nz-z*nx
 if(Math.abs(along)<.8&&Math.abs(side)>.42&&Math.abs(side)<1.86){
  const shift=Math.sign(side)*.42-side
  if(Math.abs(shift)<.8-Math.abs(along)||Math.abs(along)<.525){
   p.x+=nx*shift;p.z+=nz*shift
  }else{
   const v=Math.sign(along)*.8-along
   p.x+=nz*v;p.z-=nx*v
  }
 }
}
// Stone plinths against the right wall. Keep the centre of the visit clear.
const plinths=[at(812),at(903)]
function clearPlinth(p:P){
 for(const [i,v] of plinths.entries()){
  const x=p.x-v.x,z=p.z-v.z
  if(x*x+z*z>4)continue
  const c=Math.cos(v.angle),s=Math.sin(v.angle),side=x*c+z*s,forward=x*s-z*c
  const d=side-.315,b=(i?.59:1.21)-Math.abs(forward)
  if(d<=0||b<=0)continue
  if(d<=b){p.x-=c*d;p.z-=s*d}
  else {const k=Math.sign(forward)*b;p.x+=s*k;p.z-=c*k}
 }
}
export function move(p:P,dx:number,dz:number){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.095))
 for(let i=0;i<n;i++){
  p.x+=dx/n;p.z+=dz/n
  function push(q:P,r:number){
   const d=dist(q,p)
   if(d<r&&d>.000001){p.x+=((p.x-q.x)/d)*(r-d);p.z+=((p.z-q.z)/d)*(r-d)}
  }
  for(let j=0;j<3;j++){
   for(const s of solid.get(id(p.x,p.z))??[])push(foot(p,s),.314)
   for(const q of blocks)push(q,q.r+.27)
   gateClearance(p);clearPlinth(p)
  }
 }
}
export function portalPose(i:number){
 const p=doors[i],s=locate(p).s
 const angle=i===0?at(0).angle:i===1?at(1500).angle+Math.PI:dist(s.a,p)<dist(s.b,p)?yaw(s.a,s.b):yaw(s.b,s.a)
 return {...p,angle}
}
export function wall(p:P){return locate(p,solid.get(id(p.x,p.z)))}
export function zone(p:P){
 if(p.z < -440)return p.x< -170?'Montparnasse':'Raspail'
 if(p.z < -206)return p.x>75?'Saint-Jacques':'Denfert-Rochereau'
 if(p.z > 405)return p.x < -220?'Alésia':'Montsouris'
 if(p.x < -115)return 'Petit-Montrouge'
 if(p.x > 130)return 'Dareau'
 return p.z>148?'Rémy-Dumoncel':p.z>64?'Hallé':'René-Coty'
}

// Preserve lengths and offsets of the 0.9 survey. The centreline of link 63
// crossed a portal column. Render the playable detour at the same bit offsets.
export function routeLine(s:Seg,start=0,end=s.len):P[]{
 if(s!==sections[63][0]||start>=2.4)return [on(s,start),on(s,end)]
 const a=s.a,b=at(points[5]+1.25),c=on(s,2.4)
 const bend=2.4*dist(a,b)/(dist(a,b)+dist(b,c))
 function sample(t:number){
  if(t>=2.4)return on(s,t)
  const [p,q,f]=t<bend?[a,b,t/bend] as const:[b,c,(t-bend)/(2.4-bend)] as const
  return {x:mix(p.x,q.x,f),z:mix(p.z,q.z,f)}
 }
 return [start,bend,2.4,end].filter((t,i)=>!i||i===3||t>start&&t<end).map(sample)
}
export const atlasPaths=paths.map(([k,w,ps],i):[number,number,number[][]]=>
 [k,w,i===63?[...routeLine(sections[i][0]).map(q=>[q.x,q.z]),...ps.slice(2)]:ps])
