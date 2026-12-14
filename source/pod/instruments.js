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
