// Slots 6..25 are stable pod IDs. Decode only the selected stereo take.
const recordedLoops=/* RECORDINGS */[]
const loopRate=32000
const imaSteps=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,
 66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,
 449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,
 2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,
 9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767]
const imaDelta=[-1,-1,-1,-1,2,4,6,8]
function decodeLoop(data){
 const bytes=atob(data)
 return [0,1].map(ch=>{
  let index=0,value=0
  const wave=new Float32Array(bytes.length)
  for(let i=0;i<wave.length;i++){
   const byte=bytes.charCodeAt((ch*wave.length+i)>>1),code=i%2?byte&15:byte>>4
   const s=imaSteps[index]
   const d=(s>>3)+(code&4?s:0)+(code&2?s>>1:0)+(code&1?s>>2:0)
   value=clamp(value+(code&8?-d:d),-32768,32767)
   index=clamp(index+imaDelta[code&7],0,88)
   wave[i]=value/32768
  }
  return wave
 })
}

// Waveform-similarity overlap-add. Copy audio at its native pitch, choosing
// correlated overlaps near the absolute beat grid so timing cannot drift.
// Both channels use the same splice. Pad circularly to cover the loop seam.
function stretchLoop(waves,length){
 const size=waves[0].length
 if(Math.abs(size-length)<=1)return waves
 const overlap=512,hop=1024,search=352,pad=hop*2+search
 const input=waves.map(w=>{
  const p=new Float32Array(size+pad*2)
  p.set(w.subarray(size-pad));p.set(w,pad);p.set(w.subarray(0,pad),pad+size)
  return p
 })
 const output=waves.map(()=>new Float32Array(length+overlap))
 const window=Float32Array.from({length:overlap},(_,i)=>.5-.5*Math.cos(Math.PI*i/overlap))
 const count=Math.round(length/hop)
 let prev=pad
 for(let k=0;k<count;k++){
  const at=Math.round(length*k/count),span=Math.round(length*(k+1)/count)-at
  const center=pad+Math.round(size*k/count)
  let offset=center,best=-Infinity
  if(k){
   const match=lag=>{
    const p=center+lag,x=input[0]
    let dot=0,power=1e-8
    for(let j=0;j<overlap;j+=8){
     const a=x[prev+j],b=x[p+j]
     dot+=a*b;power+=a*a+b*b
    }
    const score=2*dot/power-.08*(lag/search)**2
    if(score>best){best=score;offset=p}
   }
   for(let lag=-search;lag<=search;lag+=8)match(lag)
   const pick=offset-center
   for(let lag=pick-7;lag<=pick+7;lag++)match(lag)
  }
  for(let c=0;c<2;c++){
   const x=input[c],y=output[c]
   if(k)for(let j=0;j<overlap;j++)y[at+j]=x[prev+j]+window[j]*(x[offset+j]-x[prev+j])
   const skip=k?overlap:0
   y.set(x.subarray(offset+skip,offset+span),at+skip)
  }
  prev=offset+span
 }
 for(let c=0;c<2;c++){
  const y=output[c]
  for(let i=0;i<overlap;i++)y[i]=input[c][prev+i]*(1-window[i])+y[i]*window[i]
 }
 return output.map(y=>y.subarray(0,length))
}

function loopPlayer(ac){
 let take,decoded,prepared
 return function(clip,root,barSeconds){
  if(clip!==take){
   decoded=decodeLoop(clip.data);take=clip;prepared=null
  }
  if(prepared?.root===root&&prepared.barSeconds===barSeconds)return prepared
  // Resampling shifts pitch. Stretch by the inverse time change first.
  const ratio=2**(((root-clip.root+18)%12-6)/12)
  const seconds=barSeconds*clip.bars
  const channels=stretchLoop(decoded,Math.round(seconds*ratio*loopRate))
  const buffer=ac.createBuffer(2,channels[0].length,loopRate)
  channels.forEach((x,c)=>buffer.getChannelData(c).set(x))
  prepared={buffer,rate:buffer.duration/seconds,root,barSeconds}
  return prepared
 }
}
