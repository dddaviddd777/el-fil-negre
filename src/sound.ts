import {type Bearing} from './pursuit.ts'
import {length,pcm,rate} from './footfalls.ts'
type Surface='dirt'|'water'|'stone'

export class Sound {
  footfalls:AudioBuffer[]=[]
  private previous:number[]=[]
  private foot=1
  ctx?:AudioContext
  master?:GainNode
  noise?:AudioBuffer
  private tails:GainNode[]=[]
  private ambience?:GainNode
  private hushed=false
  private drone?:GainNode
  private drive?:ReturnType<Sound['hubMotor']>
  private rolling=false
  private nextPool=0
  private nextRoom=0
  private poolPan=0
  private poolLevel=0
  nextDrop=0
  init(){
    if(!window.AudioContext)return
    if(!this.ctx){
      const ctx=this.ctx=new AudioContext(), node=this.master=ctx.createGain()
      node.gain.value=0
      const samples=atob(pcm)
      for(let offset=0;offset<samples.length;offset+=length*2){
        const buffer=ctx.createBuffer(1,length,rate),out=buffer.getChannelData(0)
        for(let i=0;i<length;i++){
          const j=offset+i*2
          const v=samples.charCodeAt(j)|(samples.charCodeAt(j+1)<<8)
          out[i]=(v<<16>>16)/32768
        }
        this.footfalls.push(buffer)
      }
      const limiter=ctx.createDynamicsCompressor()
      node.connect(limiter);limiter.connect(ctx.destination)
      this.noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      const raw=this.noise.getChannelData(0)
      for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1
      // Stereo responses: close limestone quarry, packed bone gallery and the circular chamber.
      // Keep dry footsteps quiet. Only the small reflected component changes with position.
      const room=this.ambience=ctx.createGain();room.connect(node)
      const hum=this.drone=ctx.createGain();hum.connect(room)
      for(const [duration,delay,damping] of [[.62,.014,2950],[.34,.009,1760],[1.37,.028,3950]]){
        const mix=ctx.createGain(),ir=ctx.createBuffer(2,Math.floor(ctx.sampleRate*duration),ctx.sampleRate)
        mix.gain.value=0
        for(let side=0;side<2;side++){
          const a=ir.getChannelData(side)
          // Later returns lose high frequencies first. Stone, bone and the well have different tails.
          let low=0
          for(let i=0;i<a.length;i++){
            const t=i/ctx.sampleRate
            if(t<=delay)continue
            const x=(t-delay)/duration,noise=Math.random()*2-1
            low+=(noise-low)*.13
            const diffuse=Math.min(1,x*15)
            a[i]=(noise*(1-.82*diffuse)+low*diffuse)*Math.exp(-5.4*x)*Math.sqrt(12/a.length)
          }
          for(const [i,n] of [1,1.42,2.1,2.36,3.8,5.21].entries()){
            const at=(delay*n+.0014*(side-.5)*(i%2?1:-1))*ctx.sampleRate
            a[Math.round(at)]+=(i===2?-.31:.36)/(1+.46*i)
          }
        }
        const filter=ctx.createBiquadFilter(),room=ctx.createConvolver()
        filter.type='lowpass';filter.frequency.value=damping
        room.normalize=false;room.buffer=ir
        mix.connect(filter);filter.connect(room);room.connect(this.ambience)
        this.tails.push(mix)
      }
      for(const frequency of [43,64.7,65.2,86.2]){
        const osc=ctx.createOscillator(),amp=ctx.createGain()
        osc.frequency.value=frequency;amp.gain.value=.032
        osc.connect(amp);amp.connect(hum);osc.start()
      }
      const air=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),amp=ctx.createGain()
      air.buffer=this.noise;air.loop=true;bp.type='lowpass';bp.frequency.value=340;amp.gain.value=.14
      air.connect(bp);bp.connect(amp);amp.connect(hum);air.start()
    }
    void this.ctx.resume().catch(()=>{})
  }
  place(time:number,weight:number,pool:number,stone:number,alcove:number,pan:number,amount:number){
    const c=this.ctx
    if(!c||!this.master)return
    if(this.nextPool>time+7)this.nextPool=0
    if(this.nextRoom>time+10)this.nextRoom=0
    const t=c.currentTime
    this.poolPan=pan;this.poolLevel=weight*pool
    const levels=[stone*.39,(1-stone)*(1-pool)*(.28+.14*alcove),pool*.55]
    this.tails.forEach((g,i)=>g.gain.setTargetAtTime(levels[i]*weight*amount,t,.12))
    this.drone?.gain.setTargetAtTime(1-weight*(.57+pool*.19),t,.18)
    if(weight>.15&&time>this.nextRoom){
      this.nextRoom=time+4+Math.random()*5
      const side=Math.random()*1.7-.85
      this.tone(1950,460,.48,.015*weight,side,0,true)
      this.tone(561,908,.083,.005*weight,side,.024)
    }
    if(this.poolLevel>.05&&time>=this.nextPool){
      this.nextPool=time+2.55+Math.random()*3.43
      const vol=.019*this.poolLevel
      const side=.84*this.poolPan,pitch=.82+.29*Math.random()
      this.tone(435*pitch,950*pitch,.108,.83*vol,side)
      this.tone(826*pitch,1280*pitch,.13,.31*vol,side,.022)
      this.tone(1730,663,.17,.74*vol,side,.01,true)
      if(Math.random()<.42)this.tone(723*pitch,1202*pitch,.083,.32*vol,side,.11+.14*Math.random())
    }
  }
  private emit(p:StereoPannerNode){
    p.connect(this.ambience!)
    for(const node of this.tails)p.connect(node)
  }
  exhale(fatigue:number){
   const c=this.ctx
   if(!c||!this.noise||!this.master)return
   const s=c.createBufferSource(),bp=c.createBiquadFilter(),amp=c.createGain(),t=c.currentTime
   s.buffer=this.noise;bp.type='bandpass';bp.Q.value=.74
   bp.frequency.setValueAtTime(810,t);bp.frequency.exponentialRampToValueAtTime(332,t+.5)
   amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.072*fatigue,t+.19);amp.gain.exponentialRampToValueAtTime(.0001,t+.81)
   s.connect(bp);bp.connect(amp);amp.connect(this.master)
   s.start(t,Math.random());s.stop(t+.86)
  }
  // Suppress the gallery independently. The player's breath stays on the
  // master bus, at the volume the player actually selected.
  hush(on:boolean){
    if(!this.ctx||!this.ambience||this.hushed===on)return
    this.hushed=on
    this.ambience.gain.setTargetAtTime(on?.001:1,this.ctx.currentTime,on?.065:.41)
    if(on){this.stopTrail();this.exhale(.84)}
  }
  private channel?:{out:GainNode,filter:BiquadFilterNode,pan:PannerNode,delay:DelayNode}
  stopTrail(){
    this.channel?.out.disconnect()
    this.channel=undefined
  }
  stopPresence(){this.stopTrail();this.hush(false)}
  trail(e:Bearing|undefined,angle:number){
    const c=this.ctx
    if(!e||this.hushed){this.stopTrail();return}
    if(!c||!this.ambience)return
    if(!this.channel){
      const out=c.createGain(),pan=c.createPanner(),filter=c.createBiquadFilter(),delay=c.createDelay(.2)
      pan.panningModel='HRTF';pan.rolloffFactor=0
      filter.type='lowpass';filter.Q.value=.28
      filter.connect(delay);delay.connect(pan);pan.connect(out);out.connect(this.ambience)
      for(const tail of this.tails)out.connect(tail)
      this.channel={out,pan,filter,delay}
    }
    const {out,pan,filter,delay}=this.channel,t=c.currentTime,a=e.bearing-angle
    pan.positionX.setTargetAtTime(e.range*Math.sin(a),t,.035)
    pan.positionY.setTargetAtTime(-.55,t,.035)
    pan.positionZ.setTargetAtTime(-e.range*Math.cos(a),t,.035)
    filter.frequency.setTargetAtTime(4200/(1+1.85*e.bends+.058*e.range),t,.05)
    delay.delayTime.setTargetAtTime(Math.min(.18,e.range/343),t,.05)
    out.gain.setTargetAtTime(1.38/((1+e.bends*.52)*(1+e.range*.145)),t,.048)
  }
  presence(kind:'step'|'click'|'grit'|'scrape'|'breath'|'splash',level=1){
    const c=this.ctx,noise=this.noise,ch=this.channel
    if(!c||!noise||!ch||level<=0)return
    const t=c.currentTime
    const grain=(delay:number,len:number,attack:number,hz:number,end:number,amp:number,q=.78,stone=false)=>{
      const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain(),a=t+delay
      s.buffer=stone?this.footfalls[Math.floor(Math.random()*this.footfalls.length)]:noise
      if(stone)s.playbackRate.value=.71+.13*Math.random()
      bp.type='bandpass';bp.Q.value=q
      bp.frequency.setValueAtTime(hz,a);bp.frequency.exponentialRampToValueAtTime(end,a+len)
      g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(level*amp,a+attack)
      g.gain.exponentialRampToValueAtTime(.00001,a+len)
      s.connect(bp);bp.connect(g);g.connect(ch.filter)
      s.start(a,stone?0:Math.random()*(2.95-len),len)
    }
    if(kind==='step'||kind==='splash'){
      grain(0,.44,.011,490,267,.32,.53,true)
      grain(.036,.235,.026,1170,680,.15,.78,true)
      if(kind==='splash'){
        grain(.02,.48,.05,1590,350,.16)
        grain(.23,.29,.03,680,2030,.047)
      }
    }else if(kind==='click'){
      grain(0,.054,.003,2280,710,.24)
      grain(.04,.081,.008,664,188,.17)
    }else if(kind==='grit'){
      let delay=0
      for(let i=0;i<5;i++){
        const f=1250+Math.random()*1800
        grain(delay,.126,.004,f,f*.71,.43/(1+i*.7),2.1,true)
        grain(delay,.075,.002,f*.47,613,.115/(1+i),3)
        delay+=(.146+Math.random()*.086)*(.72**i)
      }
    }else if(kind==='scrape'){
      for(let i=0;i<7;i++)grain(i*.097,.35,.049,490+i*114,420,.15*Math.sin(.28+i*.43),1.1,true)
      grain(.17,.82,.22,1320,315,.024,1.3)
    }else{
      // Stagger the dry inhale, break and longer exhale. No voiced syllables.
      const rise=.29+Math.random()*.21,pause=.71+Math.random()*.46
      grain(0,rise+.32,rise,435,1180,.069,1.34)
      grain(.14,rise,.18,930,1820,.028,1.65)
      grain(pause,1.44,.19,637,246,.123,.87)
      grain(pause+.09,1.08,.22,1320,535,.032,1.86)
    }
  }
  private hubMotor(c:AudioContext,master:GainNode,noise:AudioBuffer){
    // Three phase-locked sine partials: hub hum, commutation and a light upper harmonic.
    const tone=(partials:number[])=>{
      const osc=c.createOscillator(),gain=c.createGain()
      const imag=Float32Array.from(partials)
      osc.setPeriodicWave(c.createPeriodicWave(new Float32Array(imag.length),imag))
      gain.gain.value=0
      osc.connect(gain);gain.connect(master);osc.start()
      return {osc,gain:gain.gain}
    }
    const hub=tone([0,1,.26,0,.09,0,.56,0,.08,0,0,0,.27])
    const inverter=tone([0,1,.08])
    const tire=c.createBufferSource(),filter=c.createBiquadFilter(),grip=c.createGain()
    tire.buffer=noise;tire.loop=true
    filter.type='bandpass';filter.Q.value=1.15
    grip.gain.value=0
    tire.connect(filter);filter.connect(grip);grip.connect(master);tire.start()
    return {hub,inverter,grip:grip.gain,filter}
  }
  ride(speed:number,gas=0,depth=0){
    const c=this.ctx
    if(!c||!this.master||!this.noise||!this.rolling&&!speed)return
    const {hub,inverter,grip,filter}=this.drive??=this.hubMotor(c,this.master,this.noise)
    const t=c.currentTime,v=Math.min(1,speed*3.6/24)
    // Electrical cycles follow wheel RPM. Torque falls at cruise and vanishes on release.
    const hz=15*speed/(2*Math.PI*.124)
    const wet=Math.min(1,depth/.075)
    const load=Math.min(1,Math.max(0,gas-v*(1+wet))*2.2)
    const torque=gas<-.08?.31:gas>.06?.22+.78*load:0
    const level=Math.min(1,v*8)*torque*(1+.06*Math.sin(t*46)+.03*Math.sin(71*t))
    if(!this.rolling){
     // Start at wheel speed instead of sweeping from a stale pitch after a pause.
     hub.osc.frequency.setValueAtTime(Math.max(8,hz),t)
     inverter.osc.frequency.setValueAtTime(1020+3.3*hz,t)
    }
    this.rolling=v>0
    hub.osc.frequency.setTargetAtTime(Math.max(8,hz),t,.038)
    hub.gain.setTargetAtTime(.010*level,t,.052)
    inverter.osc.frequency.setTargetAtTime(1020+3.3*hz,t,.048)
    inverter.gain.setTargetAtTime(.0012*level*load,t,.053)
    // Keep tire contact far below the motor. Water adds small irregular splashes.
    filter.frequency.setTargetAtTime(185+105*v+wet*1270,t,.09)
    const splash=wet*(.75+.17*Math.sin(23*t)+.08*Math.sin(61*t))
    grip.setTargetAtTime((.0022+.010*splash)*v,t,.04)
  }
  volume(value:number){
    if(this.ctx)this.master?.gain.setTargetAtTime(value,this.ctx.currentTime,.045)
  }
  tone(hz:number,end:number,duration:number,vol:number,pan=0,wait=0,noise=false){
    const c=this.ctx
    if(!c||!this.master)return
    const t=c.currentTime+wait
    const amp=c.createGain(),p=c.createStereoPanner()
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.009)
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration)
    p.pan.value=Math.min(1,Math.max(-1,pan))
    amp.connect(p);this.emit(p)
    if(noise){
      const source=c.createBufferSource(),filter=c.createBiquadFilter()
      source.buffer=this.noise!;filter.type='lowpass'
      filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
      source.connect(filter);filter.connect(amp)
      source.start(t);source.stop(t+duration+.01)
    }else{
      const osc=c.createOscillator()
      osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+duration)
      osc.connect(amp);osc.start(t);osc.stop(t+duration+.01)
    }
  }

  step(surface:Surface,volume:number,speed:number){
    const c=this.ctx
    if(!c||!this.master||!this.footfalls.length||volume<=0)return
    const s=c.createBufferSource(),color=c.createBiquadFilter(),gain=c.createGain(),p=c.createStereoPanner()
    let index=Math.floor(Math.random()*this.footfalls.length)
    while(this.previous.includes(index))index=(index+1)%this.footfalls.length
    this.previous=[index,...this.previous.slice(0,3)]
    const run=Math.min(1,Math.max(0,(speed-1.72)/2))
    const water=surface==='water',stone=surface==='stone'
    const t=c.currentTime
    s.buffer=this.footfalls[index]
    s.playbackRate.value=(stone?1.09:.825)+Math.random()*.09+run*.12
    color.type='lowpass';color.frequency.value=(water?680:stone?920:1650)+Math.random()*245
    color.Q.value=-3
    gain.gain.value=volume*.067*(.88+.20*Math.random())*(.68+.32*Math.min(1,speed/1.5))*(water?.54:stone?.83:1)
    this.foot=-this.foot
    p.pan.value=this.foot*(.057+Math.random()*.041)
    s.connect(color);color.connect(gain);gain.connect(p);this.emit(p)
    s.start(t)
    // A soft, differently timed wash over the submerged ground.
    if(water&&this.noise){
      const wash=c.createBufferSource(),band=c.createBiquadFilter(),wet=c.createGain()
      wash.buffer=this.noise
      band.type='bandpass';band.Q.value=.85
      band.frequency.setValueAtTime(1150+Math.random()*380,t)
      band.frequency.exponentialRampToValueAtTime(420,t+.24)
      wet.gain.setValueAtTime(0,t);wet.gain.linearRampToValueAtTime(volume*.067,t+.042)
      wet.gain.exponentialRampToValueAtTime(.00001,t+.33)
      wash.connect(band);band.connect(wet);wet.connect(p)
      wash.start(t,Math.random()*2.5,.34)
    }
  }
  click(){ this.tone(2700,420,.078,.38,0,0,true);this.tone(241,86,.092,.14) }
  drip(t:number){
    if(this.nextDrop>t+10)this.nextDrop=0
    if(t>this.nextDrop){
      this.nextDrop=t+2.6+Math.random()*6.8
      const p=Math.random()*2-1
      this.tone(433,882,.145,.041,p); this.tone(798,627,.93,.018,p,.156)
    }

  }
}
