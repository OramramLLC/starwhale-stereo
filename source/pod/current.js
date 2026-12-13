// The electric voices are built per note. Filters move at musical rates, even
// when the pitch changes. The sub stays clean under the distorted upper voice.
const driveCurve=Float32Array.from({length:4097},(_,i)=>Math.tanh(3*(i/2048-1)))
function electric(ac,kind,midi,at,speed=2){
 const bass=kind==='wobble'||kind==='growl',snarl=kind==='growl'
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
 if(bass){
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
 }else if(kind==='laser'){
  const carrier=osc('sine',1),mod=osc('sine',2)
  const depth=send(mod,carrier.frequency,f*4)
  depth.setValueAtTime(f*4,at);depth.exponentialRampToValueAtTime(f*.09,at+.18)
  carrier.frequency.setValueAtTime(f*1.9,at);carrier.frequency.exponentialRampToValueAtTime(f,at+.04)
  send(carrier,out,.8);send(osc('triangle',2,5),out,.16)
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
