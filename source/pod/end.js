if(!options.testing){
 openFirst()
 render(0);start=previous=performance.now()
 raf=requestAnimationFrame(tick)
 new ResizeObserver(()=>{if(paused||reduced)render(now())}).observe(surface)
 surface.addEventListener('contextlost',e=>e.preventDefault())
 surface.addEventListener('contextrestored',()=>{
  if(typeof resetScenes==='function')resetScenes()
  render(now())
 })
 let resume=false
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   if(!paused){resume=true;pause(true)}
   else if(music?.ac?.state==='running')music?.suspendSoon?.()
  }else{
   if(resume){resume=false;pause(false)}
   else{
    if(!paused&&music?.ac&&music.ac.state!=='running')music?.resumeSmooth?.()
    render(now())
   }
   if(!paused&&music?.ac&&music.ac.state!=='running')armAudioRecovery?.()
  }
 })
 if(typeof window!=='undefined')window.addEventListener('pagehide',()=>{if(!paused){resume=true;pause(true)}})
}
return {play,key,keyUp,setShift,setOctKey,render,mute,pause,restore,offline,silenceShow,transport,submit,undo,status,unlock(){listen()},
 get last(){return cache},get pending(){return stepNotes()},get playing(){return autoEnd>0},
 get started(){return downbeat!==null},get paused(){return paused},get muted(){return silent},
 get hint(){return hint()},get choir(){return choir()},
 // Calves are also buttons, for anyone playing from the keyboard.
 get pod(){return staying().map(c=>{const [x,y,k]=toPage(c);return {id:c.id,hushed:c.hushed,voice:podVoices[c.voice].name,tint:podVoices[c.voice].tint,notes:c.phrase.length,bars:c.bars,custom:c.custom,x,y,w:max(44,1180*k),h:max(44,520*k)}})},
 get pen(){return pen.map(c=>({id:c.id,voice:podVoices[c.voice].name,tint:podVoices[c.voice].tint,notes:c.phrase.length,bars:c.bars,custom:c.custom}))},
 get podMax(){return podLimit()},get penMax(){return penLimit()},get libMax(){return tierLimits().libMax},
 get tier(){return tierState()},setProPreview,isVoicePro,canUseVoice,isPlacePro,canUsePlace,isGroovePro,canUseGroove,
 auditionVoice,
 get canKeep(){return !!(lastPhrase||song)},
 addCalf:addBlankCalf,
 addDrumCalf,
 keepMelody:keepPhraseCalf,
 park(id){const c=staying().find(q=>q.id===id);if(c)parkCalf(c)},
 unpark(id){unparkCalf(id)},
 removePen(id){removePenCalf(id)},
 hush(id){const c=staying().find(q=>q.id===id)??tracks.find(q=>q.id===id);if(c)hush(c)},
 sendHome(id){sendHome(staying().find(q=>q.id===id))},
 // The whale's loop, live soloist controls, and the calf whose song is open.
 get looping(){return loopOn},get song(){return !!song},loop(value){setLoop(value)},
 soloVoices:soloVoiceIds.map(i=>({id:i,name:podVoices[i].name,cat:podVoices[i].cat,pro:!!podVoices[i].pro,tint:podVoices[i].tint})),
 get soloVoice(){return soloVoice},setSoloVoice,
 get whaleHarm(){return whaleHarm},setWhaleHarm,
 hookSets:hookSets.map(h=>h.name),
 get hookSet(){return hookSet},setHookSet,
 rhythmFeels:rhythmFeels.map(f=>({name:f.name,label:f.label})),
 get soloFeel(){return soloFeel},setSoloFeel,
 get hasPinnedHook(){return !!pinnedHook},togglePinHook,unpinHook,restorePinnedHook,
 get orbiting(){return !!orbitComet},toggleOrbit,stopOrbit,
 get canPinOrOrbit(){return lastTrace.length>=2},
 get soloSnap(){return soloSnap},setSoloSnap,
 get soloOct(){return soloOct},setSoloOct,
 chord(){triggerChord(livePlay.active?livePlay.pitch:livePlay.hover?livePlay.hpitch:7,livePlay.active?livePlay.x:livePlay.hover?livePlay.hx:.5,livePlay.hoverStar?.hookIdx??-1)},
 voices:podVoices.map(v=>({name:v.name,cat:v.cat,pro:!!v.pro,tint:v.tint,kit:!!v.kit,detail:v.detail})),
 voiceCategories,
 write(id){openCalf(staying().find(q=>q.id===id))},done(){closeCalf()},
 stage(top,bottom){stage[0]=top;stage[1]=bottom;if(edit)refresh()},
 get studio(){
  if(!edit)return null
  const c=edit.calf,k=edit.cursor,kit=isKit(c),poly=kit||hasChords(c.phrase),s=snap(c)
  const subName=k?(['',', thirty-second',', sixteenth',', dotted sixteenth',' and a half',', half + thirty-second',', last sixteenth',', last thirty-second'][Math.round((k.j%4)*2)]??''):''
  return {id:c.id,slot:c.slot,index:staying().indexOf(c)+1,voice:c.voice,isKit:kit,grid:edit.grid,page:min(edit.page,pageCount(c)-1),pages:pageCount(c),octave:c.octave,tone:c.tone,fx:c.fx,amount:c.amount,bars:c.bars,hushed:c.hushed,
   notes:c.phrase.length,undo:edit.history.length>0&&!edit.act,
   cursor:k?`${strokeName(c,k.p)}, beat ${floor(k.j%16/4)+1}${subName}${c.bars>1?', bar '+(floor(k.j/16)+1):''}${c.phrase.some(n=>poly?(abs(n.j-k.j)<s*.9&&n.p===k.p):(n.j>=k.j&&n.j<k.j+s&&n.p===k.p))?', star':''}`:''}
 },
 // Saving and sharing.
 get code(){return podCode()},get extras(){return podExtras()},load:loadPod,findCode,
 clear(){clearPod();render(now());change()},say(text,seconds){announce(text,seconds);change()},
 // Where the pod is.
 recordings:recordedLoops.map(({title,artist,bpm,root,mood,bars},i)=>({
  title,artist,bpm,root,mood,bars,choice:i+6,key:rootNames[root][0]+' '+moods[mood].name.toLowerCase()
 })),
 places:places.map(p=>p.name),get placeMeta(){return places.map((p,i)=>{
  const v=variants[p.style]
  const byChoice={0:p.grooveName,1:v[0].name,2:v[1].name,4:v[2].name,5:v[3].name,3:'My track'}
  const grooveItems=grooveOrder.map(choice=>({choice,name:byChoice[choice],pro:isGroovePro(i,choice)}))
  const grooves=grooveItems.map(g=>g.name)
  const activeName=i===wanted?(backingOn?byChoice[grooveChoice]??recordedLoops[grooveChoice-6]?.title:'Backing off'):p.grooveName
  return {name:p.name,pro:!!p.pro,defaultBpm:p.bpm,bpm:i===wanted?activeBpm():p.bpm,grooves,grooveItems,groove:activeName}
 })},grooveOrder,placeThumb:drawPlaceThumb,
 get tempo(){return {bpm:activeBpm(),defaultBpm:defaultBpm(),custom:customBpm!=null,swing:customSwing!=null?customSwing:defaultSwingPct(),defaultSwing:defaultSwingPct(),customSwing:customSwing!=null}},
 setTempo,setSwing,selectBacking,editTrack,get tracks(){return trackInfo()},setPlace,get place(){return wanted},get painting(){return !!painting},setWorld,
 get world(){return world()},
 // The key, the mood, and what can sit on a calf.
 effects:fxNames.map((name,i)=>({name,note:fxNotes[i]})),setFx,setAmount,setKey,
 fxPresets:fxPresets.map(p=>p.name),fxMasks:fxPresets.map(p=>p.fx),applyFxPreset,
 drumPresets:drumPresets.map(p=>p.name),applyDrumPreset,
 setStudioGrid,setStudioPage,
 moods:moods.map(m=>m.name),roots(mood){return rootNames.map((_,i)=>noteNames(i,mood)[0])},
 get tuning(){return {root:tuning.root,mood:tuning.mood,name:keyName(),notes:tuning.names}},
 setVoice,setOctave,setTone,setBars,undoSong,clearSong,cursor:studioCursor,toggle:studioToggle,
 audioStream(){listen();return music?.stream?.()??null},
 setWatermark,
 hookCoords(t=current){return getActiveHooks(t).map(h=>({label:h.label,tint:h.tint,stars:h.stars.map(s=>({x:s.x,y:s.y,slot:s.slot,kind:s.kind,deg:s.deg}))}))},
 get drawing(){return (typeof strokes!=='undefined'&&[...strokes.values()].some(g=>g.drawn))||!!gesture?.drawn}, get count(){return draft?.stepped?draft.points.length:0}}
}
