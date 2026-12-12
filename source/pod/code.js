// THE POD CODE
// A whole pod fits in a short string of letters and digits, so a link can carry the song itself.
// Codes may come from anyone. Reading one either gives a pod that is valid in every detail, or null.
const codeDigits='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',codeVersion=4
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
function writeCode({calves,pen=[],song,loop,world}){
 let v=1n
 const put=(n,bits)=>{
  if(!Number.isInteger(n)||n<0||n>=2**bits)throw new RangeError('pod code '+n+' in '+bits)
  v=v<<BigInt(bits)|BigInt(n)
 }
 const hasFine=calves.some(needsFine)||pen.some(needsFine),ver=hasFine?codeVersion:pen.length?3:2
 const tune=(list,lengths)=>{put(list.length,7);for(const n of list){put(n.j,6);put(n.p,4);if(lengths)put(clamp(n.d,1,8)-1,3)}}
 const fineTune=list=>{
  const notes=list.slice(0,255);put(notes.length,8)
  for(const n of notes){put(Math.round(n.j*2),7);put(n.p,4)}
 }
 const putCalf=(c,placeVal)=>{
  const fine=hasFine&&needsFine(c)
  put(c.custom?1:0,1);if(hasFine)put(fine?1:0,1)
  put(barSizes.indexOf(c.bars),2);put(c.voice,5);put(c.shift/12+4,3);put(c.octave+1,2)
  put(Math.round(c.tone*50),6);put(c.hushed?1:0,1);put(placeVal,3);put(c.home,3)
  put(c.fx,8);put(Math.round(c.amount*20),5)
  if(fine)fineTune(c.phrase);else{tune(c.phrase,!c.custom);if(!c.custom)tune(c.answer,true)}
 }
 put(ver,4);put(loop?1:0,1)
 put(world.root,4);put(world.mood,3);put(world.place,4);put(calves.length,3)
 for(const c of calves)putCalf(c,c.place)
 put(song?1:0,1)
 if(song){
  // Which calf trades lines with the whale, if it is still here and still sings that tune.
  put(calves.findIndex(c=>!c.custom&&c.key===song.key)+1,3)
  put(barSizes.indexOf(song.bars),2);put(song.home,3);tune(song.notes,true)
  for(const [x,y] of song.spots){put(Math.round(clamp(x)*127),7);put(Math.round(clamp(y)*127),7)}
 }
 if(ver>=3){
  put(pen.length,4)
  for(const c of pen)putCalf({...c,hushed:false},0)
 }
 let text=''
 for(;v>0n;v/=62n)text=codeDigits[Number(v%62n)]+text
 return text+codeCheck(text)
}
function readCode(code){
 if(typeof code!=='string'||!/^[0-9A-Za-z]{5,6400}$/.test(code)||codeCheck(code.slice(0,-3))!==code.slice(-3))return null
 let v=0n
 for(const ch of code.slice(0,-3))v=v*62n+BigInt(codeDigits.indexOf(ch))
 const bits=v.toString(2).slice(1)
 let at=0
 const fail=()=>{throw new RangeError('not a pod')}
 const get=n=>{if(at+n>bits.length)fail();const x=parseInt(bits.slice(at,at+n),2);at+=n;return x}
 const under=(x,limit)=>x<limit?x:fail()
 const tune=(limit,lengths,least)=>{
  const list=Array.from({length:get(7)},()=>({j:get(6),p:get(4),...(lengths?{d:get(3)+1}:{})}))
  if(list.length<least||list.some((n,i)=>n.j>=limit||(i&&n.j<=list[i-1].j)))fail()
  return list
 }
 const fineTune=limit=>{
  const list=Array.from({length:get(8)},()=>({j:get(7)/2,p:get(4),d:1}))
  if(list.some((n,i)=>n.j>=limit||(i&&(n.j<list[i-1].j||(n.j===list[i-1].j&&n.p<=list[i-1].p)))))fail()
  return list
 }
 const readCalf=(first,ver)=>{
  const custom=get(1)===1,fine=ver>=4&&get(1)===1
  const bars=barSizes[under(get(2),3)],voice=under(get(first?4:5),podVoices.length)
  const shift=12*(get(3)-4),octave=under(get(2),3)-1,tone=under(get(6),51)/50
  const hushed=get(1)===1,place=under(get(3),6),home=get(3)
  const fx=first?0:under(get(8),2**fxNames.length),amount=first?.5:under(get(5),21)/20
  if(fine&&!custom)fail()
  const phrase=fine?fineTune(bars*16):tune(custom?bars*16:64,!custom,custom?0:1),answer=custom?null:tune(64,true,1)
  return {custom,bars,voice,shift,octave,tone,hushed,place,home,fx,amount,phrase,answer}
 }
 try{
  const version=get(4),first=version===1
  if(!first&&version!==2&&version!==3&&version!==codeVersion)return null
  const loop=get(1)===1,calves=[]
  const world=first?{...firstWorld}:{root:under(get(4),12),mood:under(get(3),moods.length),place:under(get(4),places.length)}
  for(let k=under(get(3),7);k>0;k--){
   const c=readCalf(first,version)
   if(calves.some(q=>q.place===c.place))fail()
   calves.push(c)
  }
  let song=null
  if(get(1)){
   const twin=under(get(3),calves.length+1)-1,bars=barSizes[under(get(2),3)],home=get(3),notes=tune(64,true,1)
   song={twin,bars,home,notes,spots:notes.map(()=>[get(7)/127,get(7)/127])}
  }
  const pen=[]
  if(version>=3){
   for(let k=under(get(4),13);k>0;k--)pen.push(readCalf(false,version))
  }
  return at===bits.length?{loop,world,calves,pen,song}:null
 }catch{return null}
}
// Finds a code in a link, or in a message with a link somewhere in it.
const findCode=text=>String(text).match(/\bpod-([0-9A-Za-z]{5,6400})/)?.[1]??null
