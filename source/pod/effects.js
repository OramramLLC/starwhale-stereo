// EFFECTS
// Any mix of these can sit on a calf, in this order, with one amount for all of them.
// Each builder returns its way in, its way out, and a set() that follows the amount.
const fxNames=['Dust','Underwater','Pulse','Shimmer','Echo','Cathedral','Gate','Modulate','Grind','Wah']
const fxNotes=['An old, worn recording','A slow, watery filter','Throbs in time with the beat','Wide and glassy','Repeats in time with the beat','A huge, slow space','Sharp 16th-note rhythmic gate','Swirling stereo phaser and rotary','Parallel distortion with a clean low end','Resonant filter locked to eighth notes']
const fxPresets=[
 {name:'Clean',fx:0,amount:.5},
 {name:'Gated Pulse',fx:(1<<6)|(1<<4),amount:.75},
 {name:'Lush Mod',fx:(1<<7)|(1<<3)|(1<<5),amount:.65},
 {name:'Deep Dub',fx:(1<<1)|(1<<4),amount:.7},
 {name:'Tape Warble',fx:(1<<0)|(1<<2)|(1<<7),amount:.6},
 {name:'Chopper Wash',fx:(1<<6)|(1<<7)|(1<<5),amount:.8},
 {name:'Riptide',fx:(1<<8)|(1<<9),amount:.72}
]
const dustCurve=Float32Array.from({length:2049},(_,i)=>{
 const x=i/1024-1,y=Math.tanh(1.7*x)/Math.tanh(1.7)
 return mix(y,Math.round(y*11)/11,.62)
})
function fxUnit(ac,kind,hall,origin,bounce){
 const gain=(v=1)=>{const g=ac.createGain();g.gain.value=v;nodes.push(g);return g}
 const filter=(type,f,q=.7)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;nodes.push(n);return n}
 const delay=v=>{const n=ac.createDelay(1);n.delayTime.value=v;nodes.push(n);return n}
 const pan=v=>{const n=ac.createStereoPanner();n.pan.value=v;nodes.push(n);return n}
 const wave=(f,at=ac.currentTime)=>{const o=ac.createOscillator();o.frequency.value=f;o.start(at);waves.push(o);return o}
 const chain=(...list)=>list.reduce((a,b)=>{a.connect(b);return b})
 const nodes=[],waves=[],enter=gain(),leave=gain(),params=[]
 const follow=(p,f)=>params.push([p,f])
 // Waves that keep time start on a beat of the shared clock.
 const onBeat=(period,lead)=>{
  const k=Math.ceil((ac.currentTime+.01-origin+lead)/period)
  return max(0,origin+k*period-lead)
 }
 if(kind===0){
  const dry=gain(),wet=gain(),push=gain(5),shape=ac.createWaveShaper()
  shape.curve=dustCurve;nodes.push(shape)
  enter.connect(dry);dry.connect(leave)
  chain(enter,push,shape,filter('highpass',330),filter('lowpass',3100,1.1),wet,leave)
  follow(dry.gain,a=>1-a);follow(wet.gain,a=>.17*a+.015)
 }else if(kind===1){
  const low=filter('lowpass',760,4.5),deep=gain(),slow=wave(1/(beat*2))
  slow.connect(deep);deep.connect(low.detune);chain(enter,low,leave)
  follow(low.frequency,a=>mix(1900,620,a));follow(deep.gain,a=>mix(500,1750,a))
 }else if(kind===2){
  const level=gain(),deep=gain(),beatWave=wave(2/beat,onBeat(beat/2,beat/8-.02))
  beatWave.connect(deep);deep.connect(level.gain);chain(enter,level,leave)
  follow(level.gain,a=>1-.48*a);follow(deep.gain,a=>.48*a)
 }else if(kind===3){
  const dry=gain();chain(enter,dry,leave);follow(dry.gain,a=>mix(.86,.6,a))
  for(const [side,time,rate] of [[-.9,.013,.61],[.9,.019,.83]]){
   const d=delay(time),deep=gain(),wet=gain()
   wave(rate).connect(deep);deep.connect(d.delayTime)
   chain(enter,d,wet,pan(side),leave)
   follow(deep.gain,a=>mix(.0012,.0046,a));follow(wet.gain,a=>mix(.24,.72,a))
  }
 }else if(kind===4){
  // Dotted eighths, from one side to the other.
  enter.connect(leave)
  const left=delay(beat*.75),right=delay(beat*.75),tone=filter('lowpass',2700),send=gain(),back=gain(),cross=gain()
  chain(enter,send,tone,left,pan(-.75),leave);left.connect(cross);cross.connect(right)
  chain(right,pan(.75),leave);right.connect(back);back.connect(tone)
  follow(send.gain,a=>mix(.22,.62,a));follow(back.gain,a=>mix(.3,.68,a));follow(cross.gain,a=>mix(.55,.86,a))
 }else if(kind===5){
  const dry=gain(),send=gain()
  chain(enter,dry,leave);enter.connect(send);send.connect(hall())
  follow(dry.gain,a=>1-.5*a);follow(send.gain,a=>mix(.2,.72,a))
 }else if(kind===6){
  const level=gain(),deep=gain(),smoothG=filter('lowpass',180,.7),gateWave=wave(2/beat,onBeat(beat/2,0))
  gateWave.type='square'
  gateWave.connect(smoothG);smoothG.connect(deep);deep.connect(level.gain)
  chain(enter,level,leave)
  follow(level.gain,a=>1-.48*a);follow(deep.gain,a=>.48*a)
 }else if(kind===8){
  const dry=gain(),drive=gain(),wet=gain(),clip=ac.createWaveShaper()
  clip.curve=driveCurve;clip.oversample='2x';nodes.push(clip)
  chain(enter,dry,leave)
  chain(enter,filter('highpass',108),drive,clip,filter('lowpass',6200),wet,leave)
  follow(dry.gain,a=>1-.45*a);follow(drive.gain,a=>1+9*a);follow(wet.gain,a=>.25*a)
 }else if(kind===9){
  const low=filter('lowpass',780,3.8),sweep=wave(2/beat,onBeat(beat/2,0)),depth=gain()
  chain(enter,low,leave);sweep.connect(depth);depth.connect(low.detune)
  follow(low.frequency,a=>mix(11000,520,sqrt(a)));follow(depth.gain,a=>a*3250)
 }else{
  const dry=gain(),wet=gain(),ap1=filter('allpass',520,2.4),ap2=filter('allpass',1450,2.4)
  const modLfo=wave(1/(beat*2)),phDepth=gain(),panNode=pan(0),panDepth=gain()
  modLfo.connect(phDepth);phDepth.connect(ap1.detune);phDepth.connect(ap2.detune)
  modLfo.connect(panDepth);panDepth.connect(panNode.pan)
  chain(enter,dry,panNode,leave);chain(enter,ap1,ap2,wet,panNode)
  follow(dry.gain,a=>mix(.85,.56,a));follow(wet.gain,a=>mix(.32,.68,a))
  follow(phDepth.gain,a=>mix(450,1550,a));follow(panDepth.gain,a=>mix(.25,.85,a))
 }
 return {enter,leave,nodes,waves,set(a,speed){
  for(const [p,f] of params)if(speed&&!bounce)p.setTargetAtTime(f(a),ac.currentTime,speed);else p.value=f(a)
 }}
}
// The whole rack for one calf. Turning an effect on or off swaps racks with a short crossfade.
function fxRack(ac,c,hall,origin,bounce,pan=0){
 const units=fxNames.map((_,i)=>i).filter(i=>c.fx>>i&1).map(i=>fxUnit(ac,i,hall,origin,bounce))
 const enter=ac.createGain(),leave=ac.createGain()
 let last=enter
 for(const u of units){last.connect(u.enter);last=u.leave}
 // Shimmer and Echo come out in stereo, and the calf's panner folds that together louder than mono.
 const even=ac.createGain();even.gain.value=c.fx&152?1/sqrt(2+2*cos((1-abs(pan))*PI/2)):1
 last.connect(even);even.connect(leave)
 for(const u of units)u.set(c.amount,0)
 return {enter,leave,set(a){for(const u of units)u.set(a,.04)},
  dispose(){for(const u of units){u.waves.forEach(o=>o.stop());u.nodes.forEach(n=>n.disconnect())}enter.disconnect();even.disconnect();leave.disconnect()}}
}
