const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const loops=require('../sounds/pack.cjs').loops()
const src=fs.readFileSync(path.join(__dirname,'../pod/recordings.js'),'utf8')
const {decodeLoop,stretchLoop,loopPlayer}=new Function('clamp',src+'\nreturn {decodeLoop,stretchLoop,loopPlayer}')(
 (x,min,max)=>Math.max(min,Math.min(max,x)))
const ac={createBuffer(n,size,sr){
 const channels=Array.from({length:n},()=>new Float32Array(size))
 return {duration:size/sr,getChannelData:i=>channels[i]}
}}
const prepare=loopPlayer(ac)
const expected=require('../sounds/loops.json')
const credits=fs.readFileSync(path.join(__dirname,'../../LICENSES.txt'),'utf8')
const creditRows=new Set(credits.split(/\r?\n/))
for(const {file,root,sha256} of require('../sounds/guitars.json').bridge){
 assert(creditRows.has([file,root,sha256].join(' | ')),file)
}
for(const name of ['guitars.pcm','loops.adpcm']){
 const bytes=fs.readFileSync(path.join(__dirname,'../sounds',name))
 const hash=require('node:crypto').createHash('sha256').update(bytes).digest('hex')
 assert(creditRows.has('source/sounds/'+name+' SHA-256 '+hash),name)
}
const backing=fs.readFileSync(path.join(__dirname,'../pod/backing.js'),'utf8')
const controls=new Function('recordedLoops',`
 const music=null
 let root,mood,bpm,restarts=0
 function change(){}
 function setKey(r,m){root=r;mood=m}
 function setTempo(t,opts){bpm=t;if(opts?.restart)restarts++}
 ${backing}
 return {selectBacking,configureBacking,setKey,setTempo,settings:()=>[root,mood,bpm,restarts]}
`)(loops)
assert.equal(new Set(loops.map(l=>l.title)).size,20)
for(const [i,c] of loops.entries()){
 const {start,source,sha256}=expected[i]
 assert(creditRows.has([c.title,c.artist,start,c.bars,c.bpm,source,sha256].join(' | ')),c.title)
 controls.selectBacking(i+6)
 assert.deepEqual(controls.settings(),[c.root,c.mood,c.bpm,i+1])
 controls.setKey(1,2);controls.setTempo(112.5)
 controls.selectBacking(i+6,false);controls.selectBacking(i+6,true)
 assert.deepEqual(controls.settings(),[1,2,112.5,i+1])
 controls.configureBacking(0,true);controls.configureBacking(i+6,true)
 assert.deepEqual(controls.settings(),[1,2,112.5,i+1])
 assert(c.bpm>=60&&c.bpm<=180&&[4,8].includes(c.bars))
 assert(c.root>=0&&c.root<12&&[0,1].includes(c.mood))
 const raw=decodeLoop(c.data)
 const native=prepare(c,c.root,240/c.bpm)
 for(const ch of [0,1]){
  assert.deepEqual(native.buffer.getChannelData(ch),raw[ch])
  assert(raw[ch].some(v=>Math.abs(v)>.05))
 }
 for(const [bpm,semi] of [[60,5],[180,-6],[112,0]]){
  const key=(c.root+semi+12)%12
  const hit=prepare(c,key,240/bpm)
  assert.equal(hit,prepare(c,key,240/bpm))
  assert(Math.abs(hit.rate-2**(semi/12))<.00001)
  assert(Math.abs(hit.buffer.duration/hit.rate-240*c.bars/bpm)<1e-8)
  for(const ch of [0,1])assert(hit.buffer.getChannelData(ch).every(Number.isFinite))
 }
}
// Time-stretch must not transpose the signal before playbackRate is applied.
const sine=Float32Array.from({length:64000},(_,i)=>Math.sin(2*Math.PI*440*i/32000))
for(const factor of [.41,.83,1.29,2.7]){
 const [x,y]=stretchLoop([sine,sine],Math.round(sine.length*factor))
 assert.deepEqual(x,y)
 const crossings=x.reduce((n,v,i)=>n+(v>0&&x[i-1]<=0),0)
 assert(Math.abs(crossings*32000/x.length-440)<3)
}
console.log('ok 20 stereo loops, source credits, tempo extremes and pitch independence')
