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
function route(c,s,t){
 let a=s.points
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
 let u=s===draft?1:1-smooth(s.stop+(s.reply?.29:0),s.stop+(s.reply?3.88:1.15),t)
 // Your line stays as a faint guide while the whale sings its own version over it.
 if(s.reply)u*=1-.62*smooth(s.answer-.3,s.answer+.5,t)
 let previous=null
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(let i=0;i<a.length;i++){
  let p=a[i],seenAt=s===draft?(p.born??p.time):p.time
  if(t<seenAt)break
  let age=t-p.time,fired=age>=0
  let [x,y]=screen(p.x,p.y),dt=t-(p.begin??1e8),sing=dt>=0
  let pulse=sing?exp(-dt*2.68):fired?exp(-age*4.3):0
  let tint=sing?ice:gold,k=sing?1:2
  c.globalAlpha=u
  if(previous){
   let [bx,by]=previous
   line(c,bx,by,x,y,rgb(tint,.23),5);line(c,bx,by,x,y,rgb(sing?ice:lemon,.77),1.65)
   if(sing&&dt<.57){
    let f=clamp(dt/.3);sparkle(c,mix(bx,x,f),mix(by,y,f),12,1)
   }
  }
  previous=[x,y]
  if(i===a.length-1&&s===draft&&held!==null)line(c,x,y,...screen(aimX*.5+.5,aimY*.5+.5),rgb(lemon,.6),1.5)
  if(pulse>.035){
   let r=16+64*(1-pulse)
   ring(c,x,y,r,rgb(tint,.8*pulse),1.6)
   for(let j=0;j<16;j++){
    let f=j*3.73+i,w=r*(.09+(j*7%19)*.087),l=w*pulse*.5
    line(c,x+w*cos(f),y+w*sin(f),x+(w+l)*cos(f),y+(w+l)*sin(f),rgb(tint,pulse),1.8)
   }
  }
  c.globalAlpha=u*.92
  halo(c,x,y,42+pulse*65,tint,.57)
  sparkle(c,x,y,10+13*pulse,k);dot(c,x,y,3.8,'#fff9de')
  if(sing&&s.stop-t<1.87){
   let v=smooth(s.stop-1.87,s.stop+.55,t),[cx,cy]=screen(s.cx,s.cy)
   for(let j=0;j<7;j++){
    let q=clamp(v-.022*j),k=sin(q*PI)*sin(i*5.3+j*.08)*86
    sparkle(c,mix(x,cx,q)+k,mix(y,cy,q)-92*sin(PI*q),5-j*.54,j%2===0?0:1)
   }
  }
 }
 c.restore()
}
function reply(c,s,t){
 const u=1-smooth(s.stop+.29,s.stop+3.88,t),a=s.reply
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
  if(before){line(c,...before,x,y,rgb(tint,.26),6);line(c,...before,x,y,rgb(tint,.85),1.9)}
  before=[x,y]
  if(dt<0){sparkle(c,x,y,9,1);break}
  if(pulse>.035){
   const r=16+(p.kept?58:84)*(1-pulse)
   ring(c,x,y,r,rgb(tint,.8*pulse),1.6)
   for(let j=0;j<16;j++){
    const f=j*3.73+i,w=r*(.09+(j*7%19)*.087),l=w*pulse*.5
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
function drawConstellationHooks(c,t){
 if(edit)return
 const hooks=getActiveHooks(t),px=W/max(1,surface.clientWidth)
 let beatPulse=0
 if(!reduced&&downbeat!==null&&t>=downbeat){
  beatPulse=exp(-(((t-downbeat)/beat)%1)*4.5)
 }
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 c.font=11.5*px+'px Georgia,"Times New Roman",serif';c.textBaseline='middle';c.textAlign='center'
 hooks.forEach((h,hIdx)=>{
  const tint=h.tint
  let hotHook=livePlay.hoverStar?.hookIdx===hIdx
  if(!hotHook)for(const st of h.stars){
   const ps=hookPulses.get(st.uid)
   if(ps&&t-max(ps.armedAt,ps.fireAt)<1.6){hotHook=true;break}
  }
  const pts=h.stars.map(st=>({...st,pt:screen(st.x,st.y)}))
  const baseA=(hotHook?.56:.25)+.09*beatPulse
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],ps=hookPulses.get(b.uid)
   const edgeBurst=ps&&t>=ps.fireAt?exp(-(t-ps.fireAt)*3.2):0
   line(c,...a.pt,...b.pt,rgb(tint,clamp(baseA*.35+edgeBurst*.32)),4.4+edgeBurst*2.4)
   line(c,...a.pt,...b.pt,rgb(tint,clamp(baseA+edgeBurst*.55)),1.35+edgeBurst*.9)
  }
  const cx=pts.reduce((s,p)=>s+p.pt[0],0)/pts.length
  const minY=Math.min(...pts.map(p=>p.pt[1])),maxY=Math.max(...pts.map(p=>p.pt[1]))
  const portrait=W/max(1,H)<.9
  const labelY=portrait?minY-18*px:((hIdx===2||minY<Y+92*px)?maxY+24*px:minY-24*px)
  c.fillStyle=rgb(tint,hotHook?.66:.28)
  c.fillText(h.label,cx,clamp(labelY,Y+(portrait?62:56)*px,sea-24*px))
  for(const p of pts){
   const [sx,sy]=p.pt,isHover=livePlay.hoverStar?.uid===p.uid,ps=hookPulses.get(p.uid)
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
   const haloR=26+8*beatPulse+(isHover?18:0)+46*fire+(p.kind==='bloom'?8:0)
   const haloA=clamp(.22+.08*beatPulse+(isHover?.28:0)+.5*fire)
   halo(c,sx,sy,haloR,tint,haloA)
   if(p.kind==='anchor'){
    const dr=(9+2*beatPulse+(isHover?3:0)+12*fire)*px
    c.beginPath();c.moveTo(sx,sy-dr);c.lineTo(sx+dr,sy);c.lineTo(sx,sy+dr);c.lineTo(sx-dr,sy);c.closePath()
    c.strokeStyle=rgb(gold,clamp(.38+.24*beatPulse+(isHover?.34:0)+.5*fire));c.lineWidth=(1.35+fire)*px;c.stroke()
   }else if(p.kind==='bloom'){
    ring(c,sx,sy,(10.5+1.5*beatPulse+(isHover?2.5:0))*px,rgb(tint,clamp(.34+(isHover?.3:0)+.45*fire)),1.15*px)
    ring(c,sx,sy,(15.5+2*beatPulse+(isHover?3:0))*px,rgb(tint,clamp(.18+(isHover?.22:0)+.4*fire)),.95*px)
   }else if(p.kind==='comet'){
    c.beginPath();c.arc(sx,sy,(13+3*fire)*px,.6*PI,1.35*PI)
    c.strokeStyle=rgb(tint,clamp(.36+(isHover?.34:0)+.55*fire));c.lineWidth=(1.4+fire)*px;c.stroke()
   }
   sparkle(c,sx,sy,6.5+1.4*beatPulse+(isHover?3.2:0)+11*fire,hIdx===1?2:1)
   dot(c,sx,sy,2.1+(isHover?1:0)+1.6*fire,'#fff9de')
   if(isHover){
    ring(c,sx,sy,15+2.5*sin(t*5),rgb(tint,.68),1.3)
    c.fillStyle=rgb(lemon,.92)
    const tag=p.kind==='anchor'?' · Anchor':p.kind==='bloom'?' · Bloom':p.kind==='comet'?' · Comet':''
    c.fillText(tuning.names[p.deg%5]+tag,sx,sy-22*px)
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
  const oStep=orbitComet.feel===1?beat/2:orbitComet.feel===2?beat/3:step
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
 if(livePlay.glow<=.02)return
 const [x,y]=screen(livePlay.x,livePlay.y),g=livePlay.glow,e=max(livePlay.speed,livePlay.wiggle)
 const tint=podVoices[soloVoiceIds[soloVoice]].tint
 c.save();c.globalCompositeOperation='lighter'
 c.globalAlpha=g*(.7+.3*sin(t*7))
 halo(c,x,y,88+56*e,tint,.48*g)
 sparkle(c,x,y,14+10*e+4*livePlay.wiggle*sin(t*22),1)
 ring(c,x,y,22+28*e+8*sin(t*9),rgb(tint,.65*g),1.6)
 if(livePlay.harm){
  const [hx,hy]=screen(livePlay.x,max(.04,livePlay.y-.095))
  line(c,x,y,hx,hy,rgb(seafoam,.45*g),1.4)
  halo(c,hx,hy,52,seafoam,.35*g)
  sparkle(c,hx,hy,10+6*e,2)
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
 for(let j=0;j<178;j++){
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
  halo(c,faceX,faceY,144*z,gold,glowA*.33)
  c.restore()
 }
 return [faceX,faceY]
}
function render(t){
 current=t;tendCrossing();frame();queue(t);tendPod(t)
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
 const c=ctx
 drawSky(c,step)
 const worldEnergy=max(livePlay.glow,livePlay.energy*.8)
 let glimmer=worldEnergy*(.45+.55*max(livePlay.speed,livePlay.wiggle))
 for(let s of trails)if(t>s.born)glimmer+=smooth(s.born,s.born+4.1,t)*(s===draft?1:1-smooth(s.stop+(s.reply?3:.15),s.stop+(s.reply?9:1.8),t))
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
 drawBoat(c,step,respond);drawFront(c,step);drift(c,step);beatLights(c,t)
 drawConstellationHooks(c,t)
 drawOrbitComet(c,t)
 drawSong(c,t)
 for(let s of trails)route(c,s,t)
 drawLiveAura(c,step)
 drawHold(c)
 drawStudio(c,t,step)
 drawWatermark(c)
}
function pos(ev){
 const r=surface.getBoundingClientRect()
 let x=clamp((ev.clientX-r.left)/r.width,.018,.982),y=clamp((ev.clientY-r.top)/r.height,.025,.977)
 aimX=x*2-1;aimY=y*2-1
 return [x,y]
}

