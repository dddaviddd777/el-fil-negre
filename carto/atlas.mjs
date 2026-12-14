import {paths,total,doors,portals,sites,places,points} from '../src/level.ts'
import surface from '../src/surface.ts'
import {writeFileSync} from 'node:fs'
const apt='#edddba',gold='#eac182',red='#be7d67',white='#e5e2d4',dim='#9faea5',dark='#101817',aqua='#8dbdc7'
const s=[]
const out=a=>s.push(a)
out('<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="1350" viewBox="0 0 1720 1350" role="img"><title>El fil negre. Atles de les galeries del joc.</title><desc>Planta interpretativa de les galeries i ampliació del recorregut del museu. Distàncies dins del joc.</desc>')
function box(x,y,w,h,c='none',edge='none'){out('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+edge+'"/>')}
function text(x,y,label,size=16,color=apt,anchor='start',face='sans',space=0,angle=0,halo=false){
 const name=face==='title'?'Georgia,serif':face==='mono'?'Consolas,monospace':'Arial,sans-serif'
 out('<text transform="translate('+x+' '+y+') rotate('+angle+')" font-size="'+size+'" fill="'+color+'" text-anchor="'+anchor+'" font-family="'+name+'" letter-spacing="'+space+'" '+(halo?'paint-order="stroke" stroke="#101817" stroke-width="4"':'')+'>'+label+'</text>')
}
function line(x1,y1,x2,y2,c,w=1){out('<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>')}
function number(x,y,n,r=12){
 out('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+dark+'" stroke="'+gold+'" stroke-width="1.7"/>')
 text(x,y+5,n,15,gold,'middle','mono')
}
function diamond(x,y,n){
 out('<path d="M'+x+' '+(y-14)+'l14 14 -14 14 -14 -14z" fill="#141e1d" stroke="'+white+'" stroke-width="1.5"/>')
 text(x,y+5,n,15,white,'middle','mono')
}
box(0,0,1720,1350,'#0e1413')
text(50,53,'PARÍS   /   XIVᵉ     •     ATLES DEL JOC     /     01',17,gold,'start','mono',2.2)
text(48,123,'El fil negre',67,white,'start','title')
text(1670,71,'Catacumbes de París',40,white,'end','title')
text(1670,116,'18,26 km de galeries     /     8 accessos     /     11 fites',19,dim,'end','mono')
line(50,152,1670,152,'#59615a')
function panel(id,x,y,w,h,sf,cx,cz,detail){
 const X=u=>+(x+w/2+(u-cx)*sf).toFixed(1),Z=v=>+(y+h/2+(v-cz)*sf).toFixed(1)
 function shape(ps){return 'M'+ps.map(([u,v])=>X(u)+' '+Z(v)).join('L')}
 out('<defs><clipPath id="'+id+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><g clip-path="url(#'+id+')">')
 box(x,y,w,h,dark)
 for(let i=-1000;i<=1000;i+=detail?50:100){line(X(i),y,X(i),y+h,'#202b29');line(x,Z(i),x+w,Z(i),'#202b29')}
 out('<path d="'+surface.streets.map(shape).join('')+'" fill="none" stroke="#2b3733" stroke-width="'+sf*6+'"/>')
 for(const mode of [2,3,4,5,0,1]){
  const d=paths.filter(([k])=>k===mode).map(r=>shape(r[2])).join('')
  const c=[gold,'#f3ac64',white,aqua,'#969b91',red][mode]
  out('<path d="'+d+'" stroke="'+c+'" fill="none" stroke-width="'+(mode<2?3.7:detail?2:1.75)+'" opacity="'+(mode<2||!detail?1:.46)+'" stroke-linecap="round" stroke-linejoin="round"/>')
 }
 for(const [i,[name,u,v,ang]] of surface.labels.entries()){
  if(detail&&![0,7,8,2,3,5].includes(i))continue
  if(!detail&&![12,13,14,16,7,9].includes(i))continue
  let tx=X(u),ty=Z(v)
  if(detail&&i===0)tx+=10
  if(detail&&i===2)continue
  if(detail&&i===7)tx-=86
  if(detail&&i===8)continue
  if(detail&&i===5){tx=x+91;ty-=19}
  if(detail&&i===3){tx=x+88;ty-=14}
  if(!detail&&i===12){ty-=16;tx-=9}
  if(!detail&&i===9){ty+=16;tx-=14}
  text(tx,ty,name,detail?14:13,dim,'middle','sans',.4,detail?ang:0,true)
 }
 doors.forEach(({x:a,z:b},i)=>{
  if(detail&&i>1)return
  diamond(X(a),Z(b),String.fromCharCode(i+65))
 })
 if(detail){
  const offsets=[[-63,15],[38,-14],[-44,-19],[-70,-32],[66,-46],[57,-12],[80,2],[71,24],[-18,-57],[-52,27],[39,-51]]
  sites.forEach(({x:a,z:b},i)=>{
   const [dx,dz]=offsets[i],u=X(a),v=Z(b)
   line(u,v,u+dx,v+dz,gold,1.3)
   out('<circle cx="'+u+'" cy="'+v+'" r="4" fill="'+gold+'" stroke="'+dark+'"/>')
   number(u+dx,v+dz,i+1)
  })
 }else{
  out('<rect x="'+X(-121)+'" y="'+Z(-374)+'" width="'+sf*273+'" height="'+sf*762+'" fill="none" stroke="'+gold+'" stroke-dasharray="6 6" opacity=".8"/>')
 }
 const k=detail?50:200
 box(x+10,y+h-64,detail?110:151,54,dark)
 text(x+24,y+h-37,k+' m',14,dim,'start','mono')
 line(x+24,y+h-23,x+24+sf*k,y+h-23,white,2)
 text(x+w-30,y+39,'N',15,white,'middle','mono')
 out('<path d="M'+(x+w-30)+' '+(y+48)+'l-6 28 6 -4 6 4z" fill="'+gold+'"/>')
 out('</g>');box(x,y,w,h,'none','#4e5e57')
}
text(50,199,'01   /   Xarxa jugable',26,white,'start','title')
text(702,199,'02   /   De Denfert a René-Coty',26,white,'start','title')
panel('overview',50,223,623,1003,.55,-89,105,false)
panel('visit',702,223,436,1003,1.29,11,7,true)
text(1183,199,'Quadern de visita',26,white,'start','title')
text(1183,249,'FITES',15,gold,'start','mono',1.8)
text(1669,249,'METRES DE JOC',15,gold,'end','mono',1.8)
places.forEach((v,i)=>{
 const y=288+i*40
 number(1196,y-5,i+1)
 text(1224,y,v,18,white);text(1669,y,Math.round(points[i])+' m',17,dim,'end','mono')
})
line(1183,721,1670,721,'#41514b')
text(1183,764,'ACCESSOS',15,gold,'start','mono',1.8)
portals.forEach((v,i)=>{
 const y=807+Math.floor(i/2)*45,x=1197+(i%2)*253
 diamond(x,y-6,String.fromCharCode(65+i));text(x+26,y,v,16,white)
})
text(1183,985,'A i B corresponen als extrems de la visita pública.',16,dim)
text(1183,1010,'Els sis accessos restants són ficticis.',16,dim)
line(1183,1044,1670,1044,'#41514b')
text(1183,1085,'LLEGENDA',15,gold,'start','mono',1.8)
;[['Visita del museu',gold],['Galeries',white],['Tram humit',aqua],['Pas estret','#969b91'],['Enllaç de joc',red],['Carrer de superfície','#475852']].forEach(([v,c],i)=>{
 const y=1128+Math.floor(i/2)*42,x=1183+(i%2)*254
 line(x,y-6,x+33,y-6,c,4);text(x+47,y,v,16,white)
})
line(50,1260,1670,1260,'#59615a')
text(50,1295,'Planta interpretativa a escala de joc. Les cruïlles, les alçades i els accessos s’han adaptat a la partida.',17,white)
text(50,1323,'Referències de traçat i visita de la Ville de Paris i Paris Musées. Carrers de Paris Data sota ODbL 1.0.',15,dim)
text(1670,1304,'EL FIL NEGRE    /    2026',17,gold,'end','mono',1.8)
out('</svg>')
writeFileSync(new URL('./El-fil-negre-atles.svg',import.meta.url),s.join('\n'))
