// Sample only consecutive frames while playing. Use separate thresholds to
// avoid repeated reallocations on devices running near 30 frames per second.
export class Resolution {
 scale=1
 fps=0
 private time=0
 private count=0
 private fast=0
 reset(){this.fps=this.time=this.count=this.fast=0}
 sample(seconds:number){
  if(seconds<=0||seconds>1){this.reset();return false}
  this.time+=seconds;this.count++
  if(this.time<1.6||this.count<6)return false
  const fps=this.count/this.time,previous=this.scale
  this.time=this.count=0
  this.fps=Math.round(fps)
  if(this.fps<30)this.scale=Math.max(.64,this.scale-.12)
  this.fast=fps>42?this.fast+1:0
  if(this.fast>=3){this.fast=0;this.scale=Math.min(1,this.scale+.06)}
  return Math.abs(this.scale-previous)>.001
 }
}
