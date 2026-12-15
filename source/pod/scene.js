let watermarkText=''
function setWatermark(text=''){watermarkText=text||''}
function drawWatermark(c){
 if(!watermarkText)return
 const k=W/max(1,surface.clientWidth),pad=18*k,x=X+W-pad,y=Y+H-pad
 c.save();c.textAlign='right';c.textBaseline='bottom'
 c.font='400 '+13*k+'px Georgia,"Times New Roman",serif'
 c.shadowColor='rgba(2,9,27,.85)';c.shadowBlur=8*k
 const tw=c.measureText(watermarkText).width,rx=x-tw-14*k,ry=y-7*k,rr=5.5*k
 c.globalAlpha=.56
 ring(c,rx,ry,rr,rgb(gold,.9),1.1*k)
 dot(c,rx,ry,1.5*k,'#fff5db')
 c.fillStyle='rgba(255,245,219,.92)'
 c.fillText(watermarkText,x,y)
 c.restore()
}
// Bow two fine threads between the actual note positions. The stroke is
// warm on the way out and cool on the way back.
function phraseStroke(c,from,x,y,tint,i,t,pulse){
 const [ax,ay]=from,dx=x-ax,dy=y-ay,len=hypot(dx,dy)
 if(len<1)return
 const d=min(24,len*.18)*(i%2?1:-1),nx=-dy*d/len,ny=dx*d/len
 const curl=.56+.37*sin((reduced?0:t)*2.3+i)
 const strokeAt=(a,b,color,w)=>{
  c.beginPath();c.moveTo(ax,ay)
  c.bezierCurveTo(ax+dx*.32+nx*a,ay+dy*.32+ny*a,x-dx*.29+nx*b,y-dy*.29+ny*b,x,y)
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 c.globalCompositeOperation='source-over'
 strokeAt(curl,-.4,rgb('8,24,48',.41),4.8)
 c.globalCompositeOperation='lighter'
 strokeAt(curl,-.4,rgb(tint,.19+pulse*.08),9)
 strokeAt(curl,-.4,rgb(tint===gold?lemon:tint,.94),2.5)
 strokeAt(-1,curl*1.5,rgb(tint,.48+.28*pulse),1.2)
}
function route(c,s,t){
 let a=s.points,activeStroke=null
 if(typeof strokes!=='undefined')for(const g of strokes.values())if(g.trail===s){activeStroke=g;break}
 const isLive=s===draft||!!activeStroke
 if(s.reply&&t>=s.answer-.2)reply(c,s,t)
 if(s.preview!=null&&t>=s.preview&&t<a.at(-1).time){
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<a.length;i++)if(t<a[i].time){
   let p=screen(a[i].x,a[i].y)
   if(i)line(c,...screen(a[i-1].x,a[i-1].y),...p,rgb(lemon,.5),1.65)
   sparkle(c,...p,7,2)
  }
  c.restore()
 }
 if(!a.length||t<s.born||t>s.stop+(s.reply?4.5:1.4))return
 let u=isLive||!Number.isFinite(s.stop)?1:1-smooth(s.stop+(s.reply?.29:0),s.stop+(s.reply?3.88:1.15),t)
 // Your line stays as a faint guide while the whale sings its own version over it.
 if(s.reply)u*=1-.62*smooth(s.answer-.3,s.answer+.5,t)
 const fadeTail=!s.stepped&&!s.reply&&s.preview==null
 let previous=null
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(let i=0;i<a.length;i++){
  let p=a[i],si=p.seq??i,seenAt=isLive?(p.born??p.time):p.time
  if(t<seenAt)break
  let age=t-p.time,fired=age>=0
  let [x,y]=screen(p.x,p.y),dt=t-(p.begin??1e8),sing=dt>=0
  let pulse=sing?exp(-dt*2.68):fired?exp(-age*4.3):0
  let tint=sing?ice:gold,k=sing?1:2
  const tail=fadeTail?clamp((maxTrailPoints-(a.length-1-i))/7):1
  c.globalAlpha=u*tail
  if(previous){
   let [bx,by]=previous
   phraseStroke(c,previous,x,y,tint,si,t,pulse)
   if(sing&&dt<.57){
    let f=clamp(dt/.3);sparkle(c,mix(bx,x,f),mix(by,y,f),12,1)
   }
  }
  previous=[x,y]
  if(i===a.length-1){
   if(activeStroke)line(c,x,y,...screen(activeStroke.px,activeStroke.py),rgb(lemon,.6),1.5)
   else if(s===draft&&held!==null)line(c,x,y,...screen(aimX*.5+.5,aimY*.5+.5),rgb(lemon,.6),1.5)
  }
  if(pulse>.035){
   let r=16+64*(1-pulse),stepA=isMobile?7.46:3.73,rays=isMobile?8:16
   ring(c,x,y,r,rgb(tint,.8*pulse),1.6)
   for(let j=0;j<rays;j++){
    let f=j*stepA+si,w=r*(.09+(j*7%19)*.087),l=w*pulse*.5
    line(c,x+w*cos(f),y+w*sin(f),x+(w+l)*cos(f),y+(w+l)*sin(f),rgb(tint,pulse),1.8)
   }
  }
  const multi=typeof strokes!=='undefined'&&strokes.size>1?1/sqrt(strokes.size):1
  c.globalAlpha=u*.92*tail
  halo(c,x,y,42+pulse*65,tint,.57*multi)
  sparkle(c,x,y,10+13*pulse,k);dot(c,x,y,3.8,'#fff9de')
  if(sing&&s.stop-t<1.87){
   let v=smooth(s.stop-1.87,s.stop+.55,t),[cx,cy]=screen(s.cx,s.cy)
   for(let j=0;j<7;j++){
    let q=clamp(v-.022*j),k=sin(q*PI)*sin(si*5.3+j*.08)*86
    sparkle(c,mix(x,cx,q)+k,mix(y,cy,q)-92*sin(PI*q),5-j*.54,j%2===0?0:1)
   }
  }
 }
 c.restore()
}
function reply(c,s,t){
 const u=!Number.isFinite(s.stop)?1:1-smooth(s.stop+.29,s.stop+3.88,t),a=s.reply
 if(u<=0)return
 let before=null
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(const [i,p] of a.entries()){
  const dt=t-p.begin
  if(dt<-.16)break
  let [x,y]=screen(p.x,p.y)
  const reach=before?smooth(-.16,.02,dt):1,pulse=dt>=0?exp(-dt*2.68):0,tint=p.kept?ice:seafoam
  if(before){x=mix(before[0],x,reach);y=mix(before[1],y,reach)}
  c.globalAlpha=u
  if(before)phraseStroke(c,before,x,y,tint,i,t,pulse)
  before=[x,y]
  if(dt<0){sparkle(c,x,y,9,1);break}
  if(pulse>.035){
   const r=16+(p.kept?58:84)*(1-pulse),stepA=isMobile?7.46:3.73,rays=isMobile?8:16
   ring(c,x,y,r,rgb(tint,.8*pulse),1.6)
   for(let j=0;j<rays;j++){
    const f=j*stepA+i,w=r*(.09+(j*7%19)*.087),l=w*pulse*.5
    line(c,x+w*cos(f),y+w*sin(f),x+(w+l)*cos(f),y+(w+l)*sin(f),rgb(tint,pulse),1.8)
   }
  }
  c.globalAlpha=u*.92
  halo(c,x,y,42+pulse*65,tint,.57);sparkle(c,x,y,10+13*pulse,1);dot(c,x,y,3.8,'#fff9de')
  if(s.stop-t<1.87){
   const v=smooth(s.stop-1.87,s.stop+.55,t),[cx,cy]=screen(s.cx,s.cy)
   for(let j=0;j<7;j++){
    const q=clamp(v-.022*j),k=sin(q*PI)*sin(i*5.3+j*.08)*86
    sparkle(c,mix(x,cx,q)+k,mix(y,cy,q)-92*sin(PI*q),5-j*.54,j%2===0?0:1)
   }
  }
 }
 c.restore()
}
// A dark setting keeps each playable star distinct from sky dust even in
// front of the moon. Each special note has its own silhouette.
function hookJewel(c,x,y,k,kind,tint,power){
 c.save();c.translate(x,y);c.scale(k,k);c.globalCompositeOperation='source-over'
 const special=kind!=='normal',rim=rgb(tint,.95),ink='rgba(3,16,44,.78)'
 dot(c,0,0,special?8.5:5.2,ink)
 if(kind==='anchor'){
  mark(c,'M0 -12 L11 0 L0 12 L-11 0Z',ink,rim,1.65)
  for(let j=0;j<4;j++){dot(c,0,-15,1.15,lemonGold);c.rotate(PI/2)}
 }else if(kind==='bloom'){
  ring(c,0,0,10,ink,2.8);ring(c,0,0,10,rim,1.4)
  for(let j=0;j<4;j++){
   c.beginPath();c.arc(0,0,14.5,.14,PI/2-.14);c.strokeStyle=rgb(tint,.8);c.lineWidth=1;c.stroke()
   dot(c,0,-14.5,1.65,rim);c.rotate(PI/2)
  }
 }else if(kind==='comet'){
  mark(c,'M1 -11 Q-12 -2 -4 7 Q1 12 11 4 Q4 16 -7 10 Q-20 0 1 -11Z',rim,ink,1)
  for(let j=0;j<3;j++)dot(c,9+j*3,-8-j*4,1.85-j*.4,rim)
 }else ring(c,0,0,5,rgb(tint,.92),1)
 c.globalCompositeOperation='lighter'
 halo(c,0,0,15+power*10,tint,.35+.22*power)
 star(c,0,0,(special?6.6:5.1)+power*3,tint)
 dot(c,0,0,1.6+power,'#fffbe2')
 c.restore()
}
function drawConstellationHooks(c,t){
 if(edit)return
 const hooks=getActiveHooks(t),px=W/max(1,surface.clientWidth)
 let beatPulse=0
 if(!reduced&&downbeat!==null&&t>=downbeat){
  beatPulse=exp(-(((t-downbeat)/beat)%1)*4.5)
 }
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 c.font=13*px+'px Georgia,serif';c.textBaseline='middle';c.textAlign='center'
 const k=clamp(px,.83,1.72)
 hooks.forEach((h,hIdx)=>{
  const tint=h.tint
  const target=livePlay.hoverStar
  const hover=held===null&&target?.hookIdx===hIdx&&
   hypot((aimX*.5+.5-target.x)*W,(aimY*.5+.5-target.y)*H)<48*px
  let hotHook=hover
  if(!hotHook)for(const st of h.stars){
   const ps=hookPulses.get(st.uid)
   if(ps&&t-max(ps.armedAt,ps.fireAt)<1.6){hotHook=true;break}
  }
  const pts=h.stars.map(st=>({...st,pt:screen(st.x,st.y)}))
  const baseA=(hotHook?.68:.42)+.07*beatPulse
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],ps=hookPulses.get(b.uid)
   const edgeBurst=ps&&t>=ps.fireAt?exp(-(t-ps.fireAt)*3.2):0
   c.globalCompositeOperation='source-over'
   line(c,...a.pt,...b.pt,rgb('5,17,44',.19),3.1*k)
   c.globalCompositeOperation='lighter'
   line(c,...a.pt,...b.pt,rgb(tint,clamp(baseA*.23+edgeBurst*.32)),4.4*k+edgeBurst*2.4)
   line(c,...a.pt,...b.pt,rgb(tint,clamp(baseA+edgeBurst*.55)),1.32*k+edgeBurst*.9)
  }
  for(const p of pts){
   const [sx,sy]=p.pt,isHover=hover&&target.uid===p.uid,ps=hookPulses.get(p.uid)
   const armed=ps&&t>=ps.armedAt&&t<ps.fireAt
   const fire=ps&&t>=ps.fireAt?exp(-(t-ps.fireAt)*3.8):0
   if(armed){
    const u=clamp((t-ps.armedAt)/max(.01,ps.fireAt-ps.armedAt))
    ring(c,sx,sy,26*(1-u)+7,rgb(tint,.48+.42*u),1.45)
   }
   if(fire>.03){
    ring(c,sx,sy,13+52*(1-fire),rgb(tint,.78*fire),1.65)
    if(p.kind==='bloom')ring(c,sx,sy,20+72*(1-fire),rgb(tint,.52*fire),1.25)
    if(p.kind==='comet'){
     for(let j=0;j<3;j++){
      const ang=.9+j*.55+(1-fire)*.4,d=(11+28*(1-fire))*px
      sparkle(c,sx+cos(ang)*d,sy-sin(ang)*d,(4.2-j*.9)*fire,2)
     }
    }
   }
   const energy=(isHover?.8:0)+fire+.24*beatPulse
   halo(c,sx,sy,(27+energy*27)*k,tint,.19+.26*energy)
   hookJewel(c,sx,sy,k*(1+.1*energy),p.kind,tint,energy)
   if(isHover){
    const tag=p.kind==='anchor'?' Anchor':p.kind==='bloom'?' Bloom':p.kind==='comet'?' Comet':''
    const label=h.label+'   /   '+tuning.names[p.deg%5]+tag
    const w=c.measureText(label).width+24*px
    const lx=clamp(sx,X+w/2+6*px,X+W-w/2-6*px)
    const ly=sy+(sy<Y+100*px?35:-35)*px
    c.save();c.globalCompositeOperation='source-over'
    c.beginPath();c.roundRect(lx-w/2,ly-13*px,w,26*px,13*px)
    c.fillStyle='rgba(3,15,37,.85)';c.fill()
    c.strokeStyle=rgb(tint,.6);c.lineWidth=px;c.stroke()
    c.fillStyle=rgb(lemon,1);c.fillText(label,lx,ly);c.restore()
   }
  }
 })
 c.restore()
}
function drawOrbitComet(c,t){
 if(edit||!orbitComet||downbeat===null||!orbitComet.stars.length)return
 const localT=t-downbeat,span=max(.01,orbitComet.endOff-orbitComet.startOff),life=clamp((orbitComet.endOff-localT)/span)
 if(life<=0)return
 const fade=min(1,life*4),tint=orbitComet.tint,px=W/max(1,surface.clientWidth)
 const pts=orbitComet.stars.map(st=>screen(st.x,st.y))
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.globalAlpha=fade
 c.setLineDash?.([6*px,6*px])
 for(let i=1;i<pts.length;i++)line(c,...pts[i-1],...pts[i],rgb(tint,.34),1.4*px)
 if(pts.length>=3)line(c,...pts.at(-1),...pts[0],rgb(tint,.22),1.1*px)
 c.setLineDash?.([])
 const last=orbitComet.heard.findLast(h=>h.t<=t)
 if(last){
  const oStep=feelStep(orbitComet.feel)
  const u=clamp((t-last.t)/max(.04,oStep))
  const curPt=pts[last.idx],nextPt=pts[(last.idx+1)%pts.length]
  const cx=mix(curPt[0],nextPt[0],u),cy=mix(curPt[1],nextPt[1],u)
  const age=exp(-(t-last.t)*4.5)
  for(let j=1;j<=7;j++){
   const tu=clamp(u-j*.09),tx=mix(curPt[0],nextPt[0],tu),ty=mix(curPt[1],nextPt[1],tu)
   sparkle(c,tx,ty,(5.2-j*.55)*px,j%2?2:1)
  }
  halo(c,cx,cy,38+24*age,tint,.52+.3*age)
  sparkle(c,cx,cy,(10+5*age)*px,1)
  dot(c,cx,cy,3.1*px,'#fffbe6')
  c.beginPath();c.arc(cx,cy,14*px,-PI/2,-PI/2+TAU*life)
  c.strokeStyle=rgb(lemon,.72);c.lineWidth=1.6*px;c.stroke()
 }
 c.restore()
}
function drawLiveAura(c,t){
 if(livePlay.glow<=.02&&!livePlay.pointers.size)return
 const g=max(livePlay.glow,livePlay.pointers.size?.92:0)
 const multi=livePlay.pointers.size>1?1/sqrt(livePlay.pointers.size):1
 const tint=podVoices[soloVoiceIds[soloVoice]].tint
 c.save();c.globalCompositeOperation='lighter'
 const paintOne=(nx,ny,spd,wig,harm)=>{
  const [x,y]=screen(nx,ny),e=max(spd,wig)
  c.globalAlpha=g*(.7+.3*sin(t*7))
  halo(c,x,y,88+56*e,tint,.48*g*multi)
  sparkle(c,x,y,14+10*e+4*wig*sin(t*22),1)
  ring(c,x,y,22+28*e+8*sin(t*9),rgb(tint,.65*g*multi),1.6)
  if(harm){
   const [hx,hy]=screen(nx,max(.04,ny-.095))
   line(c,x,y,hx,hy,rgb(seafoam,.45*g*multi),1.4)
   halo(c,hx,hy,52,seafoam,.35*g*multi)
   sparkle(c,hx,hy,10+6*e,2)
  }
 }
 if(livePlay.pointers.size){
  for(const pt of livePlay.pointers.values())paintOne(pt.x,pt.y,pt.speed,pt.wiggle,pt.harm)
 }else{
  paintOne(livePlay.x,livePlay.y,livePlay.speed,livePlay.wiggle,livePlay.harm)
 }
 c.restore()
}
// Like her calves, the mother wears the tune. Read the scheduled notes here
// so the art also follows a replay, a duet, and the saved pod's own song.
const firstSong=etude[0].map(([,pitch])=>pitch)
function singingMarks(c,bend,phase,voice){
 const call=trails.findLast(s=>s.born<=current&&current<s.stop+1.4)
 const echo=call?.reply&&current>=call.answer
 const notes=echo?call.reply:call?.points??lastPhrase?.memory??song?.notes??
  pod.findLast(q=>!q.custom&&q.leaving===null&&q.phrase.length)?.phrase??
  pod.findLast(q=>q.leaving===null&&!isKit(q)&&q.phrase.length)?.phrase??firstSong
 if(!notes.length)return
 const age=current-echoAt
 const crest=reduced?-1:age*1.06
 const tint=echo?ice:lemon
 let prior
 for(let i=0;i<notes.length;i++){
  const n=notes[i],pitch=n.pitch??n.p??n
  if(call&&current<(echo?n.begin:n.born??n.time))break
  const u=notes.length===1?.5:i/(notes.length-1)
  const x=365+u*550
  const middle=10+53*smooth(.02,.84,u)-23*smooth(.87,1,u)
  const y=middle+(7-pitch)*(5.7-3.8*smooth(.38,1,u))+bend(x)
  const pulse=crest<0?0:exp(-(((u-crest)/.15)**2))
  if(prior)line(c,...prior,x,y,rgb(tint,.54+.38*pulse),1.25+1.6*pulse)
  prior=[x,y]
  const jewel=notes.length<=12&&i%4===0
  if(jewel)ring(c,x,y,10+3*pulse,rgb(gold,.6),1.3)
  const r=(jewel?8:notes.length<15?4.2:3.3)+5*pulse+voice
  sparkle(c,x,y,r+.9*cos(phase*2.2+i),echo?1:0)
  dot(c,x,y,1.9+pulse,'#fff5cb')
 }
 if(!reduced){
  const shut=1-smooth(0,.19,abs((current+2.5)%10.8-5))
  if(shut>0){
   c.save();c.globalCompositeOperation='source-over';c.globalAlpha=shut
   mark(c,'M255 102 Q275 83 301 100 Q281 118 255 102Z','#11233d')
   mark(c,'M254 101 Q275 112 301 99',null,lemonGold,2)
   c.restore()
  }
 }
}
// The current unwinds from the actual fluke tips in local swimming
// coordinates. Let it recede when the player lifts their hand.
function flukeCurrent(c,bend,phase,voice){
 if(reduced||voice<.035)return
 const tint=podVoices[soloVoiceIds[soloVoice]].tint
 c.save();c.globalCompositeOperation='lighter'
 for(const [x,y,length] of [[884,-190,515],[1215,-156,360]]){
  const start=y+bend(x)
  const g=linear(c,x,0,x+length,0,rgb(lemon,.86*voice),rgb(tint,.65*voice),rgb(tint,0))
  for(let j=-1;j<=1;j++){
   const p=new Path2D();p.moveTo(x,start)
   p.bezierCurveTo(x+123,start-85+26*j,x+length*.55,start+130*sin(phase+j*.27),x+length,start-40+j*13)
   stroke(c,p,g,j?1.1:2.35)
  }
  sparkle(c,x,start,voice*14,1)
 }
 c.restore()
}
function mother(c,t,a){
 const z=clamp(min(W/1470,H/1040),.46,1.06)
 const ph=1.81+t*.687
 const scale=z*(.959+.038*sin(t*.211+.31)),roll=.038*sin(t*.286+.48)+.002+livePlay.tilt
 const x=800+W*(.024*sin(.184*t+.28)+px*.019)-scale*578
 const y=Y+H*.289+z*(sin(t*.45-.31)*17+py*19+3*cos(t*.69)-14*sin(ph-.88)+livePlay.lift)+max(0,H-W)*.054
 const len=1-.035*(1+sin(ph-.76))
 const faceX=x+scale*(276*len*cos(roll)-100*sin(roll)),faceY=y+scale*(100*cos(roll)+276*len*sin(roll))
 const glowA=clamp(a+max(livePlay.glow,livePlay.energy*.8)*.65)
 c.save();c.globalCompositeOperation='lighter'
 // Fine particles stream behind the animal, flowing away from the beating tail.
 for(let j=0,tailCount=isMobile?48:178;j<tailCount;j++){
  let v=(j*.2787+t*.087)%1,aa=.14+v*5+j*.83
  let ox=x+z*(206+1113*v),oy=y+z*(138+sin(v*6.4+t*.73)*64+(65+112*v)*cos(j*15.625)-86*v)
  let sz=(1.3+sin(aa+t))*min(1,3*(1-v))
  sparkle(c,ox,oy,sz,j%2)
 }
 halo(c,x+scale*519,y+106*scale,630*scale,skyBlue,.15,285*scale)
 c.restore()
 swim(c,x,y,scale,roll,ph,glowA)
 if(glowA>.015){
  c.save();c.globalCompositeOperation='lighter'
  halo(c,faceX,faceY,144*z,gold,glowA*.17)
  c.restore()
 }
 return [faceX,faceY]
}
// A note touches down directly under its star. High pitches fall close
// to the horizon. No particle clock or second set of performance events.
function noteRipples(c,t){
 if(reduced||edit)return
 c.save();c.globalCompositeOperation='lighter'
 const drop=(p,at,tint)=>{
  const u=(t-at)/1.85
  if(u<0||u>1)return
  const x=X+W*p.x,y=sea+D*(.08+.42*(1-p.pitch/15)+u*.09)
  const r=(8+u*139)*clamp(W/1400,.6,1.1),alpha=(1-u)**2
  halo(c,x,y,r+38,tint,alpha*.49,14+u*15)
  for(let j=0;j<2;j++){
   c.beginPath();c.ellipse(x,y,r*(1+j*.4),r*(.09+j*.04),0,0,TAU)
   c.strokeStyle=rgb(tint,alpha*(j?.48:.87));c.lineWidth=1.6;c.stroke()
  }
  sparkle(c,x,y,9*alpha,tint===gold?2:1)
 }
 let ripples=0
 for(const s of trails){
  if(t<s.born||t>s.stop+1.85)continue
  for(const p of s.points){
   if(isMobile&&++ripples>40)break
   drop(p,p.time,gold)
   if(p.begin!=null)drop(p,p.begin,ice)
  }
  if(s.reply)for(const p of s.reply){
   if(isMobile&&++ripples>40)break
   drop(p,p.begin,p.kept?ice:seafoam)
  }
 }
 c.restore()
}
function render(t){
 current=t;tendCrossing()
 const c=ctx
 c.setTransform(1,0,0,1,0,0)
 c.globalCompositeOperation='source-over';c.globalAlpha=1;c.shadowBlur=0;c.setLineDash?.([])
 frame();queue(t);tendPod(t)
 let step=reduced?0:t
 px+=((reduced?0:aimX)-px)*.044;py+=((reduced?0:aimY)-py)*.05
 livePlay.glow+=((livePlay.active?1:0)-livePlay.glow)*(reduced||paused?1:livePlay.active?.16:.05)
 livePlay.lift+=((livePlay.active?(.5-livePlay.y)*90:0)-livePlay.lift)*(reduced||paused?1:.08)
 livePlay.tilt+=((livePlay.active?(livePlay.y-.5)*.2:0)-livePlay.tilt)*(reduced||paused?1:.08)
 livePlay.energy*=(reduced||paused?0:.982)
 if(livePlay.active&&!paused){
  const stepInterval=mix(.6,.28,livePlay.wiggle)
  if(t-livePlay.ringAt>=stepInterval){
   livePlay.ringAt=t;echoAt=t;echoNote=livePlay.pitch;songForce=.65+.35*max(livePlay.speed,livePlay.wiggle)
  }
 }
 respond=songForce*clamp(exp(-max(0,t-echoAt)*2.74)*smooth(-.06,.1,t-echoAt))
 c.save()
 try{
  drawSky(c,step)
  const worldEnergy=max(livePlay.glow,livePlay.energy*.8)
  let glimmer=worldEnergy*(.45+.55*max(livePlay.speed,livePlay.wiggle))
  for(let s of trails)if(t>s.born)glimmer+=smooth(s.born,s.born+4.1,t)*(!Number.isFinite(s.stop)||s===draft?1:1-smooth(s.stop+(s.reply?3:.15),s.stop+(s.reply?9:1.8),t))
  aurora(c,step,clamp(.87*glimmer))
  let face=mother(c,step,respond)
  if(t-echoAt<1.5&&t>=echoAt){
   let r=(t-echoAt)/1.5
   c.save();c.globalCompositeOperation='lighter'
   for(let j=0;j<3;j++)ring(c,...face,16+(161+echoNote*3)*r+j*8,rgb(lemon,.48*songForce*(1-r)**3),1.43)
   c.restore()
  }
  drawShore(c,step)
  drawPod(c,t,step)
  drawWater(c,step)
  noteRipples(c,t)
  drawBoat(c,step,respond);drawFront(c,step);drift(c,step);beatLights(c,t)
  drawConstellationHooks(c,t)
  drawOrbitComet(c,t)
  drawSong(c,t)
  for(let s of trails)route(c,s,t)
  drawLiveAura(c,step)
  drawHold(c)
  drawStudio(c,t,step)
  drawWatermark(c)
 }finally{
  c.restore()
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.shadowBlur=0;c.setLineDash?.([])
 }
}
function pos(ev){
 const r=typeof getSurfRect==='function'?getSurfRect():surface.getBoundingClientRect()
 let x=clamp((ev.clientX-r.left)/max(1,r.width),.018,.982),y=clamp((ev.clientY-r.top)/max(1,r.height),.025,.977)
 aimX=x*2-1;aimY=y*2-1
 return [x,y]
}

