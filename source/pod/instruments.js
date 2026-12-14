// Versilian Community Sample Library, CC0. Source details in sounds/README.md.
// Raw PCM keeps a first strike synchronous, even on a phone in airplane mode.
const takes=/* VCSL */{}
function instruments(ac){
 const buffers=new Map(),mobile=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches
 function buffer(take){
  if(buffers.has(take)){
   const hit=buffers.get(take)
   if(mobile){buffers.delete(take);buffers.set(take,hit)}
   return hit
  }
  const bytes=atob(take.pcm),buf=ac.createBuffer(1,bytes.length/2,take.rate)
  const wave=buf.getChannelData(0)
  for(let i=0,j=0;i<wave.length;i++,j+=2){
   const word=bytes.charCodeAt(j)|(bytes.charCodeAt(j+1)<<8)
   wave[i]=(word>=32768?word-65536:word)/32768
  }
  buffers.set(take,buf)
  if(mobile&&buffers.size>96){buffers.delete(buffers.keys().next().value)}
  return buf
 }
 function pitched(name,midi){
  const notes=takes[name]
  let take=notes[0]
  for(const n of notes)if(abs(n.root-midi)<abs(take.root-midi))take=n
  return {buf:buffer(take),base:take.root}
 }
 // Each player alternates their own takes. A shaker in the backing track
 // never advances the counter of a player's shaker.
 function strike(name,part){
  const variants=takes[name],i=part[name]??0
  part[name]=(i+1)%variants.length
  return buffer(variants[i])
 }
 return {pitched,strike}
}

// Shape the sampled string before the player's envelope so releases damp the amp.
const ampCurves=Object.fromEntries([['blues',6],['heavy',22],['lead',13]].map(([id,drive])=>
 [id,Float32Array.from({length:2049},(_,i)=>.67*Math.tanh(drive*(i/1024-1)))]))
function connectInstrument(ac,src,dest,amp,t,end){
 if(!amp||amp==='clean'){src.connect(dest);return}
 const heavy=amp==='heavy',lead=amp==='lead'
 const pre=ac.createBiquadFilter(),drive=ac.createWaveShaper(),mid=ac.createBiquadFilter(),cab=ac.createBiquadFilter()
 pre.type='highpass';pre.frequency.value=heavy?85:lead?155:80
 drive.curve=ampCurves[amp];drive.oversample='2x'
 mid.type='peaking';mid.frequency.value=heavy?610:lead?1350:890
 mid.Q.value=.8;mid.gain.value=heavy?-5:lead?3:2
 cab.type='lowpass';cab.frequency.value=heavy?4400:lead?3200:4750;cab.Q.value=.45
 src.connect(pre);pre.connect(drive);drive.connect(mid);mid.connect(cab)
 if(heavy){
  const mute=ac.createGain()
  // A second string a fifth above the root drives the amp with it.
  const fifth=ac.createBufferSource(),level=ac.createGain()
  fifth.buffer=src.buffer;fifth.playbackRate.value=src.playbackRate.value*1.4983
  level.gain.value=.68;fifth.connect(level);level.connect(pre)
  fifth.start(t+.007);fifth.stop(Math.min(end,t+.8))
  mute.gain.setValueAtTime(1,t);mute.gain.setValueAtTime(.95,t+.085)
  mute.gain.exponentialRampToValueAtTime(.002,t+.81)
  cab.frequency.setTargetAtTime(1600,t+.075,.14)
  cab.connect(mute);mute.connect(dest)
 }else cab.connect(dest)
 if(lead){
  const vibrato=ac.createOscillator(),depth=ac.createGain()
  vibrato.frequency.value=5.35
  depth.gain.setValueAtTime(0,t);depth.gain.setTargetAtTime(18,t+.19,.12)
  vibrato.connect(depth);depth.connect(src.detune);vibrato.start(t);vibrato.stop(end)
 }
}

// An open hat rings until the pedal closes. Scope the pedal to one player,
// and fade over a few milliseconds to avoid cutting a waveform mid-cycle.
function hatPedal(seat,articulation,src,g,t){
 const old=seat.ringing
 if(old&&old.t<=t){
  old.g.gain.setTargetAtTime(0,t,.004)
  old.src.stop(t+.026)
  seat.ringing=null
 }
 if(articulation.startsWith('open'))seat.ringing={src,g,t}
}
