import {type P,clamp} from './level.ts'
import {streetNames} from './noms.ts'
import surface from './surface.ts'

// Keep map labels and live position on the same road, even between text anchors.
const axes=surface.streets.flatMap((points,i)=>{
 const label=streetNames[i]
 if(!label)return []
 const name=(label[0].toUpperCase()+label.slice(1)).replaceAll("'",'’')
 return points.slice(1).map(([x,z],k)=>{
  const [a,b]=points[k],dx=x-a,dz=z-b
  return {a,b,dx,dz,name,len2:dx*dx+dz*dz||1}
 })
})

export function nearbyLabel(p:P){
 let min=46**2,title=''
 for(const s of axes){
  const x=p.x-s.a,z=p.z-s.b
  const t=clamp((x*s.dx+z*s.dz)/s.len2)
  const d=(x-s.dx*t)**2+(z-s.dz*t)**2
  if(d<min){min=d;title=s.name}
 }
 return title
}
