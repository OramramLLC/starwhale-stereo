// The backing shares the pod's bar clock. Each place has five arrangements
// (three core + two Pro), followed by a player-written rhythm section with three parts.
const ownMix=3
const grooveOrder=[0,1,2,4,5,3]
let grooveChoice=0,backingOn=true,tracks=[]
const useTracks=()=>grooveChoice===ownMix&&backingOn
const hasTracks=()=>useTracks()&&tracks.some(c=>!c.hushed&&c.phrase.length)
const trackDefaults=[15,8,7]
function configureBacking(choice,on){
 grooveChoice=Number.isInteger(choice)&&choice>=0&&(choice<=5||recordedLoops[choice-6])?choice:0
 backingOn=on!==false
 music?.part?.mixBacking()
}
function selectBacking(choice,on=true){
 if(on!==false&&choice!==grooveChoice&&typeof canUseGroove==='function'&&!canUseGroove(wanted,choice))return false
 // Only a new selection adopts the recording's defaults. Restoring a pod
 // and muting/unmuting must keep the player's edits.
 const clip=on!==false&&choice!==grooveChoice&&Number.isInteger(choice)&&choice>=6&&recordedLoops[choice-6]
 if(clip){
  // Launch once on the new downbeat, even for two tracks with the same BPM.
  // Mixing into the previous clock first would briefly play in the old key.
  grooveChoice=choice;backingOn=true
  setKey(clip.root,clip.mood,{silent:true})
  setTempo(clip.bpm,{restart:true,silent:true})
 }else configureBacking(choice,on)
 change()
 return true
}
function editTrack(slot){
 if(draft||!Number.isInteger(slot)||slot<0||slot>=3)return
 let c=tracks.find(q=>q.slot===slot)
 if(!c){
  const voice=trackDefaults[slot],id=++calfSerial
  c={slot,id,key:'track '+id,voice,custom:true,place:[3,5,2][slot],bars:1,phrase:[],answer:[],
   home:0,octave:0,shift:0,tone:.5,...plain,hushed:false,leaving:null,heard:[],cursor:0,
   focus:0,ex:0,ey:0,quiet:0,born:now()-100,from:[.5,.8],debut:-1,busy:0,x:0,y:0,size:.2}
  tuneVoice(c,voice);tracks.push(c)
 }
 configureBacking(ownMix,true)
 openCalf(c)
}
function trackInfo(){
 return trackDefaults.map((v,slot)=>{
  const c=tracks.find(q=>q.slot===slot)
  return {name:podVoices[c?.voice??v].name,notes:c?.phrase.length??0,hushed:!!c?.hushed}
 })
}
