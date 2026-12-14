import * as T from 'three'
import {rooms} from './explore.ts'
import {ground} from './level.ts'
import type {Batch} from './world.ts'
import {painted,random} from './materials.ts'
const link=new T.TorusGeometry(.025,.0065,7,18).toNonIndexed()
const rim=new T.TorusGeometry(.863,.017,7,64).rotateX(Math.PI/2).toNonIndexed()
const panel=new T.PlaneGeometry(1,1).toNonIndexed()
const disc=new T.CylinderGeometry(1,1,1,36).rotateX(Math.PI/2).toNonIndexed()
const worn=new T.IcosahedronGeometry(1,1).toNonIndexed()
const mural=new T.MeshStandardMaterial({transparent:true,roughness:.89,depthWrite:false,map:painted(1024,512,c=>{
 const r=random(763)
 c.lineJoin='round'
 c.fillStyle='#bc682f';c.beginPath();c.arc(706,147,98,0,Math.PI*2);c.fill()
 for(let n=0;n<11;n++){
  c.beginPath()
  for(let x=0;x<=970;x+=4){
   const h=Math.sin(x*.014+n*.16)*29+Math.sin(x*.025)*14
   c.lineTo(26+x,179+n*23+h*(1+n*.03)+r()*3)
  }
  c.strokeStyle=['#202827','#44767a','#ece1b8','#2b5350'][n%4];c.lineWidth=18+r()*6;c.stroke()
 }
 c.globalCompositeOperation='destination-out'
 for(let i=0;i<23000;i++){
  c.fillStyle='rgba(0,0,0,'+r()*.85+')';c.fillRect(r()*1024,r()*512,r()*5,r()*4)
 }
})})
export function furnish(b:Batch,r:typeof rooms[number],m:{old:T.Material,slabs:T.Material,rock:T.Material,patina:T.Material,plain:T.Material,rough:T.Material}){
 const {old,slabs,rock,patina,plain,rough}=m
 const {pos,angle:a,i}=r,rand=random(i+853),g=ground(r.p.x,r.p.z)
 const box=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,tint:number,tilt=0)=>{
  const v=pos(x,z);b.box(mat,v.x,g+y,v.z,w,h,d,a,tint,tilt)
 }
 const medallion=(mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,col:number)=>{
  const v=pos(x,z);b.item(disc,mat,v.x,g+y,v.z,w,h,d,a,col)
 }
 const metal=(x:number,y:number,z:number,w:number,h:number,d:number,tilt=0)=>box(patina,x,y,z,w,h,d,0x684c37,tilt)
 const rockBit=(x:number,y:number,z:number,w:number,h:number,d:number,c:number)=>{
  const u=pos(x,z);b.item(worn,rough,u.x,g+y,u.z,w,h,d,a,c,rand()*.31-.155)
 }
 // A solid backing keeps props and wall art clear of the irregular quarry surface.
 for(let j=0;j<7;j++){
  const n=j%2?4:5
  for(let k=0;k<n;k++)box(i===6?slabs:old,(k+.5-n/2)*3.42/n,j*.404+.155,2.77+rand()*.028,3.42/n-.007,.4,.48,rand()>.4?0x998e7c:0xc2b59b)
 }
 for(const sign of [-1,1]){
  box(rough,1.61*sign,1.26,2.43,.28,2.84,.49,0x8c836a)
  for(let j=0;j<21;j++)rockBit(sign*(1.15+rand()*.58),.024,rand()*1.46+.76,.038+rand()*.12,.028+rand()*.071,.04+rand()*.085,0x8a775c)
 }
 if(i===0){
  // A limestone mask in low relief.
  rockBit(0,1.16,2.44,.72,.947,.37,0xcac0a6)
  for(let n=0;n<19;n++){
   const t=n*Math.PI/18
   rockBit(.702*Math.cos(t),1.16+.883*Math.sin(t),2.289,.13,.215,.145,0xbbaa8f)
  }
  for(const s of [-1,1]){
   rockBit(s*.29,1.04,2.23,.266,.333,.169,0xd4c09c)
   rockBit(s*.277,1.523,2.113,.272,.106,.183,0xcbbd9e)
   medallion(plain,s*.241,1.372,2.087,.142,.065,.044,0x221f1b)
   rockBit(s*.243,1.33,2.071,.161,.064,.089,0xb9a98c)
  }
  rockBit(0,1.22,2.048,.123,.36,.19,0xd9c7a6)
  for(const s of [-1,1])rockBit(s*.084,.875,2.03,.113,.039,.083,0x9d8165)
  rockBit(0,.801,2.027,.179,.043,.075,0xb39e81)
  for(let j=-4;j<=4;j++)rockBit(j*.085,.598+.011*j*j,2.177,.066,.288-.006*j*j,.13,0x97836d)
  box(old,0,.22,2.32,1.48,.61,.81,0xd0bea2)
 }else if(i===1){
  for(const h of [.46,1.4]){
   metal(0,h,1.94,2.45,.07,.87)
   box(rough,0,h+.095,1.925,2.38,.13,.86,0x55523c)
   box(rough,-.82,h+.19,1.92,.56,.117,.69,0xb5ab89,.035)
   for(const s of [-1,1])for(const z of [1.53,2.37])metal(s*1.193,h,.054+z,.05,1.51,.05)
  }
  box(old,.811,.186,1.39,.642,.43,.478,0x57412a)
  b.cyl(plain,pos(.765,1.38),g+.474,.064,.148,0xb6b8a1)
  b.cyl(plain,pos(.765,1.38),g+.551,.053,.009,0x251e19)
 }else if(i===2){
  box(rough,0,1.18,2.448,2.99,1.71,.132,0xbbaf95)
  const v=pos(0,2.366);b.item(panel,mural,v.x,g+1.178,v.z,3,1.68,1,a)
  for(let n=0;n<5;n++)b.cyl(patina,pos(.39+n*.15,2.074+rand()*.18),g+.107,.044,.249,0x756558)
 }else if(i===3){
  box(plain,0,1.41,2.298,3.06,1.77,.16,0x161310)
  box(old,0,1.41,2.202,2.877,1.592,.048,0xc1bba5)
  for(const s of [-1,1]){
   box(old,.79*s,.43,1.538,1.031,.118,.41,0x65402c)
   for(const x of [-.35,.35])metal(.79*s+x,.19,1.535,.066,.5,.31)
  }
  metal(0,.66,1.226,.459,.311,.464);metal(0,.254,1.226,.081,.778,.078)
  box(plain,0,.65,.981,.391,.226,.025,0x31302b)
  for(let n=0;n<7;n++)box(plain,-.134,.58+n*.024,.964,.079,.008,.01,0x0b0c0a)
  for(const x of [.05,.147]){
   medallion(patina,x,.677,.957,.037,.037,.025,0xb9a485)
   medallion(plain,x,.677,.929,.024,.024,.01,0x211b10)
  }
  metal(0,.095,1.226,.372,.069,.346)
  medallion(plain,.092,.66,1.559,.092,.092,.12,0x231e19)
  for(const x of [-.138,.138]){
   medallion(patina,x,.918,1.155,.145,.145,.047,0x58483b)
   medallion(plain,x,.918,1.088,.032,.032,.016,0x24211d)
   medallion(patina,x,.918,1.069,.013,.013,.014,0xbda280)
   for(let j=0;j<6;j++)medallion(plain,x+Math.sin(j*1.047)*.097,.918+Math.cos(j*1.047)*.097,1.122,.027,.027,.014,0x151311)
  }
 }else if(i===4){
  const v=pos(0,1.632)
  b.cyl(plain,v,g+.347,.71,.86,0x060607)
  b.cyl(rough,v,g+.071,.793,.427,0x5c5148)
  for(let k=0;k<16;k++){
   const t=k*Math.PI/8,o=pos(.752*Math.sin(t),1.632+.752*Math.cos(t))
   b.box(old,o.x,g+.61,o.z,.293,.66,.241,a+t,0x9b8a70)
   b.box(old,o.x,g+.939,o.z,.295,.073,.267,a+t,0xb7ad8e)
  }
  medallion(patina,0,1.93,1.671,.159,.159,.053,0x31271e)
  for(const h of [.33,.755])b.item(rim,patina,v.x,g+h,v.z,1.04,1,1.04,0,0x5c4632)
  const chain=pos(0,1.614)
  for(let j=0;j<19;j++)b.item(link,patina,chain.x,g+.83+.066*j,chain.z,.79,1.72,1,a+j*1.57,0x3e3730)
  metal(0,2.195,1.69,2.94,.163,.15)
 }else if(i===5){
  box(plain,0,1.061,2.41,1.75,2.21,.09,0x161310)
  for(let n=0;n<88;n++){
   const x=rand()*2.57-1.285,z=1.435+rand()*.894,y=(z-1.39)*1.32*rand()+.074
   rockBit(x,y,z,.12+rand()*.31,.093+rand()*.342,.205+rand()*.209,rand()>.35?0xc2ad8a:0x938271)
  }
  for(const sign of [-1,1])box(old,.83*sign,1.11,1.82,.196,2.61,.26,0x604832,sign*.354)
 }else if(i===6){
  box(patina,0,1.056,2.395,1.54,2.2,.144,0x544d42)
  for(let n=-4;n<=4;n++)box(patina,n*.169,1.05,2.302,.162,2.045,.04,rand()>.6?0x915c3a:0x524538)
  for(const h of [.23,1.14,1.931]){
   metal(0,h,2.249,1.61,.126,.054)
   for(let j=-4;j<=4;j++)medallion(patina,j*.172,h,2.207,.024,.024,.023,0xb59269)
  }
  for(const s of [-1,1])box(old,s*.88,1.16,2.35,.229,2.42,.372,0xc9bca1)
  box(old,0,2.238,2.32,2.12,.22,.35,0xbdaf93)
  metal(.46,1,2.139,.21,.045,.099)
  box(plain,-.37,.042,2,.232,.009,.152,0xcaa776)
 }else if(i===7){
  for(const x of [-1.17,-.693,.91,1.253]){
   b.cyl(patina,pos(x,2.053),g+1.25,.134,3,0x453526)
   for(let j=0;j<5;j++)b.cyl(patina,pos(x,2.053),g+j*.58+.207,.169,.061,0x925c37)
  }
  for(const s of [-1,1])metal(s*.304,1.11,1.754,.044,2.84,.049)
  for(let j=0;j<10;j++)metal(0,.21+j*.276,1.749,.621,.041,.045)
  metal(0,.387,1.872,2.93,.185,.199)
 }else if(i===8){
  box(rough,0,.333,1.521,1.54,.707,.97,0x8c7c67)
  box(plain,-.117,.79,1.435,.904,.194,.55,0x67432a)
  box(plain,-.117,1.092,1.723,.904,.581,.067,0x67432a)
  box(rough,-.117,1.092,1.682,.806,.503,.046,0xb89c6e)
  for(const x of [-.422,.183])metal(x,.79,1.147,.075,.078,.026)
  box(plain,-.153,.903,1.463,.31,.042,.239,0xd6cda7,.05)
  for(const x of [.46,.62]){
   b.cyl(plain,pos(x,1.703),g+.885,.068,.37,0x39402a)
   b.cyl(plain,pos(x,1.703),g+1.12,.027,.153,0x384128)
  }
 }else{
  medallion(old,0,1.241,2.342,.977,.976,.234,0xd0b881)
  for(let n=0;n<24;n++){
   const t=n*Math.PI/12
   box(rough,.747*Math.sin(t),1.241+.747*Math.cos(t),2.209,n%2?.021:.045,n%2?.183:.303,.041,0x54422c,-t)
  }
  medallion(patina,0,1.241,2.181,.119,.119,.101,0x9c6d39)
  metal(0,1.241,1.94,.047,.056,.55)
 }
}
