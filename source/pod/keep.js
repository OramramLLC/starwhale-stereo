// KEEPING A POD
// What would be lost if the page closed now. Empty when there is nothing worth keeping.
function podCode(){
 const calves=staying()
 return calves.length||pen.length||song||tracks.length||grooveChoice>=6?writeCode({calves,pen,song,tracks,loop:loopOn,world:world()}):''
}
const world=()=>({root:tuning.root,mood:tuning.mood,place:wanted,groove:grooveChoice,backing:backingOn,...(customBpm!=null?{bpm:customBpm}:{}),...(customSwing!=null?{swing:customSwing}:{})})
// The last phrase is kept beside the code, so its calf still knows it after a reload.
const podExtras=()=>({last:cache,key:song?.key??null,world:world(),soloVoice,whaleHarm,soloOct,hookSet,soloSnap,soloFeel,pinnedHook:pinnedHook?{stars:pinnedHook.stars}:null})
function clearPod(){
 music?.part?.soloRelease(true,true)
 livePlay.active=false;livePlay.energy=0;livePlay.hoverStar=null;livePlay.pointers.clear();hookPulses.clear()
 strokes.clear();sessionPoints=[]
 orbitComet=null;lastTrace=[];pinnedHook=null
 if(edit)closeCalf()
 letGo()
 if(held!==null){held=null;gesture=null}
 if(draft)discard()
 silenceShow()
 for(const c of [...pod,...tracks])music?.part?.unseat(c)
 tracks=[];configureBacking(0,true)
 customBpm=null;customSwing=null
 if(song)music?.part?.unseat(song)
 trails=[];pod=[];pen=[];song=null;songLevel=null;hovered=null;notice=null;lastPhrase=null;tapChain=[];cache=[]
 surface.style.cursor=''
}
// Anything missing or unknown leaves that part of the world as it is.
function setWorld(w,opts={}){
 if(!w||typeof w!=='object')return
 if(Number.isInteger(w.root)&&moods[w.mood])setKey(w.root,w.mood)
 if(!opts.keepPlace&&places[w.place]){
  configureBacking(w.groove,w.backing)
  customBpm=w.bpm!=null?clamp(Math.round(w.bpm*2)/2,60,180):null
  customSwing=w.swing!=null?clamp(w.swing):null
  if(w.place===wanted)applyWorldGroove(wanted,true,{...opts,silent:true})
  else setPlace(w.place,{...opts,keepTempo:true})
 }
}
function restorePinnedHook(p){
 const pinStars=p?.stars
 if(Array.isArray(pinStars)&&pinStars.length>=2&&pinStars.length<=7&&pinStars.every(s=>Array.isArray(s)&&s.length>=3&&Number.isFinite(s[0])&&Number.isFinite(s[1])&&Number.isFinite(s[2])&&s[0]>=0&&s[0]<=1&&s[1]>=0&&s[1]<=1)){
  pinnedHook={stars:pinStars.map(([x,y,slot,kind])=>[clamp(x,.04,.96),clamp(y,.08,.82),clamp(slot),['anchor','bloom','comet','normal'].includes(kind)?kind:'normal'])}
  return true
 }
 return false
}
function loadPod(code,extras={},opts={}){
 const data=readCode(code)
 if(!data)return false
 clearPod()
 const t=now(),key=typeof extras.key==='string'?extras.key:'shared '+code
 cache=good(extras.last)?extras.last:[]
 data.calves.forEach((c,i)=>{
  const id=++calfSerial,kit=!!podVoices[c.voice]?.kit
  // Written songs travel without note lengths, which follow from the spacing.
  const phrase=c.custom?phrased(c.phrase,c.bars*16,kit||hasChords(c.phrase),!kit):c.phrase
  pod.push({...c,id,phrase,answer:c.answer??phrase,key:c.custom?'own '+id:data.song?.twin===i?key:'kept '+id,
   focus:0,ex:0,ey:0,cursor:music?.part?.time??0,born:t-100,from:[.5,.4],quiet:c.hushed?1:0,leaving:null,
   heard:[],debut:-1,busy:0,x:0,y:0,size:.2})
 })
 pen=(data.pen??[]).map(c=>{
  const id=++calfSerial,kit=!!podVoices[c.voice]?.kit,phrase=c.custom?phrased(c.phrase,c.bars*16,kit||hasChords(c.phrase),!kit):c.phrase
  return {...c,id,hushed:false,phrase,answer:c.answer??phrase,key:c.custom?'own '+id:'kept '+id}
 })
 for(const c of data.tracks??[]){
  const id=++calfSerial,kit=isKit(c),phrase=phrased(c.phrase,c.bars*16,kit||hasChords(c.phrase),!kit)
  tracks.push({...c,id,phrase,answer:phrase,key:'track '+id,focus:0,ex:0,ey:0,quiet:c.hushed?1:0,
   born:t-100,from:[.5,.8],cursor:music?.part?.time??0,leaving:null,heard:[],debut:-1,busy:0,x:0,y:0,size:.2})
 }
 if(data.song){
  const {twin,...s}=data.song
  song={...s,id:'song '+(++songSerial),key,from:music?.part?.nextBar??0,since:t-100,heard:[]}
  lastPhrase={key,memory:song.notes.map(n=>({...n})),keepsake:song.notes.map(n=>({...n})),spots:song.spots,bars:song.bars,cx:.5,cy:.4}
 }
 loopOn=data.loop
 if(Number.isInteger(extras.soloVoice)&&soloVoiceIds[extras.soloVoice]!=null)soloVoice=extras.soloVoice
 if(typeof extras.whaleHarm==='boolean')whaleHarm=extras.whaleHarm
 if(Number.isInteger(extras.soloOct))soloOct=clamp(extras.soloOct,-1,1)
 if(Number.isInteger(extras.hookSet))hookSet=((extras.hookSet%hookSets.length)+hookSets.length)%hookSets.length
 if(typeof extras.soloSnap==='boolean')soloSnap=extras.soloSnap
 if(Number.isInteger(extras.soloFeel)&&rhythmFeels[extras.soloFeel])soloFeel=extras.soloFeel
 restorePinnedHook(extras.pinnedHook)
 if(opts.keepPlace)configureBacking(data.world.groove,data.world.backing)
 setWorld(data.world,opts)
 if(opts.keepPlace&&music?.part&&downbeat!==null){
  for(const c of pod)c.cursor=music.part.time
  if(!paused)music.part.pump()
 }
 if(paused||reduced)render(now())
 change()
 return true
}
