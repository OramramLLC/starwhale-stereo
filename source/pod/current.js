// The electric voices are built per note. Filters move at musical rates, even
// when the pitch changes. The sub stays clean under the distorted upper voice.
const driveCurve=Float32Array.from({length:4097},(_,i)=>Math.tanh(3*(i/2048-1)))
const electricKinds=new Set(['wobble','growl','surge','laser','chip','pluck','fmbell','sub808','acid','reese'])
const electricBassKinds=new Set(['wobble','growl','sub808','acid','reese'])
const pulseWaves=new WeakMap()
function pulseWave(ac){
 let w=pulseWaves.get(ac)
 if(w)return w
 const n=17,real=new Float32Array(n),imag=new Float32Array(n)
 for(let k=1;k<n;k++)imag[k]=Math.sin(k*Math.PI*.25)/k
 w=ac.createPeriodicWave(real,imag)
 pulseWaves.set(ac,w)
 return w
}
function electric(ac,kind,midi,at,speed=2){
 const bass=electricBassKinds.has(kind),snarl=kind==='growl'
 if(bass)while(midi<27)midi+=12
 const f=hz(midi),out=ac.createGain(),pitch=ac.createConstantSource(),nodes=[pitch]
 pitch.offset.value=0
 function send(src,to,level){
  const g=ac.createGain();g.gain.value=level;src.connect(g);g.connect(to);return g.gain
 }
 function osc(type,ratio,cents=0){
  const o=ac.createOscillator()
  o.type=type;o.frequency.value=f*ratio;o.detune.value=cents;pitch.connect(o.detune);nodes.push(o)
  return o
 }
 function filter(type,hz,q){
  const n=ac.createBiquadFilter();n.type=type;n.frequency.value=hz;n.Q.value=q;return n
 }
 if(kind==='wobble'||kind==='growl'){
  const tone=filter('lowpass',snarl?900:480,snarl?5:3.8)
  const shaper=ac.createWaveShaper(),edge=filter('highpass',96,.66)
  shaper.curve=driveCurve;shaper.oversample='2x'
  const lfo=ac.createOscillator();lfo.frequency.value=speed/beat;nodes.push(lfo)
  send(lfo,tone.detune,snarl?1780:2480)
  const saw=osc('sawtooth',2)
  send(saw,shaper,.71);send(osc('square',1,-5),shaper,.31)
  send(osc('sawtooth',2,12),shaper,.37)
  if(snarl){
   // Changing FM index makes the vowel open and close against the filter.
   const amount=send(osc('sine',3),saw.frequency,f*4.1)
   send(lfo,amount,f*3.8)
   const rasp=filter('bandpass',2100,3.7)
   send(lfo,rasp.detune,930);shaper.connect(rasp);send(rasp,out,.51)
   pitch.offset.setValueAtTime(310,at);pitch.offset.exponentialRampToValueAtTime(1,at+.043)
   const formant=filter('bandpass',1250,5.4)
   send(lfo,formant.detune,-1150);shaper.connect(formant);send(formant,out,.55)
  }
  shaper.connect(tone);tone.connect(edge);send(edge,out,.58)
  send(osc('sine',1),out,.67)
 }else if(kind==='sub808'){
  const body=osc('sine',1),sub=osc('sine',1),shaper=ac.createWaveShaper()
  shaper.curve=driveCurve;shaper.oversample='2x'
  body.frequency.setValueAtTime(f*2.5,at)
  body.frequency.exponentialRampToValueAtTime(f,at+.038)
  sub.frequency.setValueAtTime(f*1.4,at)
  sub.frequency.exponentialRampToValueAtTime(f,at+.035)
  const punch=send(body,shaper,.84);punch.setValueAtTime(.84,at);punch.exponentialRampToValueAtTime(.32,at+.18)
  const tone=filter('lowpass',min(340,f*4.2),.95)
  shaper.connect(tone);send(tone,out,.48)
  send(sub,out,.86)
 }else if(kind==='acid'){
  const cut=filter('lowpass',min(6800,f*12),13),shaper=ac.createWaveShaper()
  shaper.curve=driveCurve;shaper.oversample='2x'
  cut.frequency.setValueAtTime(max(180,min(6800,f*12)),at)
  cut.frequency.exponentialRampToValueAtTime(max(110,f*1.25),at+.185)
  const saw=osc('sawtooth',1)
  saw.connect(cut);cut.connect(shaper);send(shaper,out,.86)
 }else if(kind==='reese'){
  const cut=filter('lowpass',min(3400,f*6.8),3.5),shaper=ac.createWaveShaper()
  shaper.curve=driveCurve;shaper.oversample='2x'
  const lfo=ac.createOscillator();lfo.frequency.value=speed/(beat*2);nodes.push(lfo)
  send(lfo,cut.detune,1400)
  send(osc('sawtooth',1,-34),shaper,.44)
  send(osc('sawtooth',1,34),shaper,.44)
  send(osc('sawtooth',.5,-8),shaper,.38)
  const edge=filter('highpass',90,.7)
  shaper.connect(cut);cut.connect(edge);send(edge,out,.68)
  send(osc('sine',1),out,.58)
 }else if(kind==='laser'){
  const carrier=osc('sine',1),mod=osc('sine',2)
  const depth=send(mod,carrier.frequency,f*4)
  depth.setValueAtTime(f*4,at);depth.exponentialRampToValueAtTime(f*.09,at+.18)
  carrier.frequency.setValueAtTime(f*1.9,at);carrier.frequency.exponentialRampToValueAtTime(f,at+.04)
  send(carrier,out,.8);send(osc('triangle',2,5),out,.16)
 }else if(kind==='chip'){
  const lead=osc('square',1),arp=osc('square',1,4),sub=osc('triangle',.5)
  if(typeof ac.createPeriodicWave==='function'){
   const w=pulseWave(ac);lead.setPeriodicWave(w);arp.setPeriodicWave(w)
  }
  arp.frequency.setValueAtTime(f,at)
  arp.frequency.setValueAtTime(f*1.4983,at+.048)
  arp.frequency.setValueAtTime(f*2,at+.096)
  arp.frequency.setValueAtTime(f*1.4983,at+.144)
  arp.frequency.setValueAtTime(f,at+.192)
  const arpGain=send(arp,out,.36)
  arpGain.setValueAtTime(.36,at);arpGain.exponentialRampToValueAtTime(.18,at+.22)
  send(lead,out,.54);send(sub,out,.32)
 }else if(kind==='pluck'){
  const cut=filter('lowpass',min(9800,f*13),3.2)
  cut.frequency.setValueAtTime(min(9800,f*13),at)
  cut.frequency.exponentialRampToValueAtTime(max(180,f*1.35),at+.145)
  for(const cents of [-16,-7,0,7,16]){
   const p=typeof ac.createStereoPanner==='function'?ac.createStereoPanner():null
   if(p){p.pan.value=cents/20;send(osc('sawtooth',1,cents),p,.22);p.connect(cut)}
   else send(osc('sawtooth',1,cents),cut,.22)
  }
  const snap=send(osc('triangle',2),out,.22)
  snap.setValueAtTime(.22,at);snap.exponentialRampToValueAtTime(.0001,at+.014)
  send(cut,out,.86)
 }else if(kind==='fmbell'){
  const car=osc('sine',1),mod=osc('sine',3.5),mod2=osc('sine',2)
  const d1=send(mod,car.frequency,f*3.2),d2=send(mod2,car.frequency,f*1.4)
  d1.setValueAtTime(f*3.2,at);d1.exponentialRampToValueAtTime(f*.06,at+.48)
  d2.setValueAtTime(f*1.4,at);d2.exponentialRampToValueAtTime(f*.04,at+.85)
  send(car,out,.76);send(osc('sine',2,2),out,.16)
 }else{
  const cut=filter('lowpass',min(9200,10*f),1.5)
  cut.frequency.setValueAtTime(min(9200,10*f),at)
  cut.frequency.exponentialRampToValueAtTime(min(4200,2.7*f),at+beat*.79)
  for(const cents of [-19,-8,0,7,17]){
   const p=ac.createStereoPanner();p.pan.value=cents/28
   send(osc('sawtooth',1,cents),p,.29);p.connect(cut)
  }
  cut.connect(out);send(osc('triangle',.5),out,.27)
 }
 return {detune:pitch.offset,connect:n=>out.connect(n),disconnect:()=>out.disconnect(),
  start:t=>nodes.forEach(n=>n.start(t)),stop:t=>nodes.forEach(n=>n.stop(t))}
}
