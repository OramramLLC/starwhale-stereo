const choir=()=>!stepNotes().length&&((backingOn&&grooveChoice>=6)||hasTracks()||looping()||staying().some(c=>!c.hushed&&c.phrase.length))
async function offline(rate=44100){
 // What you hear is what you keep: the awake calves, or a single phrase if there are none.
 fixedVoice=stepNotes().length?null:lastVoice
 const result=choir()?{score:[],end:podSongBars*bar+2.7,limit:podSongBars*bar,show:false}
  :scoreAt(0,stepNotes().length?stepNotes():cache)
 fixedVoice=null
 let ac=new OfflineAudioContext(2,Math.round(rate*result.end),rate)
 const m=studio(ac,true)
 programAudio(m,result,0)
 for(let i=1;i*bar<result.end-.05;i++){
  ac.suspend(i*bar).then(()=>{m.part.pump();return ac.resume()})
 }
 return await ac.startRendering()
}
