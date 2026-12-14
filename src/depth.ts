import {at,dist,yaw,clamp,type P} from './level.ts'
// Fictional crosscut in the same x,z coordinates as the museum.
// Keep this layer independent of the original discovery bit offsets.
export const gates=[at(334),at(395)]
export const heading=yaw(gates[0],gates[1]),unit=dist(gates[0],gates[1])/30
const s=Math.sin(heading),c=Math.cos(heading)
export function grid(i:number,j:number):P{
 return {x:gates[0].x+unit*(i*c+j*s),z:gates[0].z+unit*(i*s-j*c)}
}
export const code=(i:number,j:number)=>i*100+j
export const cells=new Map<number,{i:number,j:number,p:P}>()
function span(i:number,j:number,u:number,v:number){
 for(let x=i;x<=u;x++)for(let y=j;y<=v;y++)cells.set(code(x,y),{i:x,j:y,p:grid(x,y)})
}
span(0,0,0,30)
span(-7,5,6,5);span(-7,5,-7,24);span(-7,24,0,24)
span(-7,15,6,15);span(6,5,6,27);span(0,27,6,27)
span(-12,10,-7,10);span(6,20,10,20)
span(-8,14,-6,16);span(5,19,7,21)
export const neighbours=[[1,0],[-1,0],[0,1],[0,-1]]
export function coords(p:P){
 const x=(p.x-gates[0].x)/unit,z=(p.z-gates[0].z)/unit
 return {i:x*c+z*s,j:x*s-z*c}
}
export function tile(p:P){const {i,j}=coords(p);return code(Math.round(i),Math.round(j))}
export function free(i:number,j:number){
 const r=.26/unit
 for(const x of [i-r,i+r])for(const y of [j-r,j+r])if(!cells.has(code(Math.round(x),Math.round(y))))return false
 return true
}
export function moveBelow(p:P,dx:number,dz:number){
 let {i,j}=coords(p)
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14)),x=(dx*c+dz*s)/unit/n,y=(dx*s-dz*c)/unit/n
 for(let k=0;k<n;k++){if(free(i+x,j))i+=x;if(free(i,j+y))j+=y}
 Object.assign(p,grid(i,j))
}
export class Depth{
 below=false
 known=new Set<number>()
 trail:P[]=[]
 pins:P[]=[]
 visit(p:P){
  const k=tile(p)
  if(!cells.has(k))return
  this.known.add(k)
  if(!this.trail.length||dist(p,this.trail[this.trail.length-1])>.72)this.trail.push({...p})
  if(this.trail.length>4000)this.trail.splice(0,200)
 }
 save(){return {below:this.below,known:[...this.known],trail:this.trail,pins:this.pins}}
 static load(raw?:ReturnType<Depth['save']>){
  const d=new Depth()
  if(raw){d.below=!!raw.below;d.known=new Set(raw.known.filter(k=>cells.has(k)));d.trail=raw.trail;d.pins=raw.pins??[]}
  return d
 }
}
export const bottom=-5.4
export const damp=(p:P)=>{const a=coords(p);return clamp((a.j-4)/4)*clamp((28-a.j)/4)}

export const museum=[
 {p:at(812),title:'Cripta del Sacellum',text:'L’eixamplament del passadís forma una capella. L’altar recorda una tomba de l’antiguitat.'},
 {p:at(903),title:'Làmpada sepulcral',text:'Els picapedrers hi mantenien un braser encès dins una copa. Aquí en queda la pedra enfosquida.'}
]
export function exhibitView(p:ReturnType<typeof at>){
 const c=Math.cos(p.angle),s=Math.sin(p.angle)
 const q={x:p.x-.56*c-1.48*s,z:p.z-.56*s+1.48*c}
 return {...q,angle:yaw(q,{x:p.x+c*.86,z:p.z+s*.86})}
}
export const relics=[
 {p:at(670),title:'Una clau de llautó',text:'Una etiqueta de cartró, escrita a mà. «Torn de nit. Recull el rodet abans del canvi de guàrdia.» Porta el número 17. El mateix que duus cosit a la màniga.'},
 {p:at(700),title:'Un rodet de cinta',text:'A la capsa hi ha dos noms ratllats. El primer és il·legible. L’altre és el teu. Una fletxa apunta cap a la font i diu «Torna la veu a la gravadora».'},
 {p:at(730),title:'La gravadora',text:'La cinta gira a l’inrevés. La teva veu, molt a prop, diu «Si em sents, ja has sortit. Deixa’m sortir a mi també.»'}
]
export const endings=[
 {title:'Torn de dia',text:'Trenques la cinta. Els passos callen. Quan fas un pas tampoc sents els teus. Al marge del full de torns algú acaba de signar la teva sortida.'},
 {title:'Una segona veu',text:'Prems el botó vermell. Una respiració et respon a cau d’orella. A la cinta hi ha dues persones caminant i, a la galeria, una silueta que ja coneix el camí.'}
]
