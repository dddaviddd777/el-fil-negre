import {type P,clamp,dist,locate,tour,at,blocks,sites,points,yaw,wall} from './level.ts'
export const lower=625,upper=775
export const well=blocks.find(b=>b.type==='well')!
export const lowerGate=points[5]
export function station(p:P){
 const q=locate(p,tour)
 const weight=clamp((q.along-lower+3)/3)*clamp((upper+3-q.along)/3)*clamp((5-q.d)/2)
 const pool=clamp((9-dist(p,well))/6)
 const alcove=clamp((4-dist(p,sites[7]))/2)
 const stone=clamp((lowerGate+4-q.along)/4)
 return {along:q.along,offset:q.d,weight,pool,stone,alcove}
}
export const checkpoint=(s:number)=>s<lower+.45?lower:s>upper-.45?upper:s
export function guided(d:number,dir:number,dt:number,speed:number,short:boolean){
 const bound=short?(dir>0?upper:lower):1500
 const focus=points.findIndex((v,i)=>i>=5&&i<=8&&Math.abs(v-d)<4.4)
 const ease=(x:number)=>{const a=clamp(x);return a*a*(3-2*a)}
 const close=short&&focus>=5
 if(close&&speed<2)speed*=1-.49*ease((4.4-Math.abs(points[focus]-d))/2.83)
 const next=dir>0?Math.min(bound,d+speed*dt):Math.max(bound,d-speed*dt)
 const pos=at(next),target=at(next+dir*1.35)
 let angle=yaw(pos,target),pitch=-.045
 if(close){
  const progress=(points[focus]-next)*dir
  const w=ease((4.4-progress)/2.54)*ease((progress+1.15)/2.25)
  const item=focus===8?well:marker(focus)
  const delta=yaw(pos,item)-angle
  if(focus!==5)angle+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-1.23,1.23)*w*.91
  pitch+=[.205,-.068,-.1,-.324][focus-5]*w
 }
 return {next,pos,angle,pitch,end:Math.abs(next-bound)<.001}
}
// Positions in the game only. Re-use the same sight lines for photographs and regression tests.
function marker(i:number){
 const a=sites[i],s=i%2===0?-1:1
 return wall({x:a.x+Math.cos(a.angle)*s*.79,z:a.z+Math.sin(a.angle)*s*.79})
}
export function study(i:number){
 const pos=at(points[i]-[4.18,2.1,2.26,2.95][i-5])
 const a=sites[i],face=marker(i)
 pos.angle=yaw(pos,i===5?a:i===8?well:face)
 return {...pos,pitch:[.018,-.095,-.128,-.246][i-5]}
}

// Separate the museum record from estimates and gameplay inventions.
export const observations:Record<number,{documented:string,estimated:string,fiction?:string}>={
 5:{documented:'La llinda gravada i els rombes clars sobre els pilars foscos.',estimated:'La profunditat del portal, les mides del pas i els punts de llum.',fiction:'Les marques que intervenen en el misteri.'},
 6:{documented:'Les fileres de cranis i ossos llargs i la placa dels Innocents.',estimated:'La disposició de cada resta i la ubicació de la placa. Les lletres s’han redibuixat.'},
 7:{documented:'El mur restaurat i el sòcol de pedra.',estimated:'L’alçada de les fileres i la mida del sòcol.',fiction:'La placa que identifica la restauració dins del joc.'},
 8:{documented:'El brocal de la font i la barana de ferro.',estimated:'La cota de l’aigua, el nombre de barrots i el ressò de la sala.',fiction:'El pas que s’obre al relat de misteri.'}
}
export function evidence(i:number){
 const item=observations[i]
 if(!item)return []
 const rows=[['Documentat',item.documented],['Estimat',item.estimated]]
 if(item.fiction)rows.push(['Ficció',item.fiction])
 return rows
}
