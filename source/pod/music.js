// WHALESONG · THE POD    Per-world tempos & swung clocks
// Both the stage and the PCM bounce use the same world-driven clock.
const hz=m=>440*2**((m-69)/12)
let customBpm=null,customSwing=null
const defaultBpm=(i=wanted)=>(places[i]??places[0]).bpm
const activeBpm=(i=wanted)=>customBpm??defaultBpm(i)
const defaultSwingPct=(i=wanted)=>{const p=places[i]??places[0],st=60/p.bpm/4;return clamp(p.swing/(st*.36))}
const activeSwing=(i=wanted)=>customSwing!=null?customSwing*step*.36:min((places[i]??places[0]).swing,step*.36)
let beat=60/places[0].bpm,bar=beat*4,step=beat/4,swing=places[0].swing
function stepTime(j){
 const f=floor(j),r=j-f,t0=f*step+(f%2?swing:0)
 if(!r)return t0
 return mix(t0,(f+1)*step+((f+1)%2?swing:0),r)
}
function timeToStep(t){
 const local=downbeat!==null?t-downbeat:t
 const n=floor(local/bar),withinBar=local-n*bar
 const pair=floor(withinBar/(2*step)),within=withinBar-pair*2*step
 const j=within<step+swing?within/(step+swing):1+(within-step-swing)/(step-swing)
 return n*16+pair*2+j
}
const changes='DABGDABGFAEGBAGFECDR'
const pulse=[.75,.84,.93,1,.94,1,1,1,1,1,.75,.89,1.07,1.11,1.11,1.12,1.03,1.03,.76,.48]
const worldKicks={
 lake:[[0,6,10],[0,7,10,14],[0,3,7,10],[0,6,8,11,14]],
 polar:[[0,10],[0,7,10],[0,10,14],[0,6,10]],
 lagoon:[[0,6,10],[0,4,10,14],[0,6,8,14],[0,4,10,12]],
 harbor:[[0,7,10],[0,3,10,14],[0,7,9,10],[0,6,10,15]],
 deep:[[0,11],[0,8,11],[0,6,11],[0,10]],
 ringed:[[0,4,8,12],[0,4,8,12,14],[0,4,8,10,12],[0,4,8,12,15]],
 fault:[[0,3,6,10,14],[0,7,11],[0,6,11],[0,3,6,10,14]],
 kyoto:[[0,7,10],[0,6,10],[0,3,10],[0,7,11]],
 coast:[[0,4,8,12],[0,4,8,12,14],[0,4,8,10,12],[0,4,8,12]],
 oasis:[[0,3,6,10,14],[0,7,10],[0,6,10,14],[0,4,10,12]],
 nebula:[[0,10],[0,6,10],[0,10,14],[0,6,11]],
 firefly:[[0,6,10],[0,8,12],[0,4,10],[0,6,11]]
}
function groove(n,show){
 const b=show?n:2+n%8,light=show&&(n===0||n===10||n>17)
 const style=places[wanted]?.style??'lake',variant=variation(style)
 const patterns=worldKicks[style]??worldKicks.lake
 let kicks=light?(n===0?[0,10]:[0]):patterns[(b+floor(b/4))%patterns.length]
 if(variant)kicks=variant.kick
 if(grooveChoice>=6)kicks=[0,4,8,12]
 if(!backingOn||grooveChoice===ownMix)kicks=[]
 return {b,light,kicks,force:show?pulse[n]:1,style,variant}
}
function reclockAudio(){
 if(music?.part&&downbeat!==null){
  if(demoBar!==null)silenceShow()
  orbitComet=null
  const t=now()
  downbeat=t
  for(const c of [...pod,...tracks]){c.cursor=0;c.busy=0;c.debut=-1;c.heard=[]}
  if(song){song.from=0;song.heard=[]}
  music.launch(t,false);songLevel=null
  if(!paused)music.part?.pump()
 }
}
function applyWorldGroove(placeIdx,liveSwitch=false,opts={}){
 const p=places[placeIdx]??places[0],bpm=activeBpm(placeIdx)
 beat=60/bpm;bar=beat*4;step=beat/4;swing=activeSwing(placeIdx)
 music?.syncTempo?.()
 if(liveSwitch)reclockAudio()
 if(liveSwitch&&!opts.silent)announce(p.name+' · '+bpm+' BPM '+p.grooveName,4)
}
function setTempo(bpm,opts={}){
 const raw=bpm==null?null:clamp(Math.round(bpm*2)/2,60,180)
 const next=raw===defaultBpm()?null:raw
 if(next===customBpm&&!opts.restart)return
 customBpm=next
 applyWorldGroove(wanted,false,opts)
 reclockAudio()
 music?.part?.refitAll?.()
 if(!opts.silent)change()
}
function setSwing(pct,opts={}){
 const next=pct==null?null:clamp(pct,0,1)
 if(next===customSwing)return
 customSwing=next
 applyWorldGroove(wanted,false,opts)
 reclockAudio()
 if(!opts.silent)change()
}
function studio(ac,bounce=false){
 const prepareLoop=loopPlayer(ac)
 const rand=seed(3918),sr=ac.sampleRate
 const acoustic=instruments(ac),bank={},master=ac.createGain(),dcCut=ac.createBiquadFilter(),lim=ac.createDynamicsCompressor()
 const output=ac.createGain(),verb=ac.createConvolver(),verbIn=ac.createBiquadFilter(),verbDamp=ac.createBiquadFilter(),wet=ac.createGain()
 if(!bounce&&silent)output.gain.value=0
 const delay=ac.createDelay(1),tone=ac.createBiquadFilter(),fb=ac.createGain(),echo=ac.createStereoPanner()
 const air=ac.createBuffer(2,floor(sr*2.94),sr)
 for(let j=0;j<2;j++){
  let a=air.getChannelData(j),x=0
  for(let i=0;i<a.length;i++){
   let t=i/sr
   x=.56*x+.44*(2*rand()-1)
   a[i]=x*exp(-2.12*t)*smooth(.012,.048,t)
  }
 }
 verb.buffer=air;verbIn.type='highpass';verbIn.frequency.value=165;verbIn.Q.value=.6
 verbDamp.type='lowpass';verbDamp.frequency.value=6400;verbDamp.Q.value=.5
 wet.gain.value=.82;verbIn.connect(verbDamp);verbDamp.connect(verb);verb.connect(wet);wet.connect(master)
 delay.delayTime.value=beat*.75;tone.frequency.value=3200;fb.gain.value=.31;echo.pan.value=.46
 delay.connect(tone);tone.connect(fb);fb.connect(delay);tone.connect(echo);echo.connect(master);fb.connect(verbIn)
 dcCut.type='highpass';dcCut.frequency.value=32;dcCut.Q.value=.5
 // Stacked downbeats can outrun the compressor attack. Leave small signals
 // linear and round just the peaks before playback, streaming or WAV export.
 const headroom=ac.createGain(),ceiling=ac.createWaveShaper()
 headroom.gain.value=.5
 ceiling.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=(i/1024-2)*.94
  return abs(x)<=.73?x:Math.sign(x)*(.73+.22*Math.tanh((abs(x)-.73)/.22))
 })
 master.gain.value=1.06;master.connect(dcCut);dcCut.connect(lim);lim.connect(headroom)
 headroom.connect(ceiling);ceiling.connect(output);output.connect(ac.destination)
 lim.threshold.value=-7.0;lim.knee.value=10;lim.ratio.value=3.8;lim.attack.value=.004;lim.release.value=.16
 let pass=null,timer=null,accompanying=false,suspendTimer=0
 const sampleSpec={
  kick:{dur:.55,norm:.94},snare:{dur:.34,stereo:1,norm:.94},rim:{dur:.26,norm:.94},clap:{dur:.39,stereo:1,norm:.94},hat:{dur:.16,norm:.94},
  shell:{dur:.44,norm:.94},click:{dur:.15,norm:.94},wash:{dur:1.82,norm:0},lift:{dur:1.2,norm:0},
  bass:{dur:1.96,base:35,norm:.94},key:{dur:1.84,base:64,stereo:1,norm:.9},
  glass:{dur:1.5,base:76,norm:.9},silk:{dur:6.3,base:59,stereo:1,norm:.9},
  guitar:{dur:2.8,base:57,norm:.9},kalimba:{dur:1.9,base:69,norm:.9},synth:{dur:2.8,base:69,stereo:1,norm:.9},
  horn:{dur:3.4,base:57,norm:.9},organ:{dur:3.4,base:60,stereo:1,norm:.9},flute:{dur:3.4,base:76,norm:.9},
  choir:{dur:3.6,base:64,stereo:1,norm:.9},tom:{dur:.52,norm:.94},conga:{dur:.38,norm:.94},shaker:{dur:.19,norm:.94},
  rhodes:{dur:2.4,base:60,stereo:1,norm:.9},celesta:{dur:1.9,base:76,norm:.9},steelpan:{dur:1.8,base:69,norm:.9},clav:{dur:1.4,base:60,norm:.9},
  cello:{dur:3.4,base:48,norm:.9},pizz:{dur:1.3,base:60,norm:.9},koto:{dur:2.1,base:64,norm:.9},sitar:{dur:2.6,base:62,norm:.9},
  trumpet:{dur:2.8,base:65,norm:.9},sax:{dur:3.1,base:58,norm:.9},panflute:{dur:3.0,base:72,norm:.9},dreampad:{dur:4.4,base:60,stereo:1,norm:.9},
  kick808:{dur:.78,norm:.94},snare808:{dur:.32,stereo:1,norm:.94},tom808:{dur:.5,norm:.94},cowbell808:{dur:.36,norm:.94},
  rim808:{dur:.16,norm:.94},clap808:{dur:.38,stereo:1,norm:.94},hat808:{dur:.14,norm:.94},open808:{dur:.62,norm:.94},maraca808:{dur:.16,norm:.94},
  kickLofi:{dur:.46,norm:.94},snareLofi:{dur:.34,stereo:1,norm:.94},rimLofi:{dur:.2,norm:.94},foleyLofi:{dur:.24,norm:.94},
  snapLofi:{dur:.19,norm:.94},clapLofi:{dur:.32,stereo:1,norm:.94},hatLofi:{dur:.18,norm:.94},openLofi:{dur:.54,norm:.94},crackleLofi:{dur:.26,norm:.94},
  odaiko:{dur:.92,norm:.94},shime:{dur:.36,norm:.94},ka:{dur:.2,norm:.94},tsuzumi:{dur:.44,norm:.94},
  hyoshigi:{dur:.22,norm:.94},rin:{dur:1.15,norm:.94},chappa:{dur:.46,norm:.94},windPerc:{dur:.34,norm:.94}
 }
 const hashName=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h}
 const airNoise=(()=>{
  const r=seed(9182),rate=min(44100,sr),len=Math.ceil(rate*.35),b=ac.createBuffer(1,len,rate),d=b.getChannelData(0)
  let z=0
  for(let i=0;i<len;i++){const n=r()*2-1;z=.45*z+.55*n;d[i]=z*exp(-14*i/rate)*min(1,i/40)}
  return b
 })()
 // The electronic kit and synthesized voices each keep their own buffer cache.
 function sample(name,seconds,midi){
  const spec=sampleSpec[name]??{dur:seconds??1.5,norm:.9}
  const dur=seconds??spec.dur,f=hz(midi??spec.base??69),rate=min(44100,sr),len=Math.ceil(rate*dur)
  const ch=spec.stereo?2:1,buf=ac.createBuffer(ch,len,rate)
  const L=buf.getChannelData(0),R=ch>1?buf.getChannelData(1):null
  const r=seed((3918+hashName(name)+(midi??0)*31)>>>0)
  const key=midi!=null&&midi!==spec.base?name+'@'+midi:name
  let z=0,y=0,l=0,string=null,pluck=0,bodyS=0,bodyV=0
  const maxH=h=>h*f<rate*.42
  for(let i=0;i<len;i++){
   let t=i/rate,n=r()*2-1,x=n-z;z=n
   y+=.33*(n-y);l+=.081*(n-l)
   let a=0,b=0,p
   switch(name){
    case 'kick':
     p=TAU*(48*t+1.85*(1-exp(-45*t))+.68*(1-exp(-360*t)))
     a=Math.tanh(1.65*(sin(p)+.22*sin(2*p+.35)*exp(-16*t)))*exp(-8.6*t)+.26*y*exp(-210*t)
     break
    case 'snare':{
     p=TAU*(188*t+.55*(1-exp(-160*t)))
     const body=(sin(p)+.35*sin(1.72*p+.2)*exp(-18*t))*exp(-19*t)
     const wireL=(x*.62+(n-y)*.38)*exp(-13.5*t),wireR=(x*.58+(n-l)*.42)*exp(-14.2*t),crack=.45*x*exp(-220*t)
     a=body+wireL*.78+crack;b=body+wireR*.78+crack
     break
    }
    case 'tom':
     p=TAU*(118*t+.72*(1-exp(-54*t)))
     a=(sin(p)+.32*sin(1.59*p+.2)*exp(-12*t)+.18*sin(2.14*p)*exp(-22*t))*exp(-7.8*t)+.28*y*exp(-140*t)
     break
    case 'conga':
     p=TAU*(218*t+.48*(1-exp(-85*t)))
     a=(sin(p)+.34*sin(1.52*p+.18)*exp(-16*t)+.2*sin(2.26*p)*exp(-28*t))*exp(-11.5*t)+.35*(y-l)*exp(-190*t)
     break
    case 'rim':
     p=TAU*(192*t+.42*(1-exp(-170*t)))
     a=(.83*sin(p)+.37*sin(1.74*p+.3)+.23*sin(2.58*p))*exp(-32*t)
     a+=.25*(n-y)*exp(-28*t)+.65*(y-l)*exp(-19*t)
     break
    case 'clap':{
     const tapL=(exp(-220*(t%.011))*(t<.036?1:0)+exp(-220*((t+.004)%.013))*(t<.034?1:0))
     const tapR=(exp(-220*((t+.003)%.011))*(t<.039?1:0)+exp(-220*((t+.007)%.013))*(t<.037?1:0))
     const body=(n*.22+y-l)
     a=body*(.74*exp(-14*t)+.62*tapL);b=body*(.74*exp(-14*t)+.62*tapR)
     break
    }
    case 'hat':{
     let m=0;for(const k of [1,1.342,1.618,2.094,2.548,3.112])m+=sin(TAU*3100*k*t+k)
     a=(m*.11+x*.58+.3*(n-y))*exp(-52*t)*min(1,t*1600)
     break
    }
    case 'shaker':{
     const grain=.35+.65*sin(PI*clamp((t%.045)/.045))**2
     a=(x*.48+.42*(n-y))*grain*exp(-18*t)*min(1,t*220)
     break
    }
    case 'shell':
     p=TAU*(148*t+.67*(1-exp(-65*t)))
     a=(sin(p)+.38*sin(1.524*p+.2)+.24*sin(2.03*p)+.25*sin(2.62*p)*exp(-20*t))*exp(-14*t)+.4*n*exp(-225*t)
     break
    case 'click':
     p=TAU*698*t
     a=(.72*sin(p)+.32*sin(1.44*p)+.2*sin(2.69*p)+.22*n)*exp(-62*t)
     break
    case 'wash':
     a=(.28*x+.55*(n-l)+.54*y)*exp(-2.24*t)*min(1,t*270)
     break
    case 'lift':
     a=(y-l+.16*x)*t*t*min(1,(dur-t)*9)
     break
    case 'bass':
     p=TAU*(f*t+.14*(1-exp(-130*t)))
     a=Math.tanh(1.85*(sin(p)+.58*sin(2*p+.15)+.38*sin(3*p+.3)*exp(-1.8*t)+.3*sin(4*p)*exp(-6*t)+.22*sin(5*p)*exp(-12*t)+.14*sin(6*p)*exp(-18*t)+.18*(y-l)*exp(-85*t)))*exp(-1.05*t)
     break
    case 'key':{
     p=TAU*f*t
     const tine=(maxH(2)?.16*sin(2.002*p+.2)*exp(-5.5*t):0)+(maxH(3)?.15*sin(3.005*p)*exp(-14*t):0)+(maxH(4)?.09*sin(4.01*p+.4)*exp(-28*t):0)
     const fm=.62*exp(-18*t)*sin(2.001*p)
     const body=.68*sin(p+fm)+tine+.06*y*exp(-120*t)
     a=(body+.32*sin(p*1.0018+.08))*exp(-2.65*t)
     b=(body+.32*sin(p*.9982+.18))*exp(-2.65*t)
     break
    }
    case 'guitar':{
     const N=max(16,Math.round(rate/f)),k=i%N,damp=clamp(.4993-.000006*max(0,f-110),.496,.4993)
     if(!i)string=Float32Array.from({length:N},()=>{const v=r()*2-1;return pluck=mix(pluck,v,.52)})
     const cur=string[k];string[k]=damp*(cur+string[(k+1)%N])
     const raw=1.5*(cur-.55*string[(k+floor(N*.21))%N])
     bodyS+=.14*(raw-bodyS);bodyV+=.03*(raw-bodyV)
     a=.82*raw+.28*(bodyS-bodyV)+.08*(y-l)*exp(-150*t)
     break
    }
    case 'kalimba':
     p=TAU*f*t
     a=sin(p)*exp(-3.4*t)+(maxH(2)?.22*sin(2.01*p)*exp(-8.5*t):0)+(maxH(5.5)?.28*sin(5.42*p+.4)*exp(-26*t):0)+(maxH(9)?.1*sin(8.85*p)*exp(-58*t):0)+.14*(y-l)*exp(-125*t)
     break
    case 'synth':{
     p=TAU*f*t;let sL=0,sR=0
     for(let h=1;h<=16&&maxH(h);h++){
      const w=exp(-t*(.38+h*.42))/h
      sL+=w*(sin(h*p*.9957)+.8*sin(h*p*1.0014+h*.5))
      sR+=w*(sin(h*p*1.0043+.3)+.8*sin(h*p*.9986+h*.9))
     }
     a=.48*sL+.12*sR;b=.48*sR+.12*sL
     break
    }
    case 'horn':{
     p=TAU*f*t+.09*sin(TAU*5.0*t)*smooth(.12,.45,t)
     for(let h=1;h<=10&&maxH(h);h++){
      const hf=h*f,w=1/(pow(h,1.15)*(1+(hf/1900)**2))
      a+=sin(h*p+h*.3)*w*(1-exp(-t*42/h))*(.58+.42*exp(-t*h*.3))
     }
     a=a*.52+.04*(y-l)*exp(-70*t)
     break
    }
    case 'organ':{
     p=TAU*f*t+.04*sin(TAU*6.1*t)
     let o=0;for(const [ratio,w] of [[.5,.3],[1,.4],[1.5,.23],[2,.27],[3,.14],[4,.13],[6,.06],[8,.05]])if(maxH(ratio))o+=w*sin(p*ratio)
     const click=.14*sin(3*p)*exp(-120*t)+.1*(y-l)*exp(-190*t)
     a=(o*(1+.14*sin(TAU*6.1*t+1))+click)
     b=(o*(1+.14*cos(TAU*6.1*t+1))+click)
     break
    }
    case 'flute':{
     p=TAU*f*t+.13*sin(TAU*4.9*t)*smooth(.12,.45,t)
     let s=.8*sin(p)+(maxH(2)?.2*sin(2*p+.4):0)+(maxH(3)?.07*sin(3*p):0)
     a=s*(1+.07*sin(TAU*4.9*t+.9))+(.14+.45*exp(-24*t))*(y-l)
     break
    }
    case 'glass':
     p=TAU*f*t
     a=(.75*sin(p)+.3*sin(p*1.0014+.2)+(maxH(2)?.25*sin(p*2.002)*exp(-6.5*t):0)+(maxH(4)?.36*sin(p*3.978)*exp(-26*t):0)+(maxH(6)?.1*sin(p*6.03)*exp(-35*t):0))*exp(-4.4*t)+.06*(y-l)*exp(-140*t)
     break
    case 'silk':{
     p=TAU*f*t+.11*sin(TAU*4.7*t)*smooth(.15,.55,t)
     let sL=0,sR=0
     for(let h=1;h<=10&&maxH(h);h++){
      const w=1/pow(h,1.25)*(.65+.35*exp(-t*h*.35))
      sL+=w*(sin(h*p*.993+.1*h)+sin(h*p*.9988+.7)+sin(h*p*1.0038+1.2))
      sR+=w*(sin(h*p*1.007+.2*h)+sin(h*p*1.0012+.9)+sin(h*p*.9962+1.5))
     }
     const bow=.08*(y-l)*exp(-18*t)
     a=.36*sL+.12*sR+bow;b=.36*sR+.12*sL+bow
     break
    }
    case 'choir':{
     p=TAU*f*t+.085*sin(TAU*4.5*t)*smooth(.18,.65,t)
     let cL=0,cR=0
     for(let h=1;h<=16&&maxH(h);h++){
      const hf=h*f,a1=(hf-440)/260,a2=(hf-1080)/380,w=exp(-a1*a1)+.55*exp(-a2*a2)+.18/h
      cL+=w*(sin(h*p*.9936+.2*h)+sin(h*p*1.002+.9))
      cR+=w*(sin(h*p*1.0064+.5*h)+sin(h*p*.998+1.3))
     }
     const breath=(.035+.07*exp(-14*t))*(y-l)
     a=.32*cL+.11*cR+breath;b=.32*cR+.11*cL+breath
     break
    }
    case 'rhodes':{
     p=TAU*f*t
     const bark=maxH(2)?.24*sin(2*p+.15)*exp(-13*t):0,tine=maxH(7)?.09*sin(7*p+.4)*exp(-24*t):0
     const body=(sin(p+.38*exp(-16*t)*sin(p))+bark+tine)*exp(-1.55*t)
     const tremL=1+.18*sin(TAU*4.2*t),tremR=1+.18*cos(TAU*4.2*t)
     a=body*tremL;b=body*tremR
     break
    }
    case 'celesta':{
     p=TAU*f*t
     a=(.78*sin(p)+(maxH(2)?.28*sin(2.002*p)*exp(-3.2*t):0)+(maxH(4)?.16*sin(3.99*p)*exp(-9.5*t):0)+(maxH(7)?.08*sin(6.92*p)*exp(-22*t):0))*exp(-2.8*t)+.04*(y-l)*exp(-150*t)
     break
    }
    case 'steelpan':{
     p=TAU*f*t
     a=(.76*sin(p)+(maxH(2)?.42*sin(2*p+.2)*exp(-3.8*t):0)+(maxH(3)?.24*sin(2.99*p)*exp(-7*t):0)+(maxH(4.1)?.12*sin(4.06*p)*exp(-14*t):0))*exp(-3.1*t)+.12*(y-l)*exp(-130*t)
     break
    }
    case 'clav':{
     p=TAU*f*t
     for(let h=1;h<=10&&maxH(h);h++)a+=sin(h*p)*(1/pow(h,.85))*exp(-t*(3.4+h*1.15))
     a=Math.tanh(1.6*a)+.16*(n-y)*exp(-190*t)
     break
    }
    case 'cello':{
     p=TAU*f*t+.1*sin(TAU*4.8*t)*smooth(.14,.5,t)
     for(let h=1;h<=12&&maxH(h);h++){
      const hf=h*f,w=1/(pow(h,.95)*(1+(hf/1600)**2))
      a+=sin(h*p+.15*h)*w*(1-exp(-t*28/h))*(.68+.32*exp(-t*h*.28))
     }
     a=a*.52+.06*(y-l)*exp(-18*t)
     break
    }
    case 'pizz':{
     p=TAU*f*t
     a=(.72*sin(p)+(maxH(2)?.34*sin(2*p+.2)*exp(-10*t):0)+(maxH(3)?.18*sin(3*p)*exp(-18*t):0)+(maxH(5)?.09*sin(5*p)*exp(-28*t):0))*exp(-5.4*t)+.16*(y-l)*exp(-140*t)
     break
    }
    case 'koto':{
     const N=max(16,Math.round(rate/f)),k=i%N,damp=clamp(.4988-.000005*max(0,f-110),.495,.4988)
     if(!i)string=Float32Array.from({length:N},()=>{const v=r()*2-1;return pluck=mix(pluck,v,.68)})
     const cur=string[k];string[k]=damp*(cur+string[(k+1)%N])
     const raw=1.6*(cur-.72*string[(k+floor(N*.13))%N])
     bodyS+=.2*(raw-bodyS);bodyV+=.05*(raw-bodyV)
     a=.85*raw+.3*(bodyS-bodyV)+.15*x*exp(-170*t)
     break
    }
    case 'sitar':{
     const N=max(16,Math.round(rate/f)),k=i%N,damp=clamp(.4991-.000004*max(0,f-110),.496,.4991)
     if(!i)string=Float32Array.from({length:N},()=>{const v=r()*2-1;return pluck=mix(pluck,v,.75)})
     const cur=string[k];string[k]=damp*(cur+string[(k+1)%N])
     const jawari=Math.tanh(2.4*(cur-.35*string[(k+floor(N*.18))%N]))
     const drone=(maxH(2)?.16*sin(TAU*f*1.5*t)*exp(-1.1*t):0)+(maxH(3)?.1*sin(TAU*f*2*t)*exp(-1.6*t):0)
     a=.72*jawari+drone+.08*(n-y)*exp(-120*t)
     break
    }
    case 'trumpet':{
     p=TAU*f*t+.08*sin(TAU*5.2*t)*smooth(.14,.42,t)
     for(let h=1;h<=11&&maxH(h);h++){
      const hf=h*f,w=1/(pow(h,.92)*(1+(hf/2600)**2))
      a+=sin(h*p+h*.25)*w*(1-exp(-t*48/h))*(.6+.4*exp(-t*h*.35))
     }
     a=a*.5+.05*(n-y)*exp(-95*t)
     break
    }
    case 'sax':{
     p=TAU*f*t+.11*sin(TAU*4.6*t)*smooth(.1,.44,t)
     for(let h=1;h<=10&&maxH(h);h++){
      const odd=h%2?1:.62,hf=h*f,w=odd/(pow(h,1.08)*(1+(hf/2100)**2))
      a+=sin(h*p+h*.2)*w*(1-exp(-t*34/h))
     }
     a=a*.52+.07*(y-l)*exp(-24*t)
     break
    }
    case 'panflute':{
     p=TAU*f*t+.14*sin(TAU*4.7*t)*smooth(.12,.45,t)
     const body=.78*sin(p)+(maxH(2)?.18*sin(2*p+.2):0)+(maxH(3)?.09*sin(3*p):0)
     a=body*(1+.06*sin(TAU*4.7*t))+(.2+.5*exp(-22*t))*(y-l)
     break
    }
    case 'dreampad':{
     p=TAU*f*t+.1*sin(TAU*3.8*t)*smooth(.2,.7,t)
     let dL=0,dR=0
     for(let h=1;h<=8&&maxH(h);h++){
      const w=1/pow(h,1.35)
      dL+=w*(sin(h*p*.992+.2*h)+sin(h*p*1.004+.8)+.7*sin(h*p*.5))
      dR+=w*(sin(h*p*1.008+.4*h)+sin(h*p*.996+1.1)+.7*sin(h*p*.5+.4))
     }
     a=.36*dL+.12*dR;b=.36*dR+.12*dL
     break
    }
    case 'kick808':
     p=TAU*(45*t+2.4*(1-exp(-36*t))+.7*(1-exp(-260*t)))
     a=Math.tanh(1.5*(sin(p)+.14*sin(2*p)*exp(-14*t)))*exp(-3.4*t)+.22*x*exp(-240*t)
     break
    case 'snare808':{
     p=TAU*(176*t+.42*(1-exp(-140*t)))
     const tone=(sin(p)+.42*sin(1.86*p)*exp(-16*t))*exp(-18*t),snap=(x*.68+(n-y)*.32)*exp(-15*t)
     a=tone*.7+snap*.68;b=tone*.7+(x*.62+(n-l)*.38)*exp(-15.5*t)*.68
     break
    }
    case 'tom808':
     p=TAU*(96*t+1.1*(1-exp(-40*t)))
     a=Math.tanh(1.3*sin(p))*exp(-5.4*t)+.15*y*exp(-160*t)
     break
    case 'cowbell808':
     a=(sin(TAU*540*t)+.85*sin(TAU*800*t))*exp(-11*t)*(.55+.45*exp(-36*t))
     break
    case 'rim808':
     a=(.78*sin(TAU*470*t)+.65*sin(TAU*1680*t)+.25*x)*exp(-38*t)
     break
    case 'clap808':{
     const tapA=exp(-240*(t%.012))*(t<.036?1:0),tapB=exp(-240*((t+.005)%.013))*(t<.035?1:0)
     const body=(x*.5+(n-y)*.5)
     a=body*(.62*exp(-12*t)+.7*tapA);b=body*(.62*exp(-12*t)+.7*tapB)
     break
    }
    case 'hat808':
     for(const ratio of [1,1.34,1.62,2.08,2.54,3.11])a+=sin(TAU*3300*ratio*t+ratio)
     a=(a*.12+x*.52)*exp(-46*t)*min(1,t*1800)
     break
    case 'open808':
     for(const ratio of [1,1.34,1.62,2.08,2.54,3.11])a+=sin(TAU*3300*ratio*t+ratio)
     a=(a*.12+x*.52)*exp(-5.2*t)*min(1,t*1600)
     break
    case 'maraca808':
     a=(x*.55+(n-y)*.45)*exp(-26*t)*min(1,t*280)
     break
    case 'kickLofi':
     p=TAU*(54*t+1.35*(1-exp(-48*t)))
     a=Math.tanh(1.9*(sin(p)*exp(-10.5*t)+.28*y*exp(-170*t)))
     break
    case 'snareLofi':{
     p=TAU*(162*t+.35*(1-exp(-130*t)))
     const body=(sin(p)+.3*sin(1.65*p))*exp(-16*t),dust=(y-l+.45*x)*exp(-12*t)
     a=body*.68+dust*.56;b=body*.68+(y-l+.38*x)*exp(-13*t)*.56
     break
    }
    case 'rimLofi':
     a=(.75*sin(TAU*320*t)+.35*sin(TAU*980*t)+.2*(y-l))*exp(-29*t)
     break
    case 'foleyLofi':
     a=(.6*(y-l)+.4*x)*(.5+.5*sin(TAU*190*t))*exp(-19*t)
     break
    case 'snapLofi':
     a=(.65*sin(TAU*1450*t)+.45*(n-y))*exp(-34*t)
     break
    case 'clapLofi':{
     const tap=exp(-190*(t%.014))*(t<.04?1:0)
     a=(y-l+.3*x)*(.68*exp(-14*t)+.58*tap);b=(y-l+.24*x)*(.68*exp(-14.5*t)+.58*tap)
     break
    }
    case 'hatLofi':
     a=(x*.45+.55*(n-y))*exp(-38*t)*min(1,t*900)
     break
    case 'openLofi':
     a=(x*.42+.58*(n-y))*exp(-6.2*t)*min(1,t*700)
     break
    case 'crackleLofi':
     a=((r()<.03?r()*2-1:0)*.6+(n-y)*.25)*exp(-11*t)
     break
    case 'odaiko':
     p=TAU*(42*t+1.6*(1-exp(-28*t)))
     a=Math.tanh(1.8*(sin(p)+.38*sin(1.58*p)*exp(-6*t)+.22*sin(2.18*p)*exp(-11*t)))*exp(-3.1*t)+.32*y*exp(-95*t)
     break
    case 'shime':
     p=TAU*(184*t+.8*(1-exp(-62*t)))
     a=(sin(p)+.44*sin(1.62*p)*exp(-11*t)+.25*sin(2.38*p)*exp(-18*t))*exp(-11*t)+.24*x*exp(-190*t)
     break
    case 'ka':
     a=(.65*sin(TAU*640*t)+.45*sin(TAU*1420*t)+.3*x)*exp(-42*t)
     break
    case 'tsuzumi':
     p=TAU*(124*t+1.4*(1-exp(-26*t)))
     a=(sin(p)+.32*sin(1.85*p))*exp(-7.5*t)+.18*(y-l)*exp(-140*t)
     break
    case 'hyoshigi':
     a=(.7*sin(TAU*1920*t)+.5*sin(TAU*2840*t)+.25*x)*exp(-36*t)
     break
    case 'rin':
     a=(.72*sin(TAU*880*t)+.35*sin(TAU*2380*t)*exp(-2*t)+.18*sin(TAU*4410*t)*exp(-4*t))*exp(-2.1*t)
     break
    case 'chappa':
     for(const ratio of [1,1.41,1.79,2.24,2.83])a+=sin(TAU*2600*ratio*t+ratio)
     a=(a*.13+x*.48)*exp(-7.5*t)*min(1,t*1400)
     break
    case 'windPerc':
     a=(y-l+.25*x)*exp(-10*t)*min(1,t*40)
     break
   }
   const envFade=min(1,(dur-t)*70)*min(1,1200*t)
   L[i]=a*envFade
   if(R)R[i]=b*envFade
  }
  if(spec.norm){
   let peak=0
   for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)peak=max(peak,abs(d[i]))}
   if(peak>0){const g=spec.norm/peak;for(let c=0;c<ch;c++){const d=buf.getChannelData(c);for(let i=0;i<len;i++)d[i]*=g}}
  }
  return bank[key]=buf
 }
 const core=['shell','click','wash','lift','bass','key','glass','silk']
 for(const name of core)sample(name)
 // Other instruments and register zones are built gently in the background, or at once if needed sooner.
 function recording(name,midi,zones){
  if(midi!=null&&takes[name])return acoustic.pitched(name,midi)
  const spec=sampleSpec[name]
  if(midi==null||!zones?.length){
   if(!bank[name])sample(name,spec?.dur)
   return bank[name]
  }
  let base=zones[0],best=Infinity
  for(const z of zones){const d=abs(z-midi);if(d<best){best=d;base=z}}
  const key=base===spec?.base?name:name+'@'+base
  if(!bank[key])sample(name,spec?.dur,base)
  return {buf:bank[key],base}
 }
 if(!bounce&&!(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)){
  const rest=[
   ...['guitar','kalimba','synth','horn','organ','flute','choir','kick','snare','rim','clap','hat','tom','conga','shaker'].map(n=>[n]),
   ...['silk','glass','key','bass','guitar','kalimba','synth','horn','organ','flute','choir']
    .flatMap(n=>{const b=sampleSpec[n].base;return (n==='bass'?[28,47]:[b-12,b+12]).map(z=>[n,z])})
  ]
  const next=()=>{
   const item=rest.shift()
   if(!item||ac.state==='closed')return
   const [name,z]=item,spec=sampleSpec[name],key=z!=null&&z!==spec.base?name+'@'+z:name
   if(!bank[key])sample(name,spec.dur,z)
   setTimeout(next,180)
  }
  setTimeout(next,700)
 }
 function launch(origin,show){
  if(pass)pass.fade(.046)
  let bus=ac.createGain(),room=ac.createGain(),taps=ac.createGain()
  bus.connect(master);room.connect(verbIn);taps.connect(delay)
  let zero=ac.currentTime+(bounce?0:.042),until=show?50:Infinity,next=0,events=[],retired=false,landed=false,tonic=5
  // Independent dry, room and echo sends keep the pod playing through a
  // backing change. Only rescore backing notes yet to start on this clock.
  const sends=level=>[bus,room,taps].map(dest=>{
   const g=ac.createGain();g.gain.value=level;g.connect(dest);return g
  })
  const custom=sends(useTracks()?1:0)
  let bed=sends(backingOn&&grooveChoice!==ownMix?1:0),choice=grooveChoice,cutIn=-Infinity
  function mixBacking(){
   const fadeTo=(group,v)=>group.forEach(g=>g.gain.setTargetAtTime(v,ac.currentTime,.016))
   fadeTo(custom,useTracks()?1:0)
   if(choice===grooveChoice){fadeTo(bed,backingOn&&choice!==ownMix?1:0);return}
   fadeTo(bed,0);choice=grooveChoice
   if(choice===ownMix)return
   bed=sends(backingOn?1:0)
   cutIn=ac.currentTime-zero+.005
   for(let i=max(0,floor(cutIn/bar));i<next;i++){
    accompanying=!barAt(i)[1]
    arrange(i,true)
   }
   accompanying=false;cutIn=-Infinity
  }
  // The key in force at a moment of the groove.
  const keyed=n=>bounce?tuning:tuningAt(n),scaleAt=at=>keyed(floor(at/bar+1e-4)).scale
  if(!bounce)tuned=[{from:-Infinity,...tuning}]
  // The calves have their own bus, so they can step back together while someone else leads.
  const podTrim=1.1,podBus=ac.createGain(),podRoom=ac.createGain(),podTaps=ac.createGain(),seats=new Map()
  podBus.gain.value=podRoom.gain.value=podTaps.gain.value=podTrim
  podBus.connect(bus);podRoom.connect(room);podTaps.connect(taps)
  // The calf being written to is heard a little above the others.
  const halls=new Map()
  // Build a separate long reverb only when a backing part needs one, so
  // turning off a track mutes its Cathedral send as well as its dry sound.
  function hall(c){
   const dest=c.slot!=null?custom[0]:podBus
   if(halls.has(dest))return halls.get(dest)
   const long=ac.createBuffer(2,floor(sr*5.2),sr),r=seed(77),v=ac.createConvolver(),warm=ac.createBiquadFilter(),g=ac.createGain()
   for(let j=0;j<2;j++){
    const a=long.getChannelData(j);let x=0
    for(let i=0;i<a.length;i++){const t=i/sr;x=mix(x,2*r()-1,.2+.4*exp(-t*1.6));a[i]=x*exp(-1.05*t)*smooth(.004,.09,t)*smooth(5.2,4.4,t)}
   }
   v.buffer=long;warm.type='highpass';warm.frequency.value=170;g.gain.value=.8
   halls.set(dest,warm);warm.connect(v);v.connect(g);g.connect(dest)
   return warm
  }
  const soloBus=ac.createGain(),soloRoom=ac.createGain(),soloTaps=ac.createGain()
  soloBus.gain.value=soloRoom.gain.value=soloTaps.gain.value=podTrim
  soloBus.connect(bus);soloRoom.connect(room);soloTaps.connect(taps)
  const soloLead=ac.createGain(),soloLeadRoom=ac.createGain(),soloLeadTaps=ac.createGain()
  soloLead.connect(bus);soloLeadRoom.gain.value=.52;soloLeadTaps.gain.value=.18
  soloLead.connect(soloLeadRoom);soloLeadRoom.connect(room)
  soloLead.connect(soloLeadTaps);soloLeadTaps.connect(taps)
  let outlet=null
  // Keep low drums near the middle. Let the close mics spread across the stereo field.
  const position=c=>[-.62,.62,.28,-.34,.44,-.16,.74,-.52,.12,-.74][c.place]*(podVoices[c.voice].kit||podVoices[c.voice].center<50?.14:1)
  function seat(c){
   if(!seats.has(c.id)){
    const V=podVoices[c.voice],pan=position(c)
    const g=ac.createGain(),p=ac.createStereoPanner(),soft=ac.createBiquadFilter(),sheen=ac.createBiquadFilter()
    const roomSend=ac.createGain(),tapSend=ac.createGain()
    g.gain.value=c.hushed?0:1;p.pan.value=pan
    sheen.type='highshelf';sheen.frequency.value=2300;soft.Q.value=.4
    roomSend.gain.value=V.space??.62;tapSend.gain.value=V.echo??.15
    g.connect(soft);soft.connect(sheen)
    const rack=fxRack(ac,c,()=>hall(c),zero,bounce,pan);sheen.connect(rack.enter);rack.leave.connect(p)
    const solo=edit?.calf===c&&!bounce
    const routes=c.slot!=null?custom:solo?[soloBus,soloRoom,soloTaps]:[podBus,podRoom,podTaps]
    p.connect(routes[0])
    p.connect(roomSend);roomSend.connect(routes[1])
    p.connect(tapSend);tapSend.connect(routes[2])
    seats.set(c.id,{g,p,soft,sheen,roomSend,tapSend,rack,strokes:{},nodes:[g,soft,sheen,p,roomSend,tapSend]});tint(c,0)
   }
   return seats.get(c.id).g
  }
  // Tone runs from mellow to bright. The middle leaves the instrument as it is.
  function tint(c,speed=.03){
   const s=seats.get(c.id);if(!s)return
   const cut=min(sr*.45,c.tone<.5?420*2**(c.tone*10.4):18000),lift=max(0,c.tone-.5)*17
   if(speed){s.soft.frequency.setTargetAtTime(cut,ac.currentTime,speed);s.sheen.gain.setTargetAtTime(lift,ac.currentTime,speed)}
   else{s.soft.frequency.value=cut;s.sheen.gain.value=lift}
  }
  function revoice(c){
   const s=seats.get(c.id);if(!s)return
   const V=podVoices[c.voice],t=ac.currentTime
   s.p.pan.setTargetAtTime(position(c),t,.025)
   if(bounce){s.roomSend.gain.value=V.space??.62;s.tapSend.gain.value=V.echo??.15}
   else{s.roomSend.gain.setTargetAtTime(V.space??.62,t,.04);s.tapSend.gain.setTargetAtTime(V.echo??.15,t,.04)}
  }
  function refit(c){
   const s=seats.get(c.id);if(!s)return
   const old=s.rack,t=ac.currentTime
   s.rack=fxRack(ac,c,()=>hall(c),zero,bounce,position(c))
   s.rack.leave.gain.setValueAtTime(0,t);s.rack.leave.gain.linearRampToValueAtTime(1,t+.04)
   s.sheen.connect(s.rack.enter);s.rack.leave.connect(s.p)
   s.sheen.disconnect(old.enter);old.leave.gain.setTargetAtTime(0,t,.16)
   setTimeout(()=>old.dispose(),1100)
  }
  function unseat(c,speed=.05){
   const s=seats.get(c.id);if(!s)return
   seats.delete(c.id)
   for(const g of s.gains??[s.g])g.gain.setTargetAtTime(0,ac.currentTime,speed)
   setTimeout(()=>{s.nodes.forEach(n=>n.disconnect());s.rack?.dispose()},700)
  }
  // The whale's loop has three sends of its own, so one gesture can quiet all of them.
  function songSeat(s){
   if(!seats.has(s.id)){
    const gains=[bus,room,taps].map(to=>{const g=ac.createGain();g.gain.value=bounce?1:0;g.connect(to);return g})
    seats.set(s.id,{gains,nodes:gains})
   }
   return seats.get(s.id).gains
  }
  function lead(s,base){
   s.notes.forEach((n,i,a)=>when(base+stepTime(n.j),s,at=>{
    const S=scaleAt(at)
    outlet=songSeat(s)
    sing(S[n.p],S[(a[i-1]??n).p],at,stepTime(n.j+n.d)-stepTime(n.j),i===0?.9:.78,s.spots[i][0]-.5,i===a.length-1,false,true)
    outlet=null
   }))
  }
  // Live notes wait here until just before they sound, so a change of key or a farewell reaches them all.
  let soon=[]
  function when(at,who,fn){if(bounce)fn(at);else soon.push({at,who,fn})}
  const present=who=>who===song||(pod.includes(who)&&who.leaving===null&&!who.custom&&edit?.calf!==who)
  // In a loop the last note leads into the first, and the calf only breathes where there is room.
  function croon(c,list,base,level=1,loop=0){list.forEach((n,i)=>when(base+stepTime(n.j),c,at=>croonNote(c,list,i,at,level,loop)))}
  function croonNote(c,list,i,at,level=1,loop=0){
   const V=podVoices[c.voice],S=scaleAt(at),n=list[i],end0=list.at(-1)
   let cStart=i,cEnd=i
   while(cStart>0&&list[cStart-1].j===n.j)cStart--
   while(cEnd+1<list.length&&list[cEnd+1].j===n.j)cEnd++
   const chord=cEnd-cStart+1,before=list[cStart-1]??(loop?end0:n),after=list[cEnd+1]
   const first=loop?n.j+(cStart?0:loop)-before.j-before.d>=3:cStart===0
   const last=loop?(after?after.j:list[0].j+loop)-n.j-n.d>=3:!after
   const lift=c.shift+12*c.octave,m=S[n.p]+lift,prev=S[before.p]+lift,f=hz(m)
   const t=max(zero+at,ac.currentTime+.004)
   if(V.kit){
    const [low,high,vol,lowR,highR,kPan]=V.kit[floor(n.p/2)]
    const src=ac.createBufferSource(),g=ac.createGain(),pan=ac.createStereoPanner()
    const dest=seat(c),s=seats.get(c.id),upper=n.p%2
    const accent=n.j%1?.62:n.j%4===0?1:n.j%4===2?.86:.72,jitter=sin(n.j*12.9898+n.p*78.233+c.id*37.719)
    const vel=vol*V.level*level*accent*(1+.05*jitter)
    let name=upper?high:low
    if(!V.electronic&&accent<.8){
     if(name==='snare')name='ghost'
     if(name==='hat')name='tip'
    }
    src.buffer=V.electronic?recording(name):acoustic.strike(name,s.strokes)
    src.playbackRate.value=(upper?highR:lowR)*2**(c.octave*.28)*(1+.012*jitter)
    g.gain.value=name==='ghost'?vel*.76:vel;pan.pan.value=kPan
    const shortHat=V.electronic&&low==='hat'&&!upper
    if(shortHat){
     g.gain.setValueAtTime(vel,t);g.gain.exponentialRampToValueAtTime(.0001,t+.062)
    }
    if(low.startsWith('hat'))hatPedal(s,name,src,g,t)
    src.connect(g);g.connect(pan);pan.connect(dest);src.start(t)
    if(shortHat)src.stop(t+.07)
    return
   }
   const span=stepTime(n.j+n.d)-stepTime(n.j),rapid=n.d<=1&&!last
   const d=max(.024,span*(last?.86:.94)),end=t+d+(rapid?min(V.fall,span*2.25):V.fall*(last?1.5:1))
   const accent=first?1:n.j%4===0?.94:n.j%4===2?.84:.74
   const reg=clamp(1.06-(m-64)*.0055,.82,1.12)
   const env=ac.createGain(),e=env.gain,v=V.level*level*accent*reg*(chord>1?1/sqrt(chord):1)
   const dest=seat(c)
   if(V.filter){
    const flt=ac.createBiquadFilter(),fq=flt.frequency,cap=sr*.42
    flt.type='lowpass'
    if(V.filter==='synth'){
     flt.Q.value=3.2;fq.setValueAtTime(max(40,min(cap,f*(4.8+4*accent))),t)
     fq.exponentialRampToValueAtTime(max(40,min(cap,f*1.85)),t+min(.42,d*.9))
    }else if(V.filter==='brass'){
     const peakAt=min(.12,d*.45)
     flt.Q.value=.85;fq.setValueAtTime(max(40,min(cap,f*1.6)),t)
     fq.exponentialRampToValueAtTime(max(40,min(cap,f*(3.8+2.4*accent))),t+peakAt)
     fq.exponentialRampToValueAtTime(max(40,min(cap,f*3.0)),t+max(peakAt+.02,d))
    }else if(V.filter==='bass'){
     flt.Q.value=1.65;fq.setValueAtTime(max(260,min(cap,f*(7.5+4.5*accent))),t)
     fq.exponentialRampToValueAtTime(max(165,min(cap,f*3.4)),t+min(.24,d*.75))
    }else if(V.filter==='pluck'){
     flt.Q.value=.5;fq.value=max(40,min(cap,f*(5+6*accent)+1800))
    }else if(V.filter==='warm'){
     flt.Q.value=.5;fq.value=max(40,min(cap,f*(4.5+3.5*accent)+1400))
    }else if(V.filter==='whale'){
     flt.Q.value=1.35;fq.value=max(40,min(cap,f*3.4+420))
    }
    env.connect(flt);flt.connect(dest)
   }else env.connect(dest)
   e.setValueAtTime(0,t);e.linearRampToValueAtTime(v,t+min(V.rise,d*.4))
   e.linearRampToValueAtTime(v*.8,t+d);e.exponentialRampToValueAtTime(.00004,end)
   if(V.electric){
    const src=electric(ac,V.electric,m,t,V.electric==='growl'?3:2)
    src.connect(env);src.start(t);src.stop(end+.02)
   }else if(V.sample){
    const {buf,base}=recording(V.sample,m,V.zones),src=ac.createBufferSource()
    const drift=sin(n.j*9.7+n.p*31.3+c.id*17.1)*1.8
    src.buffer=buf;src.playbackRate.value=2**((m-base)/12);src.detune.value=drift
    connectInstrument(ac,src,env,V.amp,t,end+.02);src.start(t);src.stop(end+.02)
   }
   if(V.breath){
    const bSrc=ac.createBufferSource(),bp=ac.createBiquadFilter(),bg=ac.createGain()
    bSrc.buffer=airNoise;bp.type='bandpass';bp.frequency.value=clamp(f,80,sr*.42);bp.Q.value=5.5
    bg.gain.setValueAtTime(V.breath,t);bg.gain.exponentialRampToValueAtTime(.0001,t+min(.16,d*.6))
    bSrc.connect(bp);bp.connect(bg);bg.connect(env);bSrc.start(t);bSrc.stop(t+min(.2,d*.65))
   }
   if(!V.partials.length)return
   const lfo=ac.createOscillator(),depth=ac.createGain(),bloom=min(.18,d*.25)
   lfo.frequency.value=4.7+.31*c.voice
   depth.gain.setValueAtTime(.5,t);depth.gain.setValueAtTime(.5,t+bloom)
   depth.gain.linearRampToValueAtTime(last?21:9,t+max(bloom+.04,d))
   lfo.connect(depth);lfo.start(t);lfo.stop(end+.02)
   for(const [ratio,w] of V.partials){
    const o=ac.createOscillator(),g=ac.createGain(),q=o.frequency,slide=clamp((prev-m)*.4,-2.4,2.4)-(first?(V.glide??0):0)
    g.gain.value=w;q.setValueAtTime(f*ratio*2**(slide/12),t);q.exponentialRampToValueAtTime(f*ratio,t+min(.12,d*.4))
    if(last){q.setValueAtTime(f*ratio,t+d*.85);q.exponentialRampToValueAtTime(f*ratio*.972,end)}
    depth.connect(o.detune);o.connect(g);g.connect(env);o.start(t);o.stop(end+.02)
   }
  }
  // Written songs are scheduled just ahead of the playhead, so a new star sounds on this pass.
  function singWritten(){
   const time=ac.currentTime-zero,horizon=time+.17
   for(const c of useTracks()?[...pod,...tracks]:pod){
    if(c.leaving!==null||!(c.custom||edit?.calf===c))continue
    const from=max(c.cursor,time-.03)
    if(from>=horizon)continue
    for(let n=max(0,floor(from/bar));n*bar<horizon;n++){
     const [k,show]=barAt(n);if(show)continue
     const offset=k%c.bars*16
     c.phrase.forEach((p,i)=>{
      if(p.j<offset||p.j>=offset+16)return
      const at=n*bar+stepTime(p.j-offset)
      if(at<from||at>=horizon)return
      croonNote(c,c.phrase,i,at,1,c.bars*16)
      c.heard.push({t:origin+at,p:p.p});if(c.slot!=null&&c.heard.length>48)c.heard.shift()
     })
    }
    c.cursor=horizon
   }
  }
  function fade(speed){
   retired=true;soloRelease(true,true)
   for(let g of [bus,room,taps]){
    g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(0,ac.currentTime,speed)
   }
  }
  function channel(src,t,v,pan,space=0,repeat=0,attack=.002,hold=0,rel=.06){
   if(accompanying)v*=.92
   let g=ac.createGain(),p=ac.createStereoPanner();p.pan.value=clamp(pan,-1,1)
   src.connect(g);g.connect(p);p.connect(outlet?.[0]??bus)
   if(space>0){let w=ac.createGain();w.gain.value=space;p.connect(w);w.connect(outlet?.[1]??room)}
   if(repeat>0){let q=ac.createGain();q.gain.value=repeat;p.connect(q);q.connect(outlet?.[2]??taps)}
   let e=g.gain
   e.setValueAtTime(0,t);e.linearRampToValueAtTime(v,t+attack)
   if(hold>0){
    e.linearRampToValueAtTime(v*.88,t+max(hold,attack+.002))
    e.exponentialRampToValueAtTime(.00002,t+max(hold,attack+.002)+rel)
   }
  }
  const rhythm={}
  function sound(name,time,level,rate=1,pan=0,space=0,hold=0,tail=.08,delay=0,attack=.001,speed){
   if(time<cutIn)return
   const t=zero+time
   if(electricKinds.has(name)){
    const src=electric(ac,name,60+12*Math.log2(rate),t,speed??(name==='growl'?3:hold>beat?2:4))
    channel(src,t,level,pan,space,delay,attack,hold,tail);src.start(t);src.stop(t+hold+tail+.015)
    return
   }
   const src=ac.createBufferSource()
   if(takes[name]?.[0].root!=null){
    const midi=(voiceRef[name]??60)+12*Math.log2(rate)
    const {buf,base}=acoustic.pitched(name,midi)
    src.buffer=buf;rate=tune(midi,base)
   }else{
    // Preserve the existing grooves and balance close-miked hits under a live calf.
    if(name==='snare')level*=1.3
    if(name==='kick')level*=1.1
    if(name==='brush')name='loose'
    if(name==='hat'){if(level<.035)name='tip';level*=1.25}
    if(name==='tom')name=rate>1?'rack':'floor'
    src.buffer=takes[name]?acoustic.strike(name,rhythm):recording(name)
   }
   src.playbackRate.value=rate
   channel(src,t,level,pan,space,delay,attack,hold,tail)
   src.start(t)
   if(hold)src.stop(t+hold+tail+.015)
  }
  const tune=(m,base)=>2**((m-base)/12)
  function bell(m,time,v,pan,part=0){
   const rate=tune(m,69)
   let level=v*.174*clamp(1.08-(m-62)*.013,.73,1.13)
   sound('harp',time,level,rate,pan*1.16,.46,.49,.67,.205,.003)
   sound('glass',time+.004,level*.34,tune(m+12,76),-pan*.84,.52,.35,.36,0,.005)
   if(part===2)sound('key',time+.007,level*.68,tune(m-12,64),-.24,.26,.52,.31)
  }
  // A far-off rising call carries through the rests in the foreground answer.
  function whale(m,time,len,v,pan,fall){
   let t=zero+time,f=hz(m)
   while(f>680)f*=.5
   while(f<265)f*=2
   for(let [ratio,w] of [[1,1],[2,.21],[3,.098],[.5,.37]]){
    let carrier=ac.createOscillator(),p=carrier.frequency,r=f*ratio
    p.setValueAtTime(r*(fall?1.153:.692),t)
    p.exponentialRampToValueAtTime(r*(fall?1.018:.979),t+len*.31)
    p.exponentialRampToValueAtTime(r*1.008,t+len*.54)
    p.exponentialRampToValueAtTime(r*.996,t+len*.73)
    p.exponentialRampToValueAtTime(r*(fall?.667:.932),t+len)
    let trembling=ac.createOscillator(),depth=ac.createGain()
    trembling.frequency.setValueAtTime(3.1,t);trembling.frequency.linearRampToValueAtTime(5.65,t+len)
    depth.gain.setValueAtTime(1,t);depth.gain.linearRampToValueAtTime(19,t+len*.84)
    trembling.connect(depth);depth.connect(carrier.detune)
    channel(carrier,t,v*w,pan,.98,.247,len*.3,len*.61,len*.47)
    carrier.start(t);trembling.start(t);carrier.stop(t+len*1.1);trembling.stop(t+len*1.1)
   }
  }
  const heldSolos=new Map(),lastSnaps=new Map(),activeSolos=[],maxSolos=isMobile?18:36
  function trackSolo(h,endAt){
   const nowT=ac.currentTime
   while(activeSolos.length&&activeSolos[0].endAt<=nowT)activeSolos.shift()
   while(activeSolos.length>=maxSolos)activeSolos.shift()?.h.release(true)
   const item={h,endAt}
   activeSolos.push(item)
   return item
  }
  function feelSlotsInBar(n,feel=soloFeel){
   if(feel===3)return Array.from({length:32},(_,j)=>n*bar+stepTime(j/2))
   if(feel===1)return Array.from({length:8},(_,j)=>n*bar+j*(beat/2))
   if(feel===2)return Array.from({length:12},(_,j)=>n*bar+j*(beat/3))
   return Array.from({length:16},(_,j)=>n*bar+stepTime(j))
  }
  function nextSlotAfter(minOff,feel=soloFeel){
   const b0=max(0,floor(minOff/bar))
   for(let n=b0;n<=b0+2;n++)for(const s of feelSlotsInBar(n,feel))if(s>minOff)return s
   return minOff+feelStep(feel)
  }
  function softSnap(fromOff=null,key='default'){
   const tOff=max(0,fromOff??(ac.currentTime-zero))
   if(lastSnaps.size>24)lastSnaps.clear()
   let lastSnapOff=lastSnaps.get(key)??-1
   if(!soloSnap){
    const target=max(tOff+.004,lastSnapOff>=tOff-.026?lastSnapOff+.03:tOff+.004)
    lastSnapOff=min(target,tOff+.24)
    lastSnaps.set(key,lastSnapOff)
    return lastSnapOff
   }
   let prevSlot=-1,nextSlot=Infinity
   const b0=max(0,floor(tOff/bar))
   for(let n=max(0,b0-1);n<=b0+1;n++){
    for(const s of feelSlotsInBar(n,soloFeel)){
     if(s<=tOff&&s>prevSlot)prevSlot=s
     if(s>tOff&&s<nextSlot){nextSlot=s;break}
    }
    if(nextSlot<Infinity)break
   }
   const pocket=min(.012,feelStep()*.12)
   if(prevSlot>=0&&tOff-prevSlot<=pocket&&prevSlot>lastSnapOff+.02){
    lastSnaps.set(key,prevSlot)
    return tOff+.004
   }
   let target=nextSlot<=lastSnapOff+.02?nextSlotAfter(lastSnapOff+.02,soloFeel):nextSlot
   const maxAhead=max(feelStep()*6.5,.88)
   if(target>tOff+maxAhead)return null
   lastSnaps.set(key,target)
   return target
  }
  function soloVoiceNote(voiceIdx,midi,x,vel,sustained,atTime=null){
   const V=podVoices[voiceIdx],t=max(atTime!==null?zero+atTime:ac.currentTime+.003,ac.currentTime+.002)
   if(V.electric&&V.center<50)midi-=24
   if(V.amp==='heavy')midi-=12
   const f=hz(midi),plucked=V.filter==='pluck',cap=sr*.42
   const env=ac.createGain(),e=env.gain,pan=ac.createStereoPanner(),flt=ac.createBiquadFilter()
   pan.pan.value=clamp((x-.5)*.72,-.65,.65);flt.type='lowpass'
   const gVal=clamp(V.level*(voiceIdx===0?1.18:1.30)*vel*clamp(1.06-(midi-64)*.0055,.82,1.12),.02,.38)
   if(V.filter==='synth'){
    flt.Q.value=3.2;flt.frequency.setValueAtTime(clamp(f*(5+4*vel)+800*x,200,cap),t)
    flt.frequency.exponentialRampToValueAtTime(clamp(f*2.1,160,cap),t+.36)
   }else if(V.electric){
    flt.Q.value=.6;flt.frequency.value=min(cap,10000)
   }else if(V.filter==='brass'){
    flt.Q.value=.9;flt.frequency.setValueAtTime(clamp(f*1.7,140,cap),t)
    flt.frequency.exponentialRampToValueAtTime(clamp(f*(4.2+2.5*vel),200,cap),t+.11)
   }else if(V.filter==='whale'){
    flt.Q.value=1.7;flt.frequency.setValueAtTime(clamp(f*1.2+220+x*900,200,cap),t)
    flt.frequency.exponentialRampToValueAtTime(clamp(f*2.2+420+x*1200,240,cap),t+.14)
   }else{
    flt.Q.value=.55;flt.frequency.value=clamp(f*(5.5+5.5*vel)+1400+1600*x,240,cap)
   }
   flt.connect(env);env.connect(pan);pan.connect(soloLead)
   const att=max(.004,V.rise)
   e.setValueAtTime(0,t);e.linearRampToValueAtTime(gVal,t+att)
   if(V.sample||V.electric){
    const src=V.electric?electric(ac,V.electric,midi,t,V.electric==='growl'?3:2):ac.createBufferSource()
    if(V.sample){
     const {buf,base}=recording(V.sample,midi,V.zones)
     src.buffer=buf;src.playbackRate.value=2**((midi-base)/12)
    }
    const lfo=ac.createOscillator(),vib=ac.createGain()
    lfo.frequency.value=4.9;vib.gain.value=0;lfo.connect(vib);vib.connect(src.detune);lfo.start(t)
    const stopAt=t+(sustained&&!plucked?2.75:sustained?2.4:1.35)
    connectInstrument(ac,src,flt,V.amp,t,stopAt+.02);src.start(t)
    e.setValueAtTime(gVal,t+att)
    if(V.sample&&takes[V.sample]&&plucked){
     // Let the recorded decay breathe before damping the strings, bars or chimes.
     e.linearRampToValueAtTime(gVal*.7,t+(sustained?1.42:.54))
     e.exponentialRampToValueAtTime(.00004,stopAt)
    }else if(plucked||!sustained){
     e.exponentialRampToValueAtTime(.00004,stopAt)
    }else{
     e.linearRampToValueAtTime(gVal*.85,t+att+.18);e.setValueAtTime(gVal*.85,t+2.25)
     e.exponentialRampToValueAtTime(.00004,stopAt)
    }
    src.stop(stopAt+.02);lfo.stop(stopAt+.02)
    let done=false,tracked=null
    const h={
     bend(cents,vibAmt,xNow){
      if(done)return
      const nowT=ac.currentTime
      vib.gain.setTargetAtTime(vibAmt>.05?vibAmt*18:0,nowT,.05)
      pan.pan.setTargetAtTime(clamp((xNow-.5)*.72,-.65,.65),nowT,.05)
     },
     release(quick=false,atAudioTime=null){
      if(done)return;done=true
      if(tracked){const idx=activeSolos.indexOf(tracked);if(idx>=0)activeSolos.splice(idx,1)}
      const nowT=ac.currentTime,relT=max(nowT,atAudioTime??nowT),tau=quick?.09:plucked?.36:.17
      e.cancelScheduledValues(relT);e.setTargetAtTime(.00004,relT,tau)
      const waitMs=Math.ceil((relT-nowT)*1000)+900
      setTimeout(()=>{try{src.stop()}catch{}try{lfo.stop()}catch{}try{src.disconnect();lfo.disconnect();vib.disconnect();flt.disconnect();env.disconnect();pan.disconnect()}catch{}},waitMs)
     }
    }
    tracked=trackSolo(h,stopAt+.05)
    return h
   }
   const wf=hz(midi-12),subScale=clamp((wf-70)/60,.15,1),stopSpan=sustained?3.2:1.05
   const lfo=ac.createOscillator(),vib=ac.createGain()
   lfo.frequency.value=4.5;vib.gain.setValueAtTime(2,t);vib.gain.linearRampToValueAtTime(10,t+.8)
   lfo.connect(vib);lfo.start(t)
   const oscs=[],nodes=[lfo,vib,flt,env,pan]
   for(const [ratio,vol,cents] of [[.5,.36*subScale,0],[1,.76,-5],[1,.76,5],[2,.32,2.5],[3,.14,-3]]){
    const o=ac.createOscillator(),og=ac.createGain()
    o.frequency.value=wf*ratio;o.detune.value=cents;og.gain.value=vol
    vib.connect(o.detune);o.connect(og);og.connect(flt);o.start(t)
    o.stop(t+stopSpan+.04);oscs.push([o,cents]);nodes.push(o,og)
   }
   lfo.stop(t+stopSpan+.04)
   e.setValueAtTime(gVal,t+att)
   if(!sustained)e.exponentialRampToValueAtTime(.00004,t+stopSpan)
   else{
    e.linearRampToValueAtTime(gVal*.88,t+att+.2);e.setValueAtTime(gVal*.88,t+2.5)
    e.exponentialRampToValueAtTime(.00004,t+stopSpan)
   }
   let done=false,tracked=null
   const h={
    bend(cents,vibAmt,xNow){
     if(done)return
     const nowT=ac.currentTime
     vib.gain.setTargetAtTime(10+vibAmt*16,nowT,.05)
     pan.pan.setTargetAtTime(clamp((xNow-.5)*.72,-.65,.65),nowT,.05)
    },
    release(quick=false,atAudioTime=null){
     if(done)return;done=true
     if(tracked){const idx=activeSolos.indexOf(tracked);if(idx>=0)activeSolos.splice(idx,1)}
     const nowT=ac.currentTime,relT=max(nowT,atAudioTime??nowT),tau=quick?.09:.2
     e.cancelScheduledValues(relT);e.setTargetAtTime(.00004,relT,tau)
     const waitMs=Math.ceil((relT-nowT)*1000)+950
     setTimeout(()=>{for(const [o] of oscs)try{o.stop()}catch{}try{lfo.stop()}catch{}for(const n of nodes)try{n.disconnect()}catch{}},waitMs)
    }
   }
   tracked=trackSolo(h,t+stopSpan+.08)
   return h
  }
  function soloNote(voiceIdx,pitchIdx,x,vel=1,opts={}){
   if(bounce)return null
   const key=opts.key??'default',nowOff=opts.at??max(0,ac.currentTime-zero)
   const barIdx=floor(nowOff/bar+1e-4)
   const {scale:S}=keyed(barIdx)
   const deg=clamp(Math.round(pitchIdx),0,15),octShift=12*clamp(opts.oct??0,-1,1),m=S[deg]+octShift
   const atAbs=opts.at!=null?zero+opts.at:ac.currentTime
   if(opts.hold)heldSolos.get(key)?.handle.release(podVoices[voiceIdx].filter!=='pluck',atAbs)
   const h1=soloVoiceNote(voiceIdx,m,x,vel,!!opts.hold,opts.at??null)
   const h2=opts.harm?soloVoiceNote(voiceIdx,S[harmonyDegree(deg,barIdx)]+octShift,clamp(x+(x>.5?-.18:.18),.04,.96),vel*.46,!!opts.hold,opts.at??null):null
   const h={
    bend(c,v,xNow){h1.bend(0,v,xNow);h2?.bend(0,v,xNow)},
    release(q,atT){h1.release(q,atT);h2?.release(q,atT)}
   }
   if(opts.hold)heldSolos.set(key,{handle:h,onset:max(ac.currentTime,atAbs)})
   return h
  }
  function soloBend(cents,vibAmt,x,key='default'){if(!bounce)heldSolos.get(key)?.handle.bend(0,vibAmt,x)}
  function soloRelease(quick=false,abort=false,key=null){
   if(key!=null){
    const entry=heldSolos.get(key)
    if(entry){
     const relT=abort?ac.currentTime:max(ac.currentTime,entry.onset+(quick?.14:.08))
     entry.handle.release(quick,relT)
     heldSolos.delete(key)
    }
    lastSnaps.delete(key)
    return
   }
   for(const entry of heldSolos.values()){
    const relT=abort?ac.currentTime:max(ac.currentTime,entry.onset+(quick?.14:.08))
    entry.handle.release(quick,relT)
   }
   heldSolos.clear();lastSnaps.clear()
  }
  function soloChord(voiceIdx,degs,x,vel=1,oct=0,atOff=null){
   if(bounce||!degs?.length)return []
   const baseOff=atOff??max(0,ac.currentTime-zero),{scale:S}=keyed(floor(baseOff/bar+1e-4))
   const octShift=12*clamp(oct,-1,1)
   degs.forEach((d,i)=>{
    const deg=clamp(Math.round(d),0,15)
    soloVoiceNote(voiceIdx,S[deg]+octShift,clamp(x-.18+i*.12,.05,.95),vel*.62,false,baseOff+i*.024)
   })
   return degs
  }
  function soloStar(voiceIdx,pitchIdx,x,vel=1,opts={}){
   if(bounce)return null
   const nowOff=opts.at??max(0,ac.currentTime-zero),barIdx=floor(nowOff/bar+1e-4)
   const {scale:S}=keyed(barIdx),deg=clamp(Math.round(pitchIdx),0,15),octShift=12*clamp(opts.oct??0,-1,1)
   const kind=opts.kind??'normal'
   const main=soloNote(voiceIdx,deg,x,vel,opts),extras=[]
   if(kind==='anchor'){
    const lowDeg=deg>=5?deg-5:harmonyDegree(deg,barIdx)
    if(lowDeg!==deg)extras.push(soloVoiceNote(voiceIdx,S[lowDeg]+octShift,clamp(x-.08,.04,.96),vel*.50,!!opts.hold,opts.at??null))
   }else if(kind==='bloom'){
    chordNeighbors(deg,barIdx,2,deg>=12).forEach((d,i)=>{
     extras.push(soloVoiceNote(voiceIdx,S[d]+octShift,clamp(x+(i?-.14:.14),.04,.96),vel*(i?.36:.44),false,nowOff+(i+1)*.026))
    })
   }else if(kind==='comet'){
    const tailStep=soloFeel===1?beat/4:feelStep()
    chordNeighbors(deg,barIdx,2,deg>=11).forEach((d,i)=>{
     extras.push(soloVoiceNote(voiceIdx,S[d]+octShift,clamp(x+(i?.12:.06),.04,.96),vel*(i?.36:.50),false,nowOff+tailStep*(i+1)))
    })
    sound('glass',nowOff+.01,.035*vel,tune(S[deg]+12+octShift,76),clamp((x-.5)*.7,-.65,.65),.48,.18,.24,0,.003)
   }
   const wrap={
    bend(c,v,xNow){main?.bend(c,v,xNow);for(const ex of extras)ex?.bend(c,v,xNow)},
    release(q,atT){main?.release(q,atT);if(kind==='anchor')for(const ex of extras)ex?.release(q,atT)}
   }
   if(opts.hold&&kind==='anchor'&&extras.length){
    const key=opts.key??'default',prev=heldSolos.get(key)
    heldSolos.set(key,{handle:wrap,onset:prev?.onset??max(ac.currentTime,opts.at!=null?zero+opts.at:ac.currentTime)})
   }
   return wrap
  }
  function sing(m,before,at,d,vel,x,last,first,looped=false){
   let fundamental=hz(m-12)
   let t=zero+at,legato=clamp((before-m)*.45,-2.5,2.5)
   let weight=.142*vel,ring=last?.92:.3
   const formant=ac.createBiquadFilter(),fq=formant.frequency,cap=sr*.42
   formant.type='lowpass';formant.Q.value=1.6
   fq.setValueAtTime(clamp(fundamental*1.9+240,220,cap),t)
   fq.exponentialRampToValueAtTime(clamp(fundamental*3.1+420,280,cap),t+min(.16,d*.45))
   const p=ac.createStereoPanner();p.pan.value=clamp(x*.54,-1,1)
   const g=ac.createGain(),w=ac.createGain(),q=ac.createGain()
   w.gain.value=.88;q.gain.value=.22
   formant.connect(g);g.connect(p);p.connect(outlet?.[0]??bus)
   p.connect(w);w.connect(outlet?.[1]??room);p.connect(q);q.connect(outlet?.[2]??taps)
   const swell=min(.11,d*.28),hold=max(d*.98,swell+.01),e=g.gain,v=accompanying?weight*.81:weight
   e.setValueAtTime(0,t);e.linearRampToValueAtTime(v,t+swell)
   e.linearRampToValueAtTime(v*.86,t+hold);e.exponentialRampToValueAtTime(.00002,t+hold+ring)
   const partials=fundamental>=130?[[.5,.34,0],[1,.72,-4.5],[1,.72,4.5],[2,.32,2.5],[3,.11,-3]]:[[1,.82,-4.5],[1,.82,4.5],[2,.32,2.5],[3,.11,-3]]
   const vibAt=min(.2,d*.3),vibEnd=max(vibAt+.04,d*.92)
   for(const [harm,vol,cents] of partials){
    const osc=ac.createOscillator(),op=osc.frequency,f=harm*fundamental
    if(f>=cap)continue
    op.setValueAtTime(f*2**(legato/12),t)
    const glideAt=min(d*.42,.16),holdAt=max(glideAt+.01,d*.84)
    op.exponentialRampToValueAtTime(f,t+glideAt)
    op.setValueAtTime(f,t+holdAt)
    if(last)op.exponentialRampToValueAtTime(f*.986,t+holdAt+.14)
    const vibrato=ac.createOscillator(),amp=ac.createGain()
    vibrato.frequency.value=4.25+.2*sin(at*4.3)
    amp.gain.setValueAtTime(.5,t);amp.gain.setValueAtTime(.5,t+vibAt);amp.gain.linearRampToValueAtTime(last?15:7,t+vibEnd)
    vibrato.connect(amp);amp.connect(osc.detune);osc.detune.value=cents
    const og=ac.createGain();og.gain.value=vol
    osc.connect(og);og.connect(formant)
    osc.start(t);vibrato.start(t);osc.stop(t+hold+ring+.04);vibrato.stop(t+hold+ring+.04)
   }
   if(first||last)sound('glass',at+.015,.024*vel,tune(m+12,76),clamp(x*.45,-.6,.6),.62,.42,.36,.18)
  }
  function arrange(idx,backOnly=false){
   const [n,show]=bounce?[idx,pass.show]:barAt(idx),base=idx*bar
   if(!backOnly&&!show){
    podBar(idx,n%8,!bounce,(c,list,loop)=>croon(c,list,base,1,loop),s=>lead(s,base))
    if(bounce&&useTracks())for(const c of tracks){
     if(!c.hushed&&idx%c.bars===0&&c.phrase.length)croon(c,c.phrase,base,1,c.bars*16)
    }
   }
   if(grooveChoice===ownMix||(!backingOn&&bounce))return
   if(grooveChoice>=6){
    if(!show||n<19)arrangeRecording(idx,base)
    return
   }
   outlet=bed
   try{arrangeBacking(idx,n,show,base)}finally{outlet=null}
  }
  // Each bar gets an exact source offset. A short overlap covers key changes
  // and lets a newly selected take join the playing bar at the right beat.
  function arrangeRecording(idx,base){
   const clip=recordedLoops[grooveChoice-6]
   const {buffer,rate}=prepareLoop(clip,keyed(idx).root,bar)
   const start=max(base,cutIn,ac.currentTime-zero),end=base+bar
   if(start>=end)return
   const src=ac.createBufferSource(),gain=ac.createGain(),g=gain.gain
   src.buffer=buffer;src.loop=true;src.playbackRate.value=rate
   src.connect(gain);gain.connect(bed[0])
   const volume=.92
   g.setValueAtTime(0,zero+start)
   g.linearRampToValueAtTime(volume,zero+min(start+.008,end))
   g.setValueAtTime(volume,zero+end)
   g.linearRampToValueAtTime(0,zero+end+.008)
   src.start(zero+start,((idx%clip.bars)*bar+start-base)*rate)
   src.stop(zero+end+.008)
  }
  function arrangeBacking(idx,n,show,base){
   const {scale:S,chords}=keyed(idx)
   let {b,light,kicks,force,style,variant}=groove(n,show),key=chords[changes[b]],root=key[0]
   // Schedule muted drums too, so turning the backing back on is immediate.
   if(!backingOn)kicks=variant?.kick??(worldKicks[style]??worldKicks.lake)[(b+floor(b/4))%4]
   let sw=j=>base+stepTime(j),lift=show&&[1,5,11,13,17].includes(n),hot=(b>=12&&b<=17)||(!show&&n%4===3)
   let last=show&&n===19,breakdown=show&&(n===10||n===11),v=force
   if(last)return
   const final=show&&n===18
   if(lift)sound('lift',sw(8),.083,1,.19,.48)
   if(show&&[2,6,12,14,18].includes(n))sound('wash',sw(0),.064,.91,-.31,.41)
   if(show&&n===0&&sw(5)>=cutIn)whale(S[8],sw(5),1.66,.048,.35,false)
   if(show&&n===10&&sw(1)>=cutIn)whale(S[9],sw(1),2.14,.048,-.38,true)
   for(let j of kicks){
    sound(variant?.kickDrum??'kick',sw(j),((variant?.sub ? .53 : .39)+(j===0?.063:0))*v,j===0?1:.983)
   }
   if(variant){scoreVariation(variant,n,sw,key,sound,v);return}
   let notes=key.slice(1)
   if(style==='lake'){
    if(!light){
     for(let j of [4,12]){
      if(b===17&&j===12)continue
      sound('snare',sw(j)+.007,.165*v,j===4?1:.96,-.04,.22)
      sound('rim',sw(j)+.009,.155*v,j===4?1.02:.988,.055,.19)
      sound('clap',sw(j)+.014,.18*v,1.02,-.36,.27)
      sound('clap',sw(j)+.024,.115*v,.945,.44,.29)
     }
     for(let j of [3,11,15])if((j+n)%3===0)sound('rim',sw(j)+.009,.045,1.11,-.15,.15)
    }
    if(!final){
     for(let j=0;j<16;j++){
      if(j%2!==0&&(!hot&&j%4!==3||light))continue
      let off=j%4===2,energy=off?.068:j%2===0?.028:.032
      sound(off?'brush':'hat',sw(j)+.003*sin(n*17+j),energy*v,off?(j===14?.85:1.21):1+.056*cos(j*2),off?.42:-.41,.1)
     }
     for(let j of [2,5,9,14])if(!light||j===5)sound('click',sw(j)+.01,v*(j===5?.098:.052),j===14?1.24:1,-.53,.28)
     const pat=b%2?[3,6,9,11,15]:[2,7,9,14]
     for(let j of pat)if(!light||j===7||j===14){
      sound('shell',sw(j)+.003,v*(j===7||j===11?.127:.089),[1,1.5,1.124,1.34][(j+n)%4],.39*sin(j),.23)
     }
     if(lift)for(let j of [12,13,14,15])sound('shell',sw(j),.106+(j-12)*.024,1.5-.19*(j-12),-.46+.24*(j-12),.24)
    }
    const low=final?[[0,0,10]]:light?[[0,0,5],[10,7,2]]:b%2?
      [[0,0,2.65],[3,12,1.15],[6,0,1.8],[9,7,1.3],[11,0,2.5],[14,12,1.24]]:
      [[0,0,3.45],[6,0,1.56],[8,12,1.3],[10,7,1.28],[13,0,1.77]]
    for(let [j,p,l] of low)sound('bass',sw(j)+.028,(j===0?.35:p===12?.245:.285)*v,tune(root+p,35),0,.035,l*step,.13,0,.005)
    for(let j=0;j<5;j++)sound('silk',sw(0)+j*.014,(j===0?.053:.041)*(.77+.18*v)*(hot?1.22:1),tune(notes[j],59),j%2?.47:-.48,.55,final?2.34:2.13,final?1.81:.85,0,hot?.23:.38)
    const chord=final?[[0,1],[3,.64],[6,.53]]:light?[[0,.83],[6,.58],[12,.49]]:[[0,.78],[3,.41],[6,.66],[11,.67],[14,.48]]
    for(let [j,vol] of chord)for(let k of j===0?[0,1,2,4]:j===6?[1,3,4]:[1,2,3])sound('key',sw(j)+.006*k,.073*vol,tune(notes[k],64),k*.133-.37,.24,j===0?.49:.167,.27,.041,.0038)
    const pattern=b%2?[1,3,4,2,5,4,3,4]:[1,2,4,3,2,5,3,4]
    if(!final)for(let j=0;j<8;j++){
     let pitch=notes[pattern[j]]+((hot&&j===7)?12:0),v0=(show&&b<2?.086:hot?.061:.045)*(j%2?.95:.65)
     if(breakdown)v0*=1.37
     sound('glass',sw(j*2)+.006,v0,tune(pitch,76),.63*cos(j*1.73),.42,.264,.21,.153,.004)
     if(hot&&j%2===1)sound('harp',sw(j*2+1),.052,tune(notes[2]+12,69),-.54,.3,.12,.27)
    }
    if(hot){
     const high=S[[10,11,12,13,12,11][b-12]??10]
     sound('silk',sw(0)+.071,.066,tune(high-12,59),.53,.6,1.88,.67,0,.36)
     sound('silk',sw(0)+.087,.045,tune(high,59),-.56,.58,1.61,.56,0,.41)
    }
    if(final)for(let [j,note,vol] of [[0,5,.8],[3,8,.61],[6,10,.57],[10,12,.42],[12,11,.32],[14,10,.64]])bell(S[note],sw(j),vol,(j-6)*.083)
   }else if(style==='polar'){
    // Half-time Arctic drift: spacious crystalline chimes, choir aura, deep sustained bass.
    sound('rim',sw(8)+.008,.145*v,.95,.05,.38)
    sound('clap',sw(8)+.014,.125*v,.98,-.34,.42);sound('clap',sw(8)+.024,.088*v,.91,.36,.44)
    for(let j of (hot?[0,4,6,8,12,14]:[0,4,8,12]))sound('hat',sw(j),.026*v,1+.04*cos(j),-.35,.22)
    for(let j of [2,6,10,14])sound('shaker',sw(j)+.005,.034*v,1.08,.36,.24)
    for(let j of [6,11])sound('shell',sw(j),.082*v,1.32,-.28,.35)
    const low=b%2?[[0,0,7],[8,12,3],[12,7,3]]:[[0,0,7],[10,7,4]]
    for(let [j,p,l] of low)sound('bass',sw(j)+.026,(j===0?.35:.25)*v,tune(root+p,35),0,.05,l*step,.18,0,.006)
    for(let j=0;j<5;j++)sound('silk',sw(0)+j*.016,(j===0?.056:.042)*v,tune(notes[j],59),j%2?.5:-.5,.68,2.5,1.1,0,.42)
    for(const [k,pan] of [[0,-.32],[3,.32]])sound('choir',sw(0)+.02,.034*v,tune(notes[k],64),pan,.78,2.0,.95,0,.38)
    for(let [j,vol] of [[0,.78],[8,.52]])for(let k of [0,2,4])sound('key',sw(j)+.007*k,.068*vol,tune(notes[k],64),k*.15-.3,.42,.42,.38,.12,.005)
    for(let j=0;j<4;j++)sound('glass',sw(j*4)+.008,.055*v,tune(notes[(j*2+1)%5]+12,76),.48*sin(j*2),.62,.36,.32,.2,.006)
    if(hot)for(let j of [6,14])sound('harp',sw(j),.06,tune(notes[3]+12,69),-.45,.52,.22,.34)
   }else if(style==='lagoon'){
    // Upbeat 112 BPM Island pulse: conga & tom percussion, offbeat keys, bright marimba.
    for(let j of [4,12])sound('rim',sw(j)+.008,.17*v,j===4?1.06:1.01,.06,.18)
    sound('snare',sw(12)+.009,.15*v,1.06,-.06,.22)
    sound('clap',sw(12)+.012,.135*v,1.05,.24,.22)
    if(hot)sound('rim',sw(15)+.007,.065*v,1.14,-.18,.15)
    const congas=b%2?[[2,.95],[5,1.12],[9,1.0],[14,1.18]]:[[2,1.0],[6,1.14],[11,.94],[15,1.12]]
    for(const [j,r] of congas)sound('conga',sw(j),.165*v,r,.28,.22)
    for(const j of [7,13])sound('tom',sw(j),.145*v,.96,-.26,.18)
    for(let j=0;j<16;j++)sound('shaker',sw(j),(j%2?.032:.052)*v,j%2?.96:1.08,.34,.09)
    for(let j of [0,3,6,10,12])sound('click',sw(j)+.005,(j%6===0?.075:.05)*v,1.08,-.42,.18)
    for(let j of [5,11])sound('shell',sw(j),.09*v,1.25,.38,.2)
    const low=b%2?[[0,0,2],[3,7,1.5],[6,0,2],[10,12,1.5],[14,7,1.5]]:[[0,0,2.5],[6,0,1.5],[8,7,2],[12,12,1.5],[14,0,1.5]]
    for(let [j,p,l] of low)sound('bass',sw(j)+.022,(j===0?.34:.27)*v,tune(root+p,35),0,.03,l*step,.12,0,.005)
    for(let j=0;j<4;j++)sound('silk',sw(0)+j*.012,.036*v,tune(notes[j],59),j%2?.44:-.44,.48,1.5,.65,0,.28)
    for(let [j,vol] of [[0,.75],[3,.58],[6,.68],[10,.62],[14,.55]])for(let k of [0,2,4])sound('key',sw(j)+.004*k,.066*vol,tune(notes[k],64),k*.16-.32,.22,.16,.22,.05,.003)
    const mpat=b%2?[1,2,4,3,2,5,4,3]:[0,2,3,4,5,3,2,4]
    for(let j=0;j<8;j++)sound('marimba',sw(j*2)+.004,(.062+(j%2?.02:0))*v,tune(notes[mpat[j]],62),.52*sin(j*1.5),.24,.18,.22,.08,.002)
    if(hot)for(let j of [3,7,11,15])sound('harp',sw(j),.058,tune(notes[4]+12,69),-.48,.32,.14,.25)
   }else if(style==='harbor'){
    // Smoky 92 BPM Midnight swing: brushed hats, ghost rims, jazzy swung key comping.
    for(let j of [4,12]){
     sound('snare',sw(j)+.01,.175*v,j===4?.96:.92,-.04,.24)
     sound('rim',sw(j)+.01,.14*v,j===4?1:.96,-.08,.2)
     sound('clap',sw(j)+.016,.155*v,.98,-.34,.26);sound('clap',sw(j)+.026,.1*v,.9,.42,.28)
    }
    for(let j of [3,7,15])if((j+n)%2===0)sound('rim',sw(j)+.011,.052*v,1.12,.14,.16)
    for(let j of [2,6,10,14])sound('brush',sw(j)+.006,.068*v,j===14?.88:1.15,.38,.12)
    for(let j=0;j<16;j++)if(j%2===0||j===15)sound('hat',sw(j)+.005,(j===15?.045:.028)*v,.96+.05*sin(j),-.38,.1)
    for(let j of [3,7,11,15])sound('shaker',sw(j)+.008,.032*v,.92,.44,.14)
    for(let j of [5,14])sound('click',sw(j)+.012,.068*v,j===14?1.18:.95,-.48,.24)
    const low=b%2?[[0,0,3],[5,7,1.5],[7,0,2],[10,12,1.5],[13,7,2]]:[[0,0,3],[6,12,1.5],[8,0,2.5],[12,7,2]]
    for(let [j,p,l] of low)sound('bass',sw(j)+.03,(j===0?.35:.275)*v,tune(root+p,35),0,.04,l*step,.13,0,.005)
    for(const k of [0,1,3])sound('silk',sw(0)+k*.015,.042*v,tune(notes[k],59),k%2?.42:-.42,.52,2.0,.78,0,.34)
    for(let [j,vol] of [[0,.85],[5,.45],[6,.72],[10,.54],[14,.62]])for(let k of (j===0?[0,1,2,4]:[1,2,3,4]))sound('key',sw(j)+.007*k,.068*vol,tune(notes[k],64),k*.14-.32,.26,j===0?.46:.19,.28,.08,.004)
    for(let j of [2,10])sound('glass',sw(j)+.01,.048*v,tune(notes[(j+b)%5]+(hot?12:0),76),.52,.44,.28,.24,.18,.004)
    for(let j of [7,15])sound('harp',sw(j)+.01,.054*v,tune(notes[3]+12,69),-.5,.4,.18,.28,.24,.003)
   }else if(style==='deep'){
    // Hypnotic 76 BPM Abyssal tide: resonant toms, half-time weight, choir/silk ocean swell, sonar pings.
    for(let j of [0,8,12])sound('tom',sw(j)+.008,(j===8?.21:.155)*v,j===8?.78:.88,-.12,.38)
    sound('rim',sw(8)+.012,.135*v,.82,.1,.42)
    sound('clap',sw(8)+.018,.11*v,.85,-.3,.44)
    sound('brush',sw(12)+.01,.048*v,.78,.34,.28)
    for(let j of (hot?[0,2,4,6,8,10,12,14]:[0,4,8,12]))sound('shaker',sw(j)+.006,.028*v,.86,-.36,.24)
    for(let j of [3,9,13])sound('shell',sw(j)+.006,.095*v,[.88,1.15,.98][(j+b)%3],.36,.36)
    const low=b%2?[[0,0,7],[10,7,3.5]]:[[0,0,7],[9,12,2.5],[11,7,3.5]]
    for(let [j,p,l] of low)sound('bass',sw(j)+.028,(j===0?.36:.265)*v,tune(root+p,35),0,.06,l*step,.18,0,.006)
    for(let j=0;j<5;j++)sound('silk',sw(0)+j*.018,(j===0?.056:.042)*v,tune(notes[j],59),j%2?.48:-.48,.68,2.4,1.2,0,.44)
    for(const [k,pan] of [[0,-.35],[2,0],[4,.35]])sound('choir',sw(0)+k*.02,.032*v,tune(notes[k],64),pan,.8,2.1,.85,0,.48)
    for(let [j,vol] of [[0,.8],[10,.55]])for(let k of [0,2,3,4])sound('key',sw(j)+.008*k,.064*vol,tune(notes[k],64),k*.15-.34,.48,.46,.36,.32,.006)
    for(let [idx,j] of [4,11,14].entries()){
     sound('glass',sw(j)+.01,.052*v,tune(notes[(idx+b)%5]+12,76),idx%2?.5:-.5,.65,.32,.34,.26,.005)
     if(j===11)sound('harp',sw(j)+.014,.056*v,tune(notes[4]+12,69),-.4,.56,.26,.34,.22,.004)
    }
   }else{
    // Energetic 122 BPM Orbital pulse (Ringed world): 4-on-floor drive, 8th bass, 16th orbital arps.
    for(let j of [4,12]){
     sound('snare',sw(j)+.005,.18*v,1.06,-.02,.18)
     sound('rim',sw(j)+.006,.15*v,1.08,.05,.16)
     sound('clap',sw(j)+.01,.165*v,1.04,-.32,.22);sound('clap',sw(j)+.018,.105*v,.98,.36,.24)
    }
    for(let j=0;j<16;j+=2){
     const off=j%4===2
     sound('hat',sw(j),(off?.052:.024)*v,off?1.12:.95,off?.4:-.38,.09)
    }
    for(let j=0;j<16;j++)sound('shaker',sw(j),(j%2?.024:.046)*v,1.12,.32,.08)
    for(let j of (hot?[3,7,11,14,15]:[11,14,15]))sound('tom',sw(j),.125*v,1.14-.06*(j%3),-.3+.18*(j%4),.16)
    for(let j of [2,6,10])sound('click',sw(j),.052*v,1.22,-.46,.16)
    for(let j=0;j<16;j+=2){
     const p=j%4===0?0:j===10?7:12
     sound('bass',sw(j)+.015,(j===0?.33:p===12?.225:.27)*v,tune(root+p,35),0,.025,1.35*step,.09,0,.004)
    }
    for(let j=0;j<5;j++)sound('silk',sw(0)+j*.01,(j===0?.048:.035)*v,tune(notes[j],59),j%2?.46:-.46,.5,1.4,.65,0,.18)
    if(hot)for(const [k,pan] of [[2,-.4],[4,.4]])sound('choir',sw(0)+.02,.03*v,tune(notes[k],64),pan,.62,1.3,.6,0,.22)
    for(let [j,vol] of [[0,.8],[4,.52],[8,.68],[12,.58]])for(let k of [0,2,3,4])sound('key',sw(j)+.004*k,.064*vol,tune(notes[k],64),k*.14-.3,.22,.16,.2,.05,.003)
    const arp=b%2?[0,2,3,4,5,4,3,2]:[1,3,4,5,4,2,3,1]
    for(let j=0;j<8;j++){
     const p0=notes[arp[j]]+(hot&&j%2?12:0)
     sound('harp',sw(j*2)+.003,.058*v,tune(p0,69),.5*cos(j*1.6),.28,.14,.22,.08,.002)
     sound('glass',sw(j*2+1)+.003,.044*v,tune(notes[arp[(j+2)%8]]+12,76),-.5*cos(j*1.6),.34,.14,.2,.1,.003)
    }
   }
  }
  function add(points,part,answersOnly=false,reply=points){
   const weight=(p,i)=>p.v??(i===0?1:i%3?.78:.94)
   if(!answersOnly)points.forEach((p,i)=>events.push({at:p.time-origin,fn:at=>bell(scaleAt(at)[p.pitch],at,weight(p,i),p.x-.5,part)}))
   if(reply?.length){
    reply.forEach((p,i,a)=>{
     let v=weight(p,i)
     events.push({at:p.begin-origin,fn:at=>sing(scaleAt(at)[p.pitch],scaleAt(at)[(a[i-1]||p).pitch],at,p.len,v,p.x-.5,i===a.length-1,i===0)})
    })
    tonic=reply.at(-1).pitch
   }
   events.sort((a,b)=>a.at-b.at)
  }
  function pump(){
   if(retired)return
   if(!bounce)singWritten()
   const time=ac.currentTime-zero,limit=bounce?min(time+bar+.27,until):time+.22
   if(!bounce&&!show&&orbitComet){
    const horizon=time+.17
    if(time>orbitComet.endOff+.25){
     orbitComet=null;change()
    }else if(orbitComet.cursor<min(horizon,orbitComet.endOff)){
     const limitT=min(horizon,orbitComet.endOff),bStart=max(0,floor(max(0,orbitComet.cursor)/bar)),bEnd=floor(limitT/bar)
     for(let n=bStart;n<=bEnd;n++){
      for(const s of feelSlotsInBar(n,orbitComet.feel)){
       if(s<=orbitComet.cursor||s>limitT)continue
       const idx=orbitComet.stepIdx%orbitComet.stars.length
       const st=orbitComet.stars[idx]
       orbitComet.stepIdx++
       const rem=(orbitComet.endOff-s)/(bar*.5),fadeVel=clamp(rem,.28,1)
       const barIdx=floor(s/bar+1e-4),deg=resolveSlotDegree(st.slot,barIdx)
       soloStar(orbitComet.voice,deg,st.x,.68*fadeVel,{hold:false,harm:orbitComet.harm,oct:orbitComet.oct,at:s,kind:st.kind==='comet'?'normal':st.kind})
       orbitComet.heard.push({t:origin+s,idx,x:st.x,y:st.y,deg})
       if(orbitComet.heard.length>16)orbitComet.heard.shift()
       pulseHookStar(st.uid,origin+s,origin+s,.75*fadeVel,orbitComet.tint,st.kind)
      }
     }
     orbitComet.cursor=limitT
    }
   }
   while(next*bar<=limit&&next*bar<until-.01&&(!show||next<20)){
    if(next*bar>time-bar||bounce){
     accompanying=bounce?choir():!barAt(next)[1]
     arrange(next)
     accompanying=false
    }
    next++
   }
   if(soon.length){
    const due=soon.filter(e=>e.at<=time+.19)
    if(due.length){
     soon=soon.filter(e=>e.at>time+.19)
     for(const e of due)if(e.at>time-.12&&present(e.who))e.fn(e.at)
    }
   }
   while(events.length&&events[0].at<=limit){
    let e=events.shift()
    if(e.at>=time-.17||bounce)e.fn(max(e.at,time))
   }
   if(backingOn&&grooveChoice<6&&grooveChoice!==ownMix&&!show&&!landed&&limit>=until-.001){
    landed=true
    const q=until,{scale:S,chords}=keyed(0)
    sound('kick',q,.262,1)
    sound('bass',q+.032,.17,tune(chords.D[0],35),0,.04,.64,.33,0,.015)
    for(let i=0;i<4;i++)sound('key',q+.019*i,.082,tune(S[[0,3,5,7][i]],64),.17*i-.29,.37,.76,.81)
    bell(S[tonic>12?tonic-5:tonic<5?tonic+5:tonic],q+.039,.53,-.08)
   }
  }
  pass={add,pump,fade,origin,show,mixBacking,
   cancelLead(){events.length=0},
   duck(level){
    const t=ac.currentTime,tau=level<1?.12:.5,g=level*podTrim
    podBus.gain.setTargetAtTime(g,t,tau)
    podRoom.gain.setTargetAtTime(g,t,tau)
    podTaps.gain.setTargetAtTime(g,t,tau)
   },
   seatLevel(c){seat(c).gain.setTargetAtTime(c.hushed?0:1,ac.currentTime,c.hushed?.09:.04)},
   chirp(c,n){croonNote(c,[{...n,j:0,d:3}],0,ac.currentTime-zero+.01,.8)},
   tint,unseat,refit,revoice,fxAmount(c){seats.get(c.id)?.rack.set(c.amount)},
   refitAll(){for(const c of [...pod,...tracks])if(c.fx)refit(c)},
   get time(){return ac.currentTime-zero},
   songLevel(s,level){for(const g of songSeat(s))g.gain.setTargetAtTime(level,ac.currentTime,level?.16:.07)},
   // Anything already scheduled fades with the old seat, and the calf starts fresh at the playhead.
   refocus(c){soon=soon.filter(e=>e.who!==c);unseat(c,.03);c.cursor=ac.currentTime-zero;seat(c)},
   rejoin(c){
    if(c.slot!=null)return
    const s=seats.get(c.id);if(!s)return
    s.p.disconnect();s.roomSend.disconnect();s.tapSend.disconnect()
    s.p.connect(podBus);s.p.connect(s.roomSend);s.p.connect(s.tapSend)
    s.roomSend.connect(podRoom);s.tapSend.connect(podTaps)
   },
   farewell(c){
    const t=ac.currentTime
    if(!c.hushed&&c.phrase.length)whale(tuning.scale[c.phrase.at(-1).p]+c.shift,max(0,t-zero+.03),1.7,.04,-.4,true)
    seat(c).gain.setTargetAtTime(0,t,.3)
   },
   get nextBar(){return next},
   softSnap,soloNote,soloStar,soloBend,soloRelease,soloChord,
   pluck(p,v){bell(scaleAt(ac.currentTime-zero)[p.pitch],max(ac.currentTime-zero+.006,p.time-origin),v,p.x-.5)},
   limit(t){until=t-origin},
   get clock(){return origin+ac.currentTime-zero}}
  return pass
 }
 if(!bounce)timer=setInterval(()=>{if(ac.state==='running')pass?.pump()},49)
 else{
  let end=ac.length/ac.sampleRate
  output.gain.setValueAtTime(1,end-1.61);output.gain.linearRampToValueAtTime(0,end-.037)
 }
 let recDest=null
 function stream(){
  if(bounce||typeof ac.createMediaStreamDestination!=='function')return null
  if(!recDest){recDest=ac.createMediaStreamDestination();output.connect(recDest)}
  return recDest.stream
 }
 return {ac,launch,stream,get part(){return pass},previewVoice(voiceIdx){
  const V=podVoices[voiceIdx];if(!V||bounce||ac.state==='closed')return
  const t0=ac.currentTime+.01,nodes=[]
  if(V.kit){
   const kitState={}
   for(const [rowIdx,off] of [[0,0],[6,.13],[1,.26]]){
    const row=V.kit[rowIdx];if(!row)continue
    const hit=row[0],src=ac.createBufferSource(),g=ac.createGain(),t=t0+off
    src.buffer=V.electronic?recording(hit):acoustic.strike(hit,kitState)
    src.playbackRate.value=row[3]??1
    g.gain.setValueAtTime(row[2]*V.level*.85,t)
    g.connect(master);g.connect(verbIn);src.connect(g);src.start(t)
    nodes.push(src,g)
   }
   setTimeout(()=>nodes.forEach(n=>{try{n.disconnect()}catch{}}),1400)
   return
  }
  const m0=V.center??64,motif=[[m0,0,.24],[m0+7,.22,.46]]
  for(const [m,off,d] of motif){
   const t=t0+off,f=hz(m),end=t+d+min(.65,V.fall),g=ac.createGain(),e=g.gain
   let dest=master
   if(V.filter){
    const flt=ac.createBiquadFilter(),cap=sr*.42;flt.type='lowpass'
    if(V.filter==='synth'){flt.Q.value=3.2;flt.frequency.setValueAtTime(max(40,min(cap,f*7)),t);flt.frequency.exponentialRampToValueAtTime(max(40,min(cap,f*1.85)),t+min(.4,d))}
    else if(V.filter==='brass'){flt.Q.value=.85;flt.frequency.setValueAtTime(max(40,min(cap,f*1.6)),t);flt.frequency.exponentialRampToValueAtTime(max(40,min(cap,f*5.2)),t+.09)}
    else if(V.filter==='bass'){flt.Q.value=1.65;flt.frequency.setValueAtTime(max(260,min(cap,f*10)),t);flt.frequency.exponentialRampToValueAtTime(max(165,min(cap,f*3.4)),t+.22)}
    else if(V.filter==='pluck'){flt.Q.value=.5;flt.frequency.value=max(40,min(cap,f*9+1800))}
    else if(V.filter==='warm'){flt.Q.value=.5;flt.frequency.value=max(40,min(cap,f*7+1400))}
    else{flt.Q.value=1.35;flt.frequency.value=max(40,min(cap,f*3.4+420))}
    flt.connect(master);flt.connect(verbIn);dest=flt;nodes.push(flt)
   }else{g.connect(verbIn)}
   g.connect(dest);nodes.push(g)
   e.setValueAtTime(0,t);e.linearRampToValueAtTime(V.level*1.15,t+max(.004,V.rise))
   e.linearRampToValueAtTime(V.level*.88,t+d);e.exponentialRampToValueAtTime(.00004,end)
   if(V.electric){
    const src=electric(ac,V.electric,m,t,V.electric==='growl'?3:2)
    src.connect(g);src.start(t);src.stop(end+.02);nodes.push(src)
   }else if(V.sample){
    const {buf,base}=recording(V.sample,m,V.zones),src=ac.createBufferSource()
    src.buffer=buf;src.playbackRate.value=2**((m-base)/12)
    connectInstrument(ac,src,g,V.amp,t,end+.02);src.start(t);src.stop(end+.02);nodes.push(src)
   }else{
    for(const [ratio,w] of V.partials){
     const o=ac.createOscillator(),og=ac.createGain()
     o.frequency.value=f*ratio;og.gain.value=w;o.connect(og);og.connect(g);o.start(t);o.stop(end+.02)
     nodes.push(o,og)
    }
   }
  }
  setTimeout(()=>nodes.forEach(n=>{try{n.disconnect()}catch{}}),1750)
 },syncTempo(){
  if(ac.state==='running')delay.delayTime.setTargetAtTime(beat*.75,ac.currentTime,.08)
  else delay.delayTime.value=beat*.75
 },mute(value,fade=.027){
  output.gain.cancelScheduledValues(ac.currentTime)
  output.gain.setTargetAtTime(value?0:1,ac.currentTime,fade)
 },suspendSoon(){
  if(bounce||ac.state==='closed')return
  clearTimeout(suspendTimer)
  const t=ac.currentTime
  try{output.gain.cancelScheduledValues(t);output.gain.setTargetAtTime(0,t,.006)}catch{}
  suspendTimer=setTimeout(()=>{if(ac.state==='running')ac.suspend().catch(()=>{})},28)
 },resumeSmooth(){
  if(bounce||ac.state==='closed')return
  clearTimeout(suspendTimer);suspendTimer=0
  unlockAudio(ac)
  const t=ac.currentTime
  try{
   output.gain.cancelScheduledValues(t)
   output.gain.setValueAtTime(output.gain.value,t)
   output.gain.linearRampToValueAtTime(silent?0:1,t+.025)
  }catch{}
 },dispose(){clearTimeout(suspendTimer);if(timer)clearInterval(timer);if(!bounce)ac.close().catch(()=>{})}}
}
let music=null,silent=false,audioUnlocked=false,recoveryArmed=false
function armAudioRecovery(){
 if(recoveryArmed||options.testing||typeof window==='undefined')return
 recoveryArmed=true
 const recover=()=>{
  recoveryArmed=false
  window.removeEventListener('pointerdown',recover,true)
  window.removeEventListener('touchend',recover,true)
  if(!paused&&music){music.resumeSmooth?.();unlockAudio(music.ac)}
 }
 window.addEventListener('pointerdown',recover,{capture:true,passive:true})
 window.addEventListener('touchend',recover,{capture:true,passive:true})
}
function unlockAudio(ac){
 if(!ac)return
 if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
 if(audioUnlocked&&ac.state==='running')return
 try{
  const src=ac.createBufferSource()
  src.buffer=ac.createBuffer(1,1,ac.sampleRate||44100)
  src.connect(ac.destination);src.start(0)
  if(ac.state==='running')audioUnlocked=true
 }catch{}
}
function listen(){
 if(options.testing)return
 try{
  if(!music)music=studio(new (window.AudioContext||window.webkitAudioContext)())
  unlockAudio(music.ac)
 }catch{silent=true;options.status?.('Audio unavailable')}
}
function mute(value){
 silent=!!value
 if(!silent&&!paused&&music)listen()
 music?.mute(silent)
}
function auditionVoice(voiceIdx){
 if(options.testing)return
 listen()
 if(music?.ac?.state==='suspended'||music?.ac?.state==='interrupted'){
  music.ac.resume().then(()=>music?.previewVoice?.(voiceIdx)).catch(()=>{})
 }else music?.previewVoice?.(voiceIdx)
}
