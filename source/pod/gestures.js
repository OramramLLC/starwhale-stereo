// Wait until pointer-up to distinguish tapping from drawing. The first note
// sounds on pointer-down in either case, without waiting on a double-click timer.
let keyTimeout=0,touch=null
const holdTime=480
function letGo(){
 if(touch){clearTimeout(touch.timer);touch=null}
}
function haptic(kind='normal'){
 if(typeof navigator==='undefined'||typeof navigator.vibrate!=='function')return
 try{navigator.vibrate(kind==='bloom'?[10,24,10]:kind==='anchor'?16:kind==='comet'?[8,18,6]:8)}catch{}
}
function press(ev){
 if(held!==null||touch||(ev.button!==0&&ev.button!==2)||ev.isPrimary===false)return
 ev.preventDefault()
 listen()
 if(edit){if(ev.button===0)studioPress(ev);return}
 // With no stars waiting, hold a calf to open its song. Tapping or dragging starts a solo phrase.
 const [px,py]=pos(ev),hitRadius=ev.pointerType==='touch'?54:42
 const hitStar=findHookStar(px,py,now(),hitRadius)
 const calf=draft||ev.button===2||hitStar?null:calfAt(ev.clientX,ev.clientY)
 if(calf){
  surface.setPointerCapture(ev.pointerId)
  touch={calf,id:ev.pointerId,x:ev.clientX,y:ev.clientY,pointerType:ev.pointerType,began:performance.now(),opened:false,timer:setTimeout(()=>{
   const tState=touch
   if(tState?.calf){
    const c=tState.calf
    tState.began=null;tState.opened=true
    if(tState.pointerType==='touch')haptic('anchor')
    openCalf(c)
   }
  },holdTime)}
  change()
  return
 }
 startStroke(ev)
}
function triggerSoloStar({x,y,slot=null,deg=null,vel=.92,starUid=null,tint=null,kind='normal',tNow=now(),hold=true,touchHaptic=false}){
 const snapOff=music?.part?.softSnap?.()??max(0,tNow-(downbeat??tNow))
 const at=downbeat!==null?downbeat+snapOff:tNow,barIdx=currentBarIdx(at)
 const resolvedDeg=slot!=null?resolveSlotDegree(slot,barIdx):deg!=null?clamp(Math.round(deg),0,15):nearestChordDegree(y,barIdx)
 const harm=effectiveHarm(),oct=effectiveOct()
 ;(music?.part?.soloStar??music?.part?.soloNote)?.(soloVoiceIds[soloVoice],resolvedDeg,x,vel,{hold,harm,oct,at:music?.part?snapOff:undefined,kind})
 if(touchHaptic)haptic(kind)
 if(starUid)pulseHookStar(starUid,tNow,at,vel,tint??podVoices[soloVoiceIds[soloVoice]].tint,kind)
 livePlay.active=true;livePlay.x=x;livePlay.y=y;livePlay.pitch=resolvedDeg;livePlay.harm=harm;livePlay.ringAt=at
 const boost=kind==='bloom'?.28:kind==='anchor'?.24:.18
 livePlay.energy=min(1,livePlay.energy+boost*vel)
 echoAt=at;echoNote=resolvedDeg;songForce=clamp(.68+.28*vel,0,1)
 if(draft&&draft.points.length<maxNotes)addNote(x,y,at,true,vel,resolvedDeg,tNow,{slot:slot??clamp(resolvedDeg/15,0,1),kind,uid:starUid,tint})
 return {deg:resolvedDeg,at,snapOff}
}
function startStroke(ev){
 if(keyboard)close(now())
 startBeat()
 const t=now(),[x,y]=pos(ev),hitRadius=ev.pointerType==='touch'?54:42,star=findHookStar(x,y,t,hitRadius)
 if(ev.button===2){
  held=ev.pointerId;surface.setPointerCapture(held)
  const pitch=star?star.deg:nearestChordDegree(y,currentBarIdx(t))
  gesture={x:ev.clientX,y:ev.clientY,lx:ev.clientX,ly:ev.clientY,px:x,py:y,lt:performance.now(),vx:0,vy:0,wiggle:0,speed:.5,drawn:true,first:0,pitch,rightChord:true,began:t,lastHookIdx:star?.hookIdx??-1}
  livePlay.hover=true;livePlay.hx=x;livePlay.hy=y;livePlay.hpitch=pitch;livePlay.hoverStar=star
  triggerChord(pitch,x,star?.hookIdx??-1)
  change();return
 }
 if(!draft)begin(t)
 if(draft.points.length>=maxNotes)return
 held=ev.pointerId
 surface.setPointerCapture(held)
 const sx=star?star.x:x,sy=star?star.y:y,nowMs=performance.now()
 const firstIdx=draft.points.length
 const res=triggerSoloStar({x:sx,y:sy,slot:star?star.slot:null,vel:.92,starUid:star?.uid??null,tint:star?.tint??null,kind:star?.kind??'normal',tNow:t,hold:true,touchHaptic:ev.pointerType==='touch'})
 gesture={
  x:ev.clientX,y:ev.clientY,lx:ev.clientX,ly:ev.clientY,px:x,py:y,lt:nowMs,
  lastOpenMs:nowMs,lastOpenX:x,lastOpenY:y,vx:0,vy:0,wiggle:0,speed:.4,
  drawn:false,first:firstIdx,pitch:res.deg,rightChord:false,altOrbit:!!ev.altKey,began:t,
  lastStarUid:star?.uid??null,starCooldowns:star?new Map([[star.uid,nowMs]]):new Map()
 }
 livePlay.speed=.4;livePlay.wiggle=0
 change()
}
function move(ev){
 if(edit){studioMove(ev);return}
 if(touch){
  if(touch.id!==ev.pointerId||touch.began===null)return
  if(hypot(ev.clientX-touch.x,ev.clientY-touch.y)<(ev.pointerType==='touch'?12:8))return
  const {x,y}=touch
  letGo()
  startStroke({pointerId:ev.pointerId,clientX:x,clientY:y,button:0,pointerType:ev.pointerType})
 }
 const p=pos(ev)
 if(held===null){
  const tNow=now(),[hx,hy]=p,hoverStar=findHookStar(hx,hy,tNow,46)
  livePlay.hover=true;livePlay.hx=hx;livePlay.hy=hy;livePlay.hoverStar=hoverStar
  livePlay.hpitch=hoverStar?hoverStar.deg:nearestChordDegree(hy,currentBarIdx(tNow))
  if(ev.pointerType!=='touch'){
   const over=draft?null:calfAt(ev.clientX,ev.clientY)
   if(over!==hovered){hovered=over;surface.style.cursor=over?'pointer':'';change()}
  }
  return
 }
 if(held!==ev.pointerId||!gesture)return
 if(gesture.rightChord){
  const [x,y]=p,tNow=now(),star=findHookStar(x,y,tNow,46)
  const pitch=star?star.deg:nearestChordDegree(y,currentBarIdx(tNow))
  livePlay.hx=x;livePlay.hy=y;livePlay.hpitch=pitch;livePlay.hoverStar=star
  if((star&&star.hookIdx!==gesture.lastHookIdx)||(!star&&abs(pitch-gesture.pitch)>=2)){
   gesture.pitch=pitch;gesture.lastHookIdx=star?.hookIdx??-1
   triggerChord(pitch,x,star?.hookIdx??-1)
  }
  return
 }
 if(!draft)return
 if(!gesture.drawn){
  const delta=hypot(ev.clientX-gesture.x,ev.clientY-gesture.y)
  if(delta<(ev.pointerType==='touch'?10:6))return
  gesture.drawn=true
  change()
 }
 const nowMs=performance.now(),dt=max(8,nowMs-gesture.lt)/1000
 const dx=ev.clientX-gesture.lx,dy=ev.clientY-gesture.ly,distPx=hypot(dx,dy)
 const instSpeed=clamp(distPx/(dt*950),0,1)
 gesture.speed=mix(gesture.speed,instSpeed,.28)
 if(distPx>1.5&&distPx<36&&(dx*gesture.vx<0||dy*gesture.vy<0))gesture.wiggle=min(1,gesture.wiggle+.34)
 else gesture.wiggle*=exp(-dt*4.2)
 gesture.vx=dx;gesture.vy=dy;gesture.lx=ev.clientX;gesture.ly=ev.clientY;gesture.lt=nowMs
 const [x,y]=p,tNow=now(),hitRadius=ev.pointerType==='touch'?54:42
 const crossed=crossedHookStars(gesture.px,gesture.py,x,y,tNow,hitRadius)
 gesture.px=x;gesture.py=y
 let triggered=false
 for(const star of crossed){
  if(star.uid===gesture.lastStarUid)continue
  if(nowMs-(gesture.starCooldowns.get(star.uid)??-1e9)<160)continue
  const vel=clamp(.64+.36*gesture.speed,.55,1)
  const res=triggerSoloStar({x:star.x,y:star.y,slot:star.slot,vel,starUid:star.uid,tint:star.tint,kind:star.kind,tNow,hold:true,touchHaptic:ev.pointerType==='touch'})
  gesture.lastStarUid=star.uid;gesture.starCooldowns.set(star.uid,nowMs)
  gesture.pitch=res.deg;gesture.lastOpenMs=nowMs;gesture.lastOpenX=x;gesture.lastOpenY=y
  triggered=true
 }
 if(!crossed.length){
  const nearAny=findHookStar(x,y,tNow,hitRadius*1.35)
  if(!nearAny){
   gesture.lastStarUid=null
   const openDist=hypot((x-gesture.lastOpenX)*W,(y-gesture.lastOpenY)*H)
   if(openDist>=42&&nowMs-gesture.lastOpenMs>=130){
    const openDeg=nearestChordDegree(y,currentBarIdx(tNow))
    if(openDeg!==gesture.pitch){
     const vel=clamp(.60+.34*gesture.speed,.55,.96)
     const res=triggerSoloStar({x,y,deg:openDeg,vel,starUid:null,tint:null,tNow,hold:true,touchHaptic:ev.pointerType==='touch'})
     gesture.pitch=res.deg;gesture.lastOpenMs=nowMs;gesture.lastOpenX=x;gesture.lastOpenY=y
     triggered=true
    }
   }
  }
 }
 if(!triggered)music?.part?.soloBend(0,gesture.wiggle,x)
 livePlay.x=x;livePlay.y=y;livePlay.speed=gesture.speed;livePlay.wiggle=gesture.wiggle;livePlay.harm=effectiveHarm()
}
function release(e){
 if(edit){studioRelease(e);return}
 if(touch?.id===e.pointerId){
  const alreadyOpened=touch.opened||touch.began===null
  const tx=touch.x,ty=touch.y,pt=touch.pointerType
  letGo()
  if(!alreadyOpened&&e.type==='pointerup'){
   startBeat()
   const t=now(),[x,y]=pos({clientX:tx,clientY:ty}),hitRadius=pt==='touch'?54:42,star=findHookStar(x,y,t,hitRadius)
   triggerSoloStar({x:star?star.x:x,y:star?star.y:y,slot:star?star.slot:null,vel:.88,starUid:star?.uid??null,tint:star?.tint??null,kind:star?.kind??'normal',tNow:t,hold:false,touchHaptic:pt==='touch'})
   livePlay.active=false
  }
  change()
  return
 }
 if(held!==e.pointerId||!gesture)return
 let g=gesture
 if(g.rightChord){held=null;gesture=null;return}
 if(!draft){held=null;gesture=null;return}
 if(e.type==='pointerup')move(e)
 const shortTap=!g.drawn&&(now()-g.began)<.2,wantOrbit=g.altOrbit&&draft.points.length>=2
 held=null;gesture=null
 if(e.type!=='pointerup'){
  music?.part?.soloRelease(true,true);livePlay.active=false
  draft.points.length=g.first
  if(!g.first)discard()
  change()
 }else{
  close(now(),shortTap)
  if(wantOrbit)launchOrbit(lastTrace)
 }
}
surface.addEventListener('contextmenu',e=>e.preventDefault())
surface.addEventListener('pointerdown',press)
surface.addEventListener('pointermove',move)
for(const evt of ['pointerup','lostpointercapture','pointercancel'])surface.addEventListener(evt,release)
surface.addEventListener('pointerleave',()=>{
 livePlay.hover=false;livePlay.hoverStar=null
 if(held===null)aimX=aimY=0
 if(edit)edit.hover=null
 if(hovered){hovered=null;surface.style.cursor='';change()}
})
let activeKey=null
function key(k){
 if(edit){record(k);return}
 if(held!==null||activeKey===k)return
 activeKey=k
 startBeat()
 const t=now(),x=.14+.09*k,y=.86-(k+3)/16,pitch=degree(y),harm=effectiveHarm(),oct=effectiveOct()
 const p={x,y,born:t,time:t,pitch,v:1}
 music?.part?.soloNote(soloVoiceIds[soloVoice],pitch,x,.92,{hold:true,harm,oct})
 livePlay.active=true;livePlay.x=x;livePlay.y=y;livePlay.pitch=pitch;livePlay.speed=.45;livePlay.wiggle=0;livePlay.harm=harm;livePlay.ringAt=t;livePlay.energy=min(1,livePlay.energy+.16)
 echoAt=t;echoNote=pitch;songForce=.72
 if(tapChain.length&&t-tapChain.at(-1).time<2.2&&tapChain.length<maxNotes)tapChain.push(p)
 else tapChain=[p]
 capturePhrase(tapChain,tapChain[0].time)
 if(trails.length>=8)trails.shift()
 trails.push({id:index++,born:t,points:[p],answer:t,stop:t+.45})
 change()
}
function keyUp(k){
 if(activeKey!==k)return
 activeKey=null
 music?.part?.soloRelease(false,false)
 livePlay.active=false
}
function resetLiveKeys(){
 activeKey=null;setShift(false);setOctKey(1,false);setOctKey(-1,false)
 music?.part?.soloRelease(true,true);livePlay.active=false;livePlay.hover=false;livePlay.hoverStar=null
}
window.addEventListener('blur',resetLiveKeys)
function pause(value){
 if(paused===value)return
 if(value){
  resetLiveKeys()
  if(held!==null)release({pointerId:held,type:'pointercancel'})
  if(keyboard)close(now())
  frozen=now();paused=true;music?.ac.suspend().catch(()=>{})
 }else{
  start=performance.now()-frozen*1000;paused=false
  unlockAudio(music?.ac)
 }
 change()
}
function transport(){
 if(downbeat===null){startBeat();change()}
 else pause(!paused)
}
function status(){
 if(paused)return 'Paused'
 if(draft?.stepped)return draft.points.length===maxNotes?'Full':'Placing'
 if(draft)return 'Drawing'
 const t=now(),s=trails.findLast(q=>q.born<=t&&q.stop>t)
 return s?s.answer>t?'Calling':'Answering':autoEnd?'Duet':downbeat===null?'Ready':'Groove'
}
function hint(){
 if(paused)return ''
 if(touch?.calf&&touch.began!==null)return 'Hold to edit calf…'
 const c=touch?.calf??hovered
 if(c&&c.leaving===null)return 'Hold to edit this calf.'
 return notice?.text??''
}
let lastStatus=''
function tick(stamp){
 if(!surface.isConnected){music?.dispose();return}
 tendPainting()
 if(!paused&&(stamp-previous>=1000/45-1||stamp<previous)){
  previous=stamp
  const t=now()
  if(!reduced||draft||autoEnd||touch||edit||pod.length||trails.some(s=>t<s.stop+36))render(t)
  if(autoEnd&&t>=autoEnd)autoEnd=0
  let currentStatus=status()+'|'+hint()
  if(currentStatus!==lastStatus){lastStatus=currentStatus;change()}
 }
 raf=requestAnimationFrame(tick)
}
