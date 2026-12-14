import * as T from 'three'
import {tex,random} from './materials.ts'
const rand=random(817)
const soil=tex('brown_mud_02_diff_1k.jpg',true),soilN=tex('brown_mud_02_nor_gl_1k.jpg')
// Single-channel, tiled 2K grain. Mips suppress sparkle outside the torch hotspot.
const grain=new T.DataTexture(Uint8Array.from({length:2048*2048},()=>rand()*256),2048,2048,T.RedFormat)
grain.generateMipmaps=true;grain.wrapS=grain.wrapT=T.RepeatWrapping
grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
const common=`
varying vec3 vMine;
uniform sampler2D closeGrain;
float hashP(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float stoneNoise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hashP(i),hashP(i+vec2(1,0)),u.x),mix(hashP(i+vec2(0,1)),hashP(i+vec2(1)),u.x),u.y);
}
float strata(vec2 p){return .54*stoneNoise(p)+.275*stoneNoise(2.07*p)+.125*stoneNoise(4.37*p)+.06*stoneNoise(8.7*p);}
`
export function weather(m:T.MeshStandardMaterial,ground=false){
 m.shadowSide=T.BackSide
 m.customProgramCacheKey=()=>ground?'compacted':'limestone'
 m.onBeforeCompile=shader=>{
  shader.uniforms.closeGrain={value:grain}
  shader.vertexShader='varying vec3 vMine;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vMine=position;')
  shader.fragmentShader=common+(ground?'uniform sampler2D dirt; uniform sampler2D gritN;\n':'')+shader.fragmentShader
  if(ground){
   shader.uniforms.dirt={value:soil};shader.uniforms.gritN={value:soilN}
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 st=vMine.xz;
   float mott=strata(st*.96);
   float pathWidth=smoothstep(.48,.81,vColor.r + .82*mott-.40);
   float gloss=smoothstep(.59,.733,strata(st*.82+51.)+.16*stoneNoise(st*13.)-.07);
   float clay=mix(.06,.886,pathWidth);
   vec3 gr=texture2D(dirt,st*.35).rgb*vec3(2.35,2.26,2.15);
   gr=mix(gr,vec3(.195,.145,.096),.57);
   diffuseColor.rgb*=.79+.42*texture2D(closeGrain,st*.35).r;
   diffuseColor.rgb=mix(diffuseColor.rgb,gr,clay)*(.86+.4*mott)*(1.-.29*gloss);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.92,.224,gloss);')
   .replace('#include <normal_fragment_maps>',`
   vec3 bumps=mix(texture2D(normalMap,vNormalMapUv).xyz,texture2D(gritN,st*.35).xyz,clay)*2.-1.;
   bumps.xy*=mix(.96,.075,gloss)*mix(1.,.235,clay);
   normal=normalize(tbn*bumps);
   `)
  }else{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 h=vMine.xz+vMine.y*vec2(.27,-.55);
   float depth=vMine.y-.38*sin(.072*vMine.x+.054*vMine.z)-.27*cos(.091*vMine.z-.054*vMine.x);
   if(vMine.y< -2.6)depth=vMine.y+5.4;
   float u=clamp(1.-dot((vMine.xz-vec2(27.,82.))/vec2(25.,24.),(vMine.xz-vec2(27.,82.))/vec2(25.,24.)),0.,1.);
   float v=clamp(1.-dot((vMine.xz+vec2(70.,-755.))/vec2(26.,24.),(vMine.xz+vec2(70.,-755.))/vec2(26.,24.)),0.,1.);
   depth+=1.94*u*u*(3.-2.*u)-1.65*v*v*(3.-2.*v);
   float lime=strata(h*1.72);
   float stain=strata(vMine.xz*4.48+vMine.y*.42+lime*.45);
   float damp=max(smoothstep(.52,.9,stain+.18*lime),1.-smoothstep(.0,.48,depth-.18*lime));
   float vein=strata(h*14.+lime*.8);
   float weep=smoothstep(.57,.84,stain*0.39+stoneNoise(vMine.xz*15.+depth*.14)*.66)*smoothstep(.02,.84,depth);
   float micro=texture2D(closeGrain,(vMine.xz+vMine.y*vec2(.73,.82))*.38).r;
   float beads=smoothstep(.71,.95,micro)*damp;
   diffuseColor.rgb*=.8+micro*.4;
   damp=min(1.,damp+weep*.66);
   float joint=abs(stoneNoise(h*1.1+vec2(lime*.18,vein*.22))-.49);
   float split=(1.-smoothstep(.002,.013,joint))*smoothstep(.37,.68,stain);
   diffuseColor.rgb*=1.-.78*split;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.65,.49),weep*.67);
   float salt=smoothstep(.76,.862,vein*.62+lime*.21+.21*damp);
   diffuseColor.rgb+=vec3(.093,.089,.08)*salt;
   diffuseColor.rgb*=mix(vec3(.42,.398,.341),vec3(1.46,1.48,1.44),lime);
   diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.406,.368),damp)*(.79+.37*vein);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.412,.362),smoothstep(.76,.87,vein*.69+lime*.31)*.4);
   `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.955,.367,damp*damp)*(1.-beads*.64);')
  }
 }
 return m
}
// Asymmetrical, fractured bedding stones. Each instance has its own tilt and scale.
export function fragment(seed:number){
 const r=random(seed*1749),g=new T.BoxGeometry(1,1,1,4,3,3),pos=g.attributes.position
 const col=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
  const k=.48/Math.pow(Math.pow(Math.abs(x),5)+Math.pow(Math.abs(y),5)+Math.pow(Math.abs(z),5),.2)
  const p=.041*Math.sin(y*13+z*9+seed+x*14)
  pos.setXYZ(i,x*k+p,y*k+.025*Math.cos(x*16+z*9+seed),z*k+Math.sin(y*18+x*5+seed)*.063)
  const a=.43+.53*Math.max(0,z+.46)+.085*r()
  col.push(a,a,a)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 return g
}
export function randomGeo(){return fragment(Math.floor(rand()*924))}
