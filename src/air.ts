import * as T from 'three'
import {random,painted} from './materials.ts'
export const lights=['Llanterna','Llum de mina','Torxa de foc']
// World-space motes wrap behind the eye, rather than following the screen.
export class Air{
 private time={value:0}
 private cutoff={value:.8}
 private lit={value:.7}
 private dust:T.Points
 fire=new T.Group()
 hand=new T.Group()
 private flame=new T.Group()
 private wick=new T.MeshBasicMaterial({color:0xffe6af})
 constructor(scene:T.Scene,camera:T.Camera){
  const rng=random(826),pts=new T.BufferGeometry(),a=[]
  for(let i=0;i<630;i++)a.push(rng()*7,rng()*7,rng()*7)
  pts.setAttribute('position',new T.Float32BufferAttribute(a,3))
  const dust=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{clock:this.time,cut:this.cutoff,power:this.lit},
   vertexShader:`
    uniform float clock,cut,power;
    varying float alpha;
    void main(){
     float phase=position.x*27.+position.y*11.;
     vec3 drift=vec3(.09*sin(phase+clock*.52),-.038*clock+.06*sin(clock*.81+phase),.12*cos(clock*.4+phase));
     vec3 rel=mod(position+drift-cameraPosition+3.5,7.)-3.5;
     vec3 v=mat3(viewMatrix)*rel;
     float d=length(rel);
     float beam=smoothstep(cut,cut+.075,-v.z/max(.01,d));
     alpha=power*beam*smoothstep(.22,.62,d)*(1.-smoothstep(1.3,3.43,d))*(.2+.8*pow(abs(sin(phase)),4.));
     gl_PointSize=clamp((1.7+.7*cos(phase))*projectionMatrix[1][1]/max(.1,d),1.,4.);
     gl_Position=projectionMatrix*vec4(v,1.);
    }`,
   fragmentShader:`varying float alpha; void main(){
    gl_FragColor=vec4(1.,.86,.68,alpha*(1.-smoothstep(.15,.5,length(gl_PointCoord-.5))));
   }`
  })
  this.dust=new T.Points(pts,dust);this.dust.frustumCulled=false;scene.add(this.dust)
  camera.add(this.hand,this.fire)
  const aged=painted(256,256,c=>{
   const g=c.createLinearGradient(0,0,256,0)
   for(let j=0;j<=16;j++){
    const l=41+Math.round(183*(.5+.5*Math.sin(j*.393+.41))**2)
    g.addColorStop(j/16,'rgb('+l+','+l+','+l+')')
   }
   c.fillStyle=g;c.fillRect(0,0,256,256)
   for(let j=0;j<6200;j++){
    c.fillStyle=rng()>.57?'#feead424':'#110e0c3f'
    c.fillRect(rng()*256,rng()*256,rng()*3,1+rng()**4*19)
   }
  })
  const brass=painted(256,256,c=>{
   const g=c.createLinearGradient(0,0,256,0)
   ;['#574235','#a68f78','#ffe2ad','#856346','#483425','#342820','#cca779','#fff5d5','#73523b','#35291f','#574235'].forEach((col,i)=>g.addColorStop(i/10,col))
   c.fillStyle=g;c.fillRect(0,0,256,256)
   for(let i=0;i<4200;i++){c.fillStyle=rng()<.5?'#28190d55':'#f9e3be38';c.fillRect(rng()*256,rng()*256,2,1.3)}
  })
  function cylinder(parent:T.Group,y:number,r:number,end:number,height:number,color:number|T.Material,x=0,z=0){
   const o=new T.Mesh(new T.CylinderGeometry(end,r,height,18),typeof color==='number'?new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(parent===thisHand?2.45:1.88),map:parent===thisHand?brass:aged}):color)
   o.position.set(x,y,z);parent.add(o);return o
  }
  const thisHand=this.hand
  // Old inspection lamp with an opal core and a blackened brass cage.
  cylinder(this.hand,-.177,.032,.025,.25,0x211e19)
  cylinder(this.hand,0,.029,.029,.092,this.wick)
  cylinder(this.hand,.073,.031,.023,.014,0x594f39)
  for(const z of [-.041,.041])cylinder(this.hand,0,.0016,.0016,.095,0x766046,0,z)
  for(let i=-1;i<=1;i++)cylinder(this.hand,.022*i,.036,.036,.0018,0x453924)
  for(const s of [-1,1]){
   cylinder(this.hand,s*.052,.044,.044,.014,0x4a3c2b)
   cylinder(this.hand,s*.062,.04,.031,.009,0x261e17)
  }
  for(let i=0;i<9;i++)cylinder(this.hand,0,.002,.002,.1,0x30271e,.036*Math.sin(i*.698),.036*Math.cos(i*.698))
  cylinder(this.fire,-.167,.013,.021,.34,0x473025)
  for(let j=0;j<13;j++){
   const k=cylinder(this.fire,-.045+j*.006,.023+rng()*.007,.027,.009,[0x34251a,0x65402a,0x895335,0x291e18][j%4])
   k.rotation.z=.49*rng()-.24;k.rotation.y=rng()*5.6
  }
  this.fire.add(this.flame)
  for(let i=0;i<6;i++){
   const m=new T.ShaderMaterial({
    uniforms:{clock:this.time,index:{value:i}},
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
     uniform float index,clock;
     varying float height,side;
     void main(){
      float t=clock*6.+index*2.;
      float h=uv.y; height=h; side=uv.x;
      float w=(1.-h)*(.62+sin(h*3.1)*.92);
      vec3 p=position*w;
      p.x+=.014*sin(t+h*3.)*h+.018*h*h*sin(clock*4.-h*5.);
      p.z+=.013*cos(t+h*2.)*h;
      p.y=h*(.153+.021*sin(t)+.029*cos(.57*t)-.011*index);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
    fragmentShader:`
     varying float height,side;
     void main(){
      vec3 col=mix(vec3(1.,.76,.29),vec3(.94,.13,.012),smoothstep(.04,.67,height));
      gl_FragColor=vec4(col,.245*(1.-height)*(.8+.2*sin(side*31.)));
     }`
   })
   const o=new T.Mesh(new T.CylinderGeometry(.022,.022,0.001,14,15,true),m)
   o.position.set(.007*Math.cos(i*2),.016,.009*Math.sin(i*2))
   this.flame.add(o)
  }
 }
 update(c:T.PerspectiveCamera,model:number,light:boolean,show:boolean,t:number,beam:number){
  this.time.value=t;this.dust.visible=light
  this.cutoff.value=model===0?Math.cos(beam*.79):.4
  this.lit.value=model===0?.34:.145
  this.hand.visible=show&&model===1;this.fire.visible=show&&model===2
  this.flame.visible=light
  this.wick.color.setHex(light?0xffe6af:0x433e31)
  const f=Math.tan(c.fov*Math.PI/360)
  const x=Math.min(.685,.72*c.aspect)*.43*f
  this.hand.position.set(x,-.29*f,-.43)
  this.fire.position.set(x,-.222*f,-.43)
  this.fire.rotation.z=-.09+.035*Math.sin(t*.9)
  this.hand.rotation.z=-.12
 }
}
