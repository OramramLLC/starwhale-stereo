// THE POD CODE
// A whole pod fits in a short string of letters and digits, so a link can carry the song itself.
// Codes may come from anyone. Reading one either gives a pod that is valid in every detail, or null.
const codeDigits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',codeVersion=7
// The first links held only the calves and the song. They open in the key and place they were made in.
const firstWorld={root:2,mood:0,place:0}
const barSizes=[1,2,4]
function codeCheck(text){
 let h=2166136261
 for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0
 h=(h^h>>>15)>>>0
 let out=''
 for(let i=0;i<3;i++){out+=codeDigits[h%62];h=floor(h/62)}
 return out
}
const needsFine=c=>!!(c.custom&&c.phrase.some((n,i)=>(n.j%1)||(i&&n.j<=c.phrase[i-1].j)))
function writeCode({calves,pen=[],song,loop,world,tracks=[]}){
 let v=1n
 const put=(n,bits)=>{
  if(!Number.isInteger(n)||n<0||n>=2**bits)throw new RangeError('pod code '+n+' in '+bits)
  v=v<<BigInt(bits)|BigInt(n)
 }
 const all=[...calves,...pen,...tracks]
 const fractional=list=>list?.some(n=>n.j%1||n.d%1)
 const needsV6=world.place>=7||(world.groove??0)>=4||world.bpm!=null||world.swing!=null||
  calves.length>6||pen.length>12||all.some(c=>c.voice>=24||c.place>=6)
 const expanded=world.groove||world.backing===false||tracks.length||fractional(song?.notes)||
  all.some(c=>c.fx>255||c.phrase.length>255||(!c.custom&&(fractional(c.phrase)||fractional(c.answer))))
 const needsV7=world.groove>=6||all.some(c=>c.voice>=45)||world.bpm%1
 const ver=needsV7?7:needsV6?6:expanded?5:all.some(needsFine)?4:pen.length?3:2,hasFine=ver>=4
 const unit=ver>=5?2:1
 const tune=(list,lengths)=>{
  put(list.length,7)
  for(const n of list){put(n.j*unit,ver>=5?7:6);put(n.p,4);if(lengths)put(clamp(n.d*unit,1,8*unit)-1,ver>=5?4:3)}
 }
 const fineTune=(notes,bars)=>{
  // A filled 32nd-note kit can exceed 255 hits. Use a bit per cell for dense patterns.
  const dense=ver>=5&&notes.length*11>bars*512
  if(ver>=5)put(dense?1:0,1)
  if(dense){
   const cells=new Uint8Array(bars*512)
   for(const n of notes)cells[Math.round(n.j*2)*16+n.p]=1
   for(const cell of cells)put(cell,1)
  }else{
   put(notes.length,8)
   for(const n of notes){put(Math.round(n.j*2),7);put(n.p,4)}
  }
 }
 const putCalf=(c,placeVal)=>{
  const fine=hasFine&&needsFine(c)
  put(c.custom?1:0,1);if(hasFine)put(fine?1:0,1)
  put(barSizes.indexOf(c.bars),2);put(c.voice,ver>=6?6:5);put(c.shift/12+4,3);put(c.octave+1,2)
  put(Math.round(c.tone*50),6);put(c.hushed?1:0,1);put(placeVal,ver>=6?4:3);put(c.home,3)
  put(c.fx,ver>=5?10:8);put(Math.round(c.amount*20),5)
  if(fine)fineTune(c.phrase,c.bars);else{tune(c.phrase,!c.custom);if(!c.custom)tune(c.answer,true)}
 }
 put(ver,4);put(loop?1:0,1)
 put(world.root,4);put(world.mood,3);put(world.place,ver>=6?5:4);put(calves.length,ver>=6?4:3)
 for(const c of calves)putCalf(c,c.place)
 put(song?1:0,1)
 if(song){
  // Which calf trades lines with the whale, if it is still here and still sings that tune.
  put(calves.findIndex(c=>!c.custom&&c.key===song.key)+1,ver>=6?4:3)
  put(barSizes.indexOf(song.bars),2);put(song.home,3);tune(song.notes,true)
  for(const [x,y] of song.spots){put(Math.round(clamp(x)*127),7);put(Math.round(clamp(y)*127),7)}
 }
 if(ver>=3){
  put(pen.length,ver>=6?5:4)
  for(const c of pen)putCalf({...c,hushed:false},0)
 }
 if(ver>=5){
  put(world.groove??0,ver>=7?5:ver>=6?3:2);put(world.backing===false?0:1,1)
  for(let i=0;i<3;i++){
   const track=tracks.find(c=>c.slot===i)
   put(track?1:0,1);if(track)putCalf(track,track.place)
  }
 }
 if(ver>=6){
  const hasBpm=world.bpm!=null
  put(hasBpm?1:0,1)
  if(hasBpm)put(ver>=7?clamp(Math.round(world.bpm*2),120,360)-120:clamp(Math.round(world.bpm),60,200)-40,8)
  const hasSwing=world.swing!=null
  put(hasSwing?1:0,1)
  if(hasSwing)put(Math.round(clamp(world.swing)*20),5)
 }
 let text=''
 for(;v>0n;v/=62n)text=codeDigits[Number(v%62n)]+text
 return text+codeCheck(text)
}
function readCode(code){
 if(typeof code!=='string'||!/^[0-9A-Za-z]{5,24576}$/.test(code)||codeCheck(code.slice(0,-3))!==code.slice(-3))return null
 let v=0n
 for(const ch of code.slice(0,-3))v=v*62n+BigInt(codeDigits.indexOf(ch))
 const bits=v.toString(2).slice(1)
 let at=0
 const fail=()=>{throw new RangeError('not a pod')}
 const get=n=>{if(at+n>bits.length)fail();const x=parseInt(bits.slice(at,at+n),2);at+=n;return x}
 const under=(x,limit)=>x<limit?x:fail()
 if(bits.length<4)return null
 const version=get(4)
 const unit=version>=5?2:1
 const tune=(limit,lengths,least)=>{
  const list=Array.from({length:get(7)},()=>({j:get(version>=5?7:6)/unit,p:get(4),...(lengths?{d:(get(version>=5?4:3)+1)/unit}:{})}))
  if(list.length<least||list.some((n,i)=>n.j>=limit||(i&&n.j<=list[i-1].j)))fail()
  return list
 }
 const fineTune=limit=>{
  if(version>=5&&get(1)){
   const list=[]
   for(let j=0;j<limit;j+=.5)for(let p=0;p<16;p++)if(get(1))list.push({j,p,d:1})
   return list
  }
  const list=Array.from({length:get(8)},()=>({j:get(7)/2,p:get(4),d:1}))
  if(list.some((n,i)=>n.j>=limit||(i&&(n.j<list[i-1].j||(n.j===list[i-1].j&&n.p<=list[i-1].p)))))fail()
  return list
 }
 const readCalf=(first,ver)=>{
  const custom=get(1)===1,fine=ver>=4&&get(1)===1
  const bars=barSizes[under(get(2),3)],voice=under(get(first?4:ver>=6?6:5),ver>=7?podVoices.length:Math.min(45,podVoices.length))
  const shift=12*(get(3)-4),octave=under(get(2),3)-1,tone=under(get(6),51)/50
  const hushed=get(1)===1,place=under(get(ver>=6?4:3),ver>=6?10:6),home=get(3)
  const fx=first?0:under(get(ver>=5?10:8),2**fxNames.length),amount=first?.5:under(get(5),21)/20
  if(fine&&!custom)fail()
  const phrase=fine?fineTune(bars*16):tune(custom?bars*16:64,!custom,custom?0:1),answer=custom?null:tune(64,true,1)
  return {custom,bars,voice,shift,octave,tone,hushed,place,home,fx,amount,phrase,answer}
 }
 try{
  const first=version===1
  if(version<1||version>codeVersion)return null
  const loop=get(1)===1,calves=[]
  const world=first?{...firstWorld}:{root:under(get(4),12),mood:under(get(3),moods.length),place:under(get(version>=6?5:4),places.length)}
  for(let k=under(get(version>=6?4:3),version>=6?11:7);k>0;k--){
   const c=readCalf(first,version)
   if(calves.some(q=>q.place===c.place))fail()
   calves.push(c)
  }
  let song=null
  if(get(1)){
   const twin=under(get(version>=6?4:3),calves.length+1)-1,bars=barSizes[under(get(2),3)],home=get(3),notes=tune(64,true,1)
   song={twin,bars,home,notes,spots:notes.map(()=>[get(7)/127,get(7)/127])}
  }
  const pen=[]
  if(version>=3){
   for(let k=under(get(version>=6?5:4),version>=6?25:13);k>0;k--)pen.push(readCalf(false,version))
  }
  const tracks=[]
  if(version>=5){
   world.groove=under(get(version>=7?5:version>=6?3:2),version>=7?26:version>=6?6:4);world.backing=!!get(1)
   for(let slot=0;slot<3;slot++)if(get(1)){
    const track=readCalf(false,version)
    if(!track.custom)fail()
    tracks.push({...track,slot})
   }
  }
  if(version>=6){
   if(get(1)){const bpm=version>=7?get(8)/2+60:get(8)+40;if(bpm<60||bpm>(version>=7?180:200))fail();world.bpm=bpm}
   if(get(1))world.swing=under(get(5),21)/20
  }
  return at===bits.length?{loop,world,calves,pen,song,...(version>=5?{tracks}:{})}:null
 }catch{return null}
}
// Finds a code in a link, or in a message with a link somewhere in it.
const findCode=text=>String(text).match(/\bpod-([0-9A-Za-z]{5,24576})/)?.[1]??null
