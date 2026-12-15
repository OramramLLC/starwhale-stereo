// Wait until pointer-up to distinguish tapping from drawing. The first note
// sounds on pointer-down in either case, without waiting on a double-click timer.
let keyTimeout=0,touch=null,sessionPoints=[]
const holdTime=480
const strokes=new Map()
const touchHitRadius=()=>clamp(min(surface.clientWidth||390,surface.clientHeight||844)*.085,28,44)
function syncPrimaryStroke(){
 let last=null
 for(const g of strokes.values())last=g
 held=last?last.id:null
 gesture=last
 livePlay.active=strokes.size>0||activeKey!==null
}
function letGo(){
 if(touch){clearTimeout(touch.timer);touch=null}
}
function haptic(kind='normal'){
 if(typeof navigator==='undefined'||typeof navigator.vibrate!=='function')return
 try{navigator.vibrate(kind==='bloom'?[10,24,10]:kind==='anchor'?16:kind==='comet'?[8,18,6]:8)}catch{}
}
const capPointer=(id,type)=>{if(type!=='touch')try{surface.setPointerCapture(id)}catch{}}
function finishTrail(tr,tNow){
 if(!tr)return
 tr.answer=tNow;tr.reply=null
 tr.stop=max(tNow,tr.points.at(-1)?.time??tNow)+.22
}
function promoteDraft(){
 for(const rem of strokes.values())if(rem.trail){draft=rem.trail;return}
 draft=null
}
function finalizeOpenTrails(tNow){
 for(const s of trails)if(!Number.isFinite(s.stop))finishTrail(s,tNow)
 draft=null
}
function press(ev){
 if(ev.button!==0&&ev.button!==2)return
 if(ev.pointerType!=='touch'&&ev.isPrimary===false)return
 if(edit){if(ev.button===0&&ev.isPrimary!==false)studioPress(ev);return}
 if(strokes.has(ev.pointerId)||strokes.size>=5)return
 ev.preventDefault()
 listen()
 if(touch){letGo()}
 // With no other fingers down, hold a calf to open its song. Tapping or dragging starts a solo phrase.
 const [px,py]=pos(ev),hitRadius=ev.pointerType==='touch'?touchHitRadius():42
 const hitStar=findHookStar(px,py,now(),hitRadius)
 const calf=strokes.size||draft||ev.button===2||hitStar?null:calfAt(ev.clientX,ev.clientY)
 if(calf){
  capPointer(ev.pointerId,ev.pointerType)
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
function triggerSoloStar({x,y,slot=null,deg=null,vel=.92,starUid=null,tint=null,kind='normal',tNow=now(),hold=true,touchHaptic=false,pointerKey='default',trail=draft}){
 const snapOff=music?.part?.softSnap?music.part.softSnap(null,pointerKey):max(0,tNow-(downbeat??tNow))
 if(snapOff===null)return null
 const at=downbeat!==null?downbeat+snapOff:tNow,barIdx=currentBarIdx(at)
 const resolvedDeg=slot!=null?resolveSlotDegree(slot,barIdx):deg!=null?clamp(Math.round(deg),0,15):nearestChordDegree(y,barIdx)
 const harm=effectiveHarm(),oct=effectiveOct(),extras=soloStarExtras(resolvedDeg,barIdx,at,x,harm,kind)
 ;(music?.part?.soloStar??music?.part?.soloNote)?.(soloVoiceIds[soloVoice],resolvedDeg,x,vel,{hold,harm,oct,at:music?.part?snapOff:undefined,kind,key:pointerKey})
 if(touchHaptic)haptic(kind)
 if(starUid)pulseHookStar(starUid,tNow,at,vel,tint??podVoices[soloVoiceIds[soloVoice]].tint,kind)
 livePlay.active=true;livePlay.x=x;livePlay.y=y;livePlay.pitch=resolvedDeg;livePlay.harm=harm;livePlay.ringAt=at
 const boost=kind==='bloom'?.28:kind==='anchor'?.24:.18
 livePlay.energy=min(1,livePlay.energy+boost*vel)
 echoAt=at;echoNote=resolvedDeg;songForce=clamp(.68+.28*vel,0,1)
 const meta={slot:slot??clamp(resolvedDeg/15,0,1),kind,uid:starUid,tint,sid:pointerKey,...(extras.length?{extras}:{})}
 const pt=trail&&(!trail.stepped||trail.points.length<maxNotes)?addNote(x,y,at,true,vel,resolvedDeg,tNow,meta,trail):null
 if(trail&&sessionPoints.length<128){
  sessionPoints.push(pt??{x,y,born:tNow,time:at,pitch:resolvedDeg,v:vel,...meta})
 }
 return {deg:resolvedDeg,at,snapOff}
}
function startStroke(ev){
 if(keyboard)close(now())
 startBeat()
 const t=now(),[x,y]=pos(ev),hitRadius=ev.pointerType==='touch'?touchHitRadius():42,star=findHookStar(x,y,t,hitRadius)
  if(ev.button===2){
  if(strokes.size)return
  capPointer(ev.pointerId,ev.pointerType)
  const pitch=star?star.deg:nearestChordDegree(y,currentBarIdx(t))
  const g={id:ev.pointerId,pointerType:ev.pointerType,trail:null,x:ev.clientX,y:ev.clientY,lx:ev.clientX,ly:ev.clientY,px:x,py:y,lt:performance.now(),vx:0,vy:0,wiggle:0,speed:.5,drawn:true,first:0,pitch,rightChord:true,began:t,lastHookIdx:star?.hookIdx??-1}
  strokes.set(ev.pointerId,g);syncPrimaryStroke()
  livePlay.hover=true;livePlay.hx=x;livePlay.hy=y;livePlay.hpitch=pitch;livePlay.hoverStar=star
  triggerChord(pitch,x,star?.hookIdx??-1)
  change();return
 }
 const isFirst=!strokes.size
 if(isFirst){sessionPoints=[];if(!draft)begin(t)}
 const trail=isFirst?draft:createTrail(t)
 if(!trail||(trail.stepped&&trail.points.length>=maxNotes))return
 capPointer(ev.pointerId,ev.pointerType)
 const sx=star?star.x:x,sy=star?star.y:y,nowMs=performance.now()
 const firstIdx=trail.points.length
 const res=triggerSoloStar({x:sx,y:sy,slot:star?star.slot:null,vel:.92,starUid:star?.uid??null,tint:star?.tint??null,kind:star?.kind??'normal',tNow:t,hold:true,touchHaptic:ev.pointerType==='touch',pointerKey:ev.pointerId,trail})
 if(!res){
  if(!trail.points.length){trails=trails.filter(s=>s!==trail);if(trail===draft)draft=null}
  return
 }
 const g={
  id:ev.pointerId,pointerType:ev.pointerType,trail,startedOnHook:!!star,
  x:ev.clientX,y:ev.clientY,lx:ev.clientX,ly:ev.clientY,px:x,py:y,lt:nowMs,
  lastOpenMs:nowMs,lastOpenX:x,lastOpenY:y,vx:0,vy:0,wiggle:0,speed:.4,
  drawn:false,first:firstIdx,pitch:res.deg,rightChord:false,altOrbit:!!ev.altKey,began:t,
  lastStarUid:star?.uid??null,starCooldowns:star?new Map([[star.uid,nowMs]]):new Map()
 }
 strokes.set(ev.pointerId,g)
 livePlay.pointers.set(ev.pointerId,{x:sx,y:sy,pitch:res.deg,speed:.4,wiggle:0,harm:effectiveHarm()})
 syncPrimaryStroke()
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
  startStroke({pointerId:ev.pointerId,clientX:x,clientY:y,button:0,pointerType:ev.pointerType,preventDefault(){}})
 }
 const p=pos(ev),g=strokes.get(ev.pointerId)
 if(!g){
  if(strokes.size)return
  const tNow=now(),[hx,hy]=p,hoverStar=findHookStar(hx,hy,tNow,46)
  livePlay.hover=true;livePlay.hx=hx;livePlay.hy=hy;livePlay.hoverStar=hoverStar
  livePlay.hpitch=hoverStar?hoverStar.deg:nearestChordDegree(hy,currentBarIdx(tNow))
  if(ev.pointerType!=='touch'){
   const over=draft?null:calfAt(ev.clientX,ev.clientY)
   if(over!==hovered){hovered=over;surface.style.cursor=over?'pointer':'';change()}
  }
  return
 }
 if(g.rightChord){
  const [x,y]=p,tNow=now(),star=findHookStar(x,y,tNow,46)
  const pitch=star?star.deg:nearestChordDegree(y,currentBarIdx(tNow))
  livePlay.hx=x;livePlay.hy=y;livePlay.hpitch=pitch;livePlay.hoverStar=star
  if((star&&star.hookIdx!==g.lastHookIdx)||(!star&&abs(pitch-g.pitch)>=2)){
   g.pitch=pitch;g.lastHookIdx=star?.hookIdx??-1
   triggerChord(pitch,x,star?.hookIdx??-1)
  }
  return
 }
 if(!g.trail)return
 if(!g.drawn){
  const delta=hypot(ev.clientX-g.x,ev.clientY-g.y)
  if(delta<(ev.pointerType==='touch'?10:6))return
  g.drawn=true
  change()
 }
 const nowMs=performance.now()
 if(ev.type==='pointermove'&&ev.pointerType==='touch'&&nowMs-g.lt<12&&hypot(ev.clientX-g.lx,ev.clientY-g.ly)<14)return
 const dt=max(8,nowMs-g.lt)/1000
 const dx=ev.clientX-g.lx,dy=ev.clientY-g.ly,distPx=hypot(dx,dy)
 const instSpeed=clamp(distPx/(dt*950),0,1)
 g.speed=mix(g.speed,instSpeed,.28)
 if(distPx>1.5&&distPx<36&&(dx*g.vx<0||dy*g.vy<0))g.wiggle=min(1,g.wiggle+.34)
 else g.wiggle*=exp(-dt*4.2)
 g.vx=dx;g.vy=dy;g.lx=ev.clientX;g.ly=ev.clientY;g.lt=nowMs
 const [x,y]=p,tNow=now(),hitRadius=ev.pointerType==='touch'?touchHitRadius():42
 const crossed=crossedHookStars(g.px,g.py,x,y,tNow,hitRadius)
 g.px=x;g.py=y
 let triggered=false
 for(const star of crossed){
  if(star.uid===g.lastStarUid)continue
  if(nowMs-(g.starCooldowns.get(star.uid)??-1e9)<160)continue
  const vel=clamp(.64+.36*g.speed,.55,1)
  const res=triggerSoloStar({x:star.x,y:star.y,slot:star.slot,vel,starUid:star.uid,tint:star.tint,kind:star.kind,tNow,hold:true,touchHaptic:ev.pointerType==='touch',pointerKey:ev.pointerId,trail:g.trail})
  if(!res)continue
  g.lastStarUid=star.uid;g.starCooldowns.set(star.uid,nowMs)
  g.pitch=res.deg;g.lastOpenMs=nowMs;g.lastOpenX=x;g.lastOpenY=y
  triggered=true
 }
 if(!crossed.length){
  const nearAny=findHookStar(x,y,tNow,hitRadius*(g.startedOnHook?2.0:1.35))
  if(!nearAny){
   g.lastStarUid=null
   const openDist=hypot((x-g.lastOpenX)*W,(y-g.lastOpenY)*H)
   if(openDist>=42&&nowMs-g.lastOpenMs>=130){
    const openDeg=nearestChordDegree(y,currentBarIdx(tNow))
    if(openDeg!==g.pitch){
     const vel=clamp(.60+.34*g.speed,.55,.96)
     const res=triggerSoloStar({x,y,deg:openDeg,vel,starUid:null,tint:null,tNow,hold:true,touchHaptic:ev.pointerType==='touch',pointerKey:ev.pointerId,trail:g.trail})
     if(res){
      g.pitch=res.deg;g.lastOpenMs=nowMs;g.lastOpenX=x;g.lastOpenY=y
      triggered=true
     }
    }
   }
  }
 }
 if(!triggered)music?.part?.soloBend(0,g.wiggle,x,ev.pointerId)
 livePlay.pointers.set(ev.pointerId,{x,y,pitch:g.pitch,speed:g.speed,wiggle:g.wiggle,harm:effectiveHarm()})
 livePlay.x=x;livePlay.y=y;livePlay.speed=g.speed;livePlay.wiggle=g.wiggle;livePlay.harm=effectiveHarm()
}
function release(e){
 if(edit){studioRelease(e);return}
 if(touch?.id===e.pointerId){
  const alreadyOpened=touch.opened||touch.began===null
  const tx=touch.x,ty=touch.y,pt=touch.pointerType
  letGo()
  if(!alreadyOpened&&e.type==='pointerup'){
   startBeat()
   const t=now(),[x,y]=pos({clientX:tx,clientY:ty}),hitRadius=pt==='touch'?touchHitRadius():42,star=findHookStar(x,y,t,hitRadius)
   triggerSoloStar({x:star?star.x:x,y:star?star.y:y,slot:star?star.slot:null,vel:.88,starUid:star?.uid??null,tint:star?.tint??null,kind:star?.kind??'normal',tNow:t,hold:false,touchHaptic:pt==='touch',pointerKey:e.pointerId,trail:null})
   livePlay.active=strokes.size>0
  }
  change()
  return
 }
 const g=strokes.get(e.pointerId)
 if(!g)return
 if(e.type==='lostpointercapture'&&g.pointerType==='touch')return
 if(g.rightChord){
  strokes.delete(e.pointerId);livePlay.pointers.delete(e.pointerId);syncPrimaryStroke();return
 }
 if(e.type==='pointerup'&&typeof e.clientX==='number')move(e)
 const tNow=now(),shortTap=!g.drawn&&(tNow-g.began)<.2,wantOrbit=g.altOrbit&&(sessionPoints.length>=2||g.trail?.points.length>=2)
 strokes.delete(e.pointerId)
 livePlay.pointers.delete(e.pointerId)
 music?.part?.soloRelease(shortTap,e.type!=='pointerup',e.pointerId)
 if(e.type!=='pointerup'){
  if(g.trail){
   const dropped=new Set(g.trail.points.slice(g.first))
   sessionPoints=sessionPoints.filter(pt=>pt.sid!==e.pointerId&&!dropped.has(pt))
   g.trail.points.length=g.first
   if(!g.trail.points.length){
    trails=trails.filter(s=>s!==g.trail)
    if(g.trail===draft)promoteDraft()
   }else if(g.trail===draft){
    finishTrail(g.trail,tNow);promoteDraft()
   }else{
    finishTrail(g.trail,tNow)
   }
  }
  if(strokes.size===0){finalizeOpenTrails(tNow);sessionPoints=[]}
  syncPrimaryStroke();change()
  return
 }
 if(g.trail&&(strokes.size>0||g.trail!==draft))finishTrail(g.trail,tNow)
 if(g.trail===draft&&strokes.size>0)promoteDraft()
 if(strokes.size>0){
  syncPrimaryStroke();change()
  return
 }
 const combined=sessionPoints.length>1?[...sessionPoints].sort((a,b)=>a.time-b.time):null
 close(tNow,shortTap,combined)
 finalizeOpenTrails(tNow)
 sessionPoints=[]
 if(wantOrbit)launchOrbit(lastTrace)
 syncPrimaryStroke()
}
surface.addEventListener('contextmenu',e=>e.preventDefault())
surface.addEventListener('pointerdown',press)
surface.addEventListener('pointermove',move)
for(const evt of ['pointerup','lostpointercapture','pointercancel'])surface.addEventListener(evt,release)
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
function reconcileTouches(e){
 const nowMs=performance.now()
 if(!e.touches?.length){
  for(const [id,g] of [...strokes])if(g.pointerType==='touch')release({pointerId:id,type:e.type==='touchcancel'?'pointercancel':'pointerup'})
  if(touch?.pointerType==='touch'){letGo();change()}
  return
 }
 for(const [id,g] of [...strokes])if(g.pointerType==='touch'&&nowMs-g.lt>12000)release({pointerId:id,type:'pointercancel'})
}
for(const tEvt of ['touchstart','touchmove'])surface.addEventListener(tEvt,e=>{if(e.cancelable)e.preventDefault()},{passive:false})
for(const gEvt of ['gesturestart','gesturechange','gestureend'])surface.addEventListener(gEvt,e=>e.preventDefault(),{passive:false})
window.addEventListener('touchend',reconcileTouches,{passive:true})
window.addEventListener('touchcancel',reconcileTouches,{passive:true})
surface.addEventListener('pointerleave',()=>{
 livePlay.hover=false;livePlay.hoverStar=null
 if(held===null)aimX=aimY=0
 if(edit)edit.hover=null
 if(hovered){hovered=null;surface.style.cursor='';change()}
})
let activeKey=null
function key(k){
 if(edit){record(k);return}
 if(strokes.size||activeKey===k)return
 activeKey=k
 startBeat()
 const t=now(),x=.14+.09*k,y=.86-(k+3)/16,pitch=degree(y),harm=effectiveHarm(),oct=effectiveOct()
 const extras=harm?soloStarExtras(pitch,currentBarIdx(t),t,x,true,'normal'):[]
 const p={x,y,born:t,time:t,pitch,v:1,...(extras.length?{extras}:{})}
 music?.part?.soloNote(soloVoiceIds[soloVoice],pitch,x,.92,{hold:true,harm,oct,key:'key'})
 livePlay.active=true;livePlay.x=x;livePlay.y=y;livePlay.pitch=pitch;livePlay.speed=.45;livePlay.wiggle=0;livePlay.harm=harm;livePlay.ringAt=t;livePlay.energy=min(1,livePlay.energy+.16)
 echoAt=t;echoNote=pitch;songForce=.72
 if(tapChain.length&&t-tapChain.at(-1).time<2.2&&tapChain.length<maxNotes)tapChain.push(p)
 else tapChain=[p]
 while(tapChain.length>1&&t-tapChain[0].time>=bar*4)tapChain.shift()
 capturePhrase(tapChain,tapChain[0].time)
 if(trails.length>=8)trails.shift()
 trails.push({id:index++,born:t,points:[p],answer:t,stop:t+.45})
 change()
}
function keyUp(k){
 if(activeKey!==k)return
 activeKey=null
 music?.part?.soloRelease(false,false,'key')
 livePlay.active=strokes.size>0
}
function resetLiveKeys(){
 activeKey=null;setShift(false);setOctKey(1,false);setOctKey(-1,false)
 finalizeOpenTrails(now())
 strokes.clear();livePlay.pointers.clear();sessionPoints=[];syncPrimaryStroke()
 music?.part?.soloRelease(true,true);livePlay.hover=false;livePlay.hoverStar=null
}
window.addEventListener('blur',resetLiveKeys)
function pause(value){
 if(paused===value)return
 if(value){
  for(const id of [...strokes.keys()])release({pointerId:id,type:'pointercancel'})
  resetLiveKeys()
  music?.part?.cancelLead?.()
  if(keyboard)close(now())
  frozen=now();paused=true
  if(music?.suspendSoon)music.suspendSoon()
  else music?.ac.suspend().catch(()=>{})
 }else{
  start=performance.now()-frozen*1000;paused=false
  music?.resumeSmooth?.()
  unlockAudio(music?.ac)
  if(music?.ac&&music.ac.state!=='running')armAudioRecovery?.()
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
let lastStatus='',renderErrs=0
function tick(stamp){
 if(!surface.isConnected){music?.dispose();return}
 raf=requestAnimationFrame(tick)
 try{
  tendPainting()
  if(!paused&&(stamp-previous>=1000/45-1||stamp<previous)){
   previous=stamp
   const t=now()
   if(!reduced||draft||autoEnd||touch||edit||pod.length||trails.some(s=>t<s.stop+36))render(t)
   if(autoEnd&&t>=autoEnd)autoEnd=0
   let currentStatus=status()+'|'+hint()
   if(currentStatus!==lastStatus){lastStatus=currentStatus;change()}
  }
 }catch(err){
  if(renderErrs<3){renderErrs++;console.error('Starwhale render error:',err)}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
 }
}
