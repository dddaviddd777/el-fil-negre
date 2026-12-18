import {type P,dist,locate,sections,routeLine,closeBy,doors,blocks,clamp,mix,yaw,wall} from './level.ts'
import {crawlDistance,walk} from './explore.ts'

// Local navigation. Query the actual collision solver (including the portal,
// pedestals, well and chamber interiors). Never link paths through thin walls.
export function passable(p:P){
 if(crawlDistance(p)<1.07||locate(p).s.k===4||wall(p).d<.31399)return false
 // At the exact centre of a solid the movement solver has no push normal.
 if(blocks.some(q=>dist(p,q)<q.r+.26999))return false
 const q={x:p.x,z:p.z}
 walk(q,0,0,0)
 return dist(p,q)<.00001
}
export function clearLine(a:P,b:P){
 const n=Math.ceil(dist(a,b)/.19)
 for(let i=1;i<n;i++)if(!passable({x:mix(a.x,b.x,i/n),z:mix(a.z,b.z,i/n)}))return false
 return true
}
export function refuge(p:P){
 return closeBy(p,doors).d<3.6||crawlDistance(p)<1.7||locate(p).s.k===4
}

// A small A* search around the last sighting. The grid exists only for a
// single route, not for the whole city. Pull the path taut at each corner.
type Node=P&{i:number,j:number,cost:number,score:number,prev?:Node}
export function route(a:P,b:P):P[]{
 if(dist(a,b)>32||!passable(b))return []
 if(clearLine(a,b))return [{...b}]
 const size=.49,open:Node[]=[{...a,i:0,j:0,cost:0,score:dist(a,b)}]
 const best=new Map([[0,0]])
 while(open.length&&best.size<1150){
  let k=0
  for(let i=1;i<open.length;i++)if(open[i].score<open[k].score)k=i
  const u=open[k];open[k]=open[open.length-1];open.pop()
  const d=dist(u,b)
  if(d<1.6&&clearLine(u,b)){
   const raw:P[]=[{...b}]
   for(let v:Node|undefined=u;v;v=v.prev)raw.push({x:v.x,z:v.z})
   const result:P[]=[]
   for(let i=raw.length-1;i>0;){
    let j=0
    while(j<i-1&&!clearLine(raw[i],raw[j]))j++
    result.push(raw[j]);i=j
   }
   return result
  }
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
   if(!x&&!z)continue
   const i=u.i+x,j=u.j+z,key=i*512+j,cost=u.cost+size*(x*z?Math.SQRT2:1)
   if(cost>36||cost>= (best.get(key)??Infinity)-.0001)continue
   const p={x:a.x+i*size,z:a.z+j*size}
   if(!passable(p)){best.set(key,-1);continue}
   if(!clearLine(u,p))continue
   best.set(key,cost)
   open.push({...p,i,j,prev:u,cost,score:cost+dist(p,b)*1.06})
  }
 }
 return []
}

// Follow the likely direction of travel around the next elbow. Use the same
// detour as the map near the ossuary door. No straight extrapolation through rock.
export function ahead(p:P,angle:number,length:number){
 const {s,t}=locate(p),line=sections[s.i],dir=Math.cos(yaw(s.a,s.b)-angle)>0?1:-1
 for(let i=line.indexOf(s);line[i];i+=dir){
  const seg=line[i],points=routeLine(seg,seg===s&&dir>0?t*s.len:0,seg===s&&dir<0?t*s.len:seg.len)
  if(dir<0)points.reverse()
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j],d=dist(a,b)
   if(d>=length&&d>0)return {x:mix(a.x,b.x,length/d),z:mix(a.z,b.z,length/d)}
   length-=d
  }
 }
}
export function soundPath(listener:P,points:P[]){
 let range=0,bends=0,from=listener,heading:number|undefined,bearing=0
 for(const q of points){
  const d=dist(from,q)
  if(d<.02)continue
  const a=yaw(from,q)
  if(heading===undefined)bearing=a
  else bends+=Math.acos(clamp(Math.cos(a-heading),-1,1))
  heading=a;range+=d;from=q
 }
 return {range,bends,bearing}
}
