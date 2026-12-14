import * as T from 'three'
import {type Batch} from './world.ts'
import {bottom,grid,cells,code,neighbours,unit,heading,gates,museum,relics} from './depth.ts'
import {ground,type P} from './level.ts'
import {random} from './materials.ts'
import {caches} from './expedition.ts'

type Tools={batch:()=>Batch,slabs:T.Material,old:T.Material,rubble:T.Material,rock:T.Material,floor:T.Material,iron:T.Material,plain:T.Material,lamps:T.Material}
export function quarry(t:Tools){
 const b=t.batch(),r=random(317),a=heading,u=unit,h=2.36
 const lights:T.Vector3[]=[]
 const box=(m:T.Material,p:P,y:number,w:number,height:number,d:number,angle=a,col=0xffffff)=>b.box(m,p.x,bottom+y,p.z,w,height,d,angle,col)
 for(const {i,j,p} of cells.values()){
  const chamber=(i< -5&&j>=14&&j<=16)||(i>4&&j>=19&&j<=21)
  const along=cells.has(code(i,j+1))||cells.has(code(i,j-1))
  const az=along?a:a+Math.PI/2
  box(t.floor,p,-.051,u+.002,.102,u+.002,a,j>5&&j<27?0xab9d80:0x9e9276)
  box(t.rock,p,h+.086,.002+u,.18+r()*.08,u+.002,a+Math.floor(r()*4)*Math.PI/2,0xb1a995)
  for(const [x,z] of neighbours){
   if(cells.has(code(i+x,j+z)))continue
   const dir=a+Math.atan2(x,z)
   const q=grid(i+x*.55,j+z*.55)
   const face=chamber?t.old:i>0?t.rubble:t.rock
   box(face,q,1.12,u+.035,2.64,.24,dir,0xe6ddce)
   // Exposed beds of stone vary in thickness. Keep the central span unobstructed.
   const tint=[0xa9957d,0x94836e,0xb7afa4,0xcac0b1]
   for(let row=0;row<3;row++){
    const cap=row===2,off=cap?2.16:row*.267+.109
    const n=2+Math.floor(r()*3)
    for(let k=0;k<n;k++){
     const d=(k+.5)/n-.5,m=grid(i+x*.485+z*d,j+z*.485-x*d)
     b.box(cap?t.rock:t.old,m.x,bottom+off+r()*.05,m.z,u/n-.012,.24+(cap?.19:0),.098+r()*.108,dir,tint[Math.floor(r()*4)],r()*.067-.033)
    }
   }
   for(let k=0;k<6;k++){
    const d=r()-.5,m=grid(i+x*.47+z*d,j+z*.47-x*d)
    b.box(t.rubble,m.x,bottom+.025,m.z,.04+r()*.22,r()*.12,r()*.15,dir+r()*.38,0x8c8173,r()*.5)
   }
   if((i*3+j)%4===0){
    for(let k=0;k<6;k++){
     const v=grid(i+x*.463,j+z*.463)
     box(t.slabs,v,k*.394+.19,.39+r()*.08,.39,.237+r()*.07,dir,k===0?0x797267:0xb4a696)
    }
   }
  }
  if(!chamber){
   for(const k of [-1,1]){
    const q=grid(i+(along?.31*k:0),j+(along?0:.31*k))
    box(t.iron,q,2.21,.035,.057,u+.012,az,0x604231)
   }
   if((i+j)%3===0)box(t.old,p,2.247,u,.18,.384,az,0xa99c85)
  }
  if((i===0&&[1,15,29].includes(j))||(i===-7&&j===15)||(i===6&&j===20)){
   box(t.iron,p,2.17,.23,.087,.33,az,0x47372c)
   box(t.lamps,p,2.07,.098,.134,.105)
   lights.push(new T.Vector3(p.x,bottom+1.945,p.z))
   for(const k of [-1,1]){
    const q=grid(i+.04*k,j)
    box(t.iron,q,2.08,.009,.176,.141,a,0x48392b)
   }
  }
  if(i===0&&[5,15,24].includes(j)){
   for(const dir of [1,-1]){
    const q=grid(0,j-.43*dir)
    box(t.old,q,2.019,1.77,.276,.085)
    b.label(grid(0,j-.47*dir),dir===1?a:a+Math.PI,bottom+2.012,1.31,[j===15?(dir===1?'<   EST   ·   XVII':'XVII   ·   EST   >'):'GALERIE   XVII'],true,false,.18)
   }
  }
 }
 for(const j of [0,30]){
  const d=j?1:-1
  for(const k of [-1,1])box(t.iron,grid(k*.15,j+.42*d),1.2,.049,2.4,.064,a,0x946142)
  for(let k=0;k<9;k++)box(t.iron,grid(0,j+.42*d),.14+k*.277,.645,.043,.051,a,0xb17b50)
  b.label(grid(0,j+.38*d),j?a:a+Math.PI,bottom+1.62,.8,[j?'PUITS  II':'PUITS  I'],true)
 }
 return {group:b.finish(),lights}
}
function offset(p:P,angle:number,x:number,z=0){
 return {x:p.x+x*Math.cos(angle)+z*Math.sin(angle),z:p.z+x*Math.sin(angle)-z*Math.cos(angle)}
}
export function shafts(t:Tools){
 const b=t.batch()
 gates.forEach((p,i)=>{
  const a=p.angle,g=ground(p.x,p.z)
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,m=t.iron,col=0x9c6f47)=>{
   const q=offset(p,a,x,z);b.box(m,q.x,g+y,q.z,w,h,d,a,col)
  }
  box(.52,.018,0,.91,.048,1.23,t.plain,0x171310)
  for(let j=0;j<10;j++)box(.125+.086*j,.047,0,.042,.054,1.17)
  for(const z of [-.47,.47]){
   box(.89,.67,z,.065,1.34,.057)
   box(.77,1.31,z,.28,.056,.06)
  }
  for(let k=0;k<4;k++)box(.886,.16+k*.29,0,.048,.042,.92)
  box(.944,1.55,0,.075,.341,1.24,t.old,0xb3a99a)
  b.label(offset(p,a,.893),a+Math.PI/2,g+1.55,1.13,[i?'PUITS  II  ·  −5 M':'PUITS  I  ·  −5 M'],true)
 })
 return b.finish()
}
export function monuments(t:Tools){
 const b=t.batch()
 museum.forEach(({p},i)=>{
  const a=p.angle,g=ground(p.x,p.z),q=offset(p,a,.89)
  if(i){
   b.cyl(t.old,q,g+.105,.303,.21,0xaaa090)
   b.cyl(t.slabs,q,g+.57,.162,.75,0xcac0b1,.123)
   b.cyl(t.old,q,g+1.055,.122,.253,0x887560,.336)
   b.cyl(t.plain,q,g+1.187,.293,.029,0x31271f)
   b.cyl(t.slabs,q,g+1.175,.345,.056,0x96826e)
  }else{
   for(const side of [-1,1]){
    const v=offset(p,a,.974,side*1.17)
    b.cyl(t.slabs,v,g+1.18,.172,2.52,0xc7bba1,.148)
    b.cyl(t.old,v,g+2.13,.222,.18,0xcbb99d)
   }
   for(const [y,w,h,d] of [[.095,.64,.19,1.92],[.54,.48,.74,1.68],[.96,.635,.115,1.927],[1.065,.532,.09,1.82]])b.box(t.old,q.x,g+y,q.z,w,h,d,a)
   b.label(offset(p,a,.639),a+Math.PI/2,g+.581,.88,['D.  M.'],true)
   for(const [w,h,y] of [[.04,.63,1.43],[.37,.042,1.53]])b.box(t.iron,q.x,g+y,q.z,w,h,.051,a+Math.PI/2,0x524431)
  }
  b.label(offset(p,a,.96),a+Math.PI/2,g+1.933,1.3,[i?'LAMPE SÉPULCRALE':'SACELLUM'],true)
 })
 return b.finish()
}
export function items(t:Tools){
 return [...caches,...relics.map(({p})=>({p,below:false}))].map(({p,below},i)=>{
  const b=t.batch(),a='angle' in p?Number(p.angle):heading,g=below?bottom:ground(p.x,p.z)
  const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,col:number)=>{
   const q=offset(p,a,x,z);b.box(m,q.x,y+g,q.z,w,h,d,a,col)
  }
  const x=i===3?.18:-.62
  const y=i===3?.73:i>=4?.9:.36
  box(i<3?t.iron:t.old,x,y*.5,0,.478,y,.377,i<3?0x61715c:0x948677)
  box(t.iron,x,y,0,.5,.054,.394,0x866033)
  if(i===3){
   box(t.plain,x,y+.07,0,.235,.062,.293,0xecd7ab)
   for(const j of [.034,.109])box(t.plain,x,y+j,0,.254,.02,.303,0xb7301a)
   box(t.plain,x-.119,y+.071,0,.024,.085,.298,0x8f190f)
   box(t.plain,x,y+.123,0,.136,.007,.065,0xe8c98e)
  }else if(i===4){
   box(t.iron,x,y+.044,0,.227,.021,.027,0xffcb76)
   for(const k of [0,1])box(t.iron,x-.1+k*.035,y+.045,-.022,.02,.023,.047,0xffcf85)
   b.cyl(t.iron,offset(p,a,x+.12),g+y+.045,.055,.024,0xefbf69)
  }else if(i>=5){
   if(i===6)box(t.plain,x,y+.068,0,.349,.089,.29,0x393631)
   for(const k of i===5?[0]:[-.083,.083]){
    const q=offset(p,a,x+k)
    b.cyl(t.iron,q,g+y+.146,.079,.049,0xb4aa96)
    b.cyl(t.plain,q,g+y+.173,.026,.008,0x20201f)
   }
  }else for(const side of [-1,1])box(t.iron,x+.17*side,y*.54,0,.036,y+.055,.402,0xb98d47)
  box(t.lamps,x,y-.086,-.197,.077,.022,.021,0xffffff)
  return b.finish()
 })
}
