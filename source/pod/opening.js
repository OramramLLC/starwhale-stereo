const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let trails=[],draft=null,held=null,keyboard=false,cache=[],autoEnd=0
let index=0,previous=performance.now(),start=previous,paused=false,frozen=0,raf=0,current=0
let px=0,py=0,aimX=0,aimY=0,respond=0,echoAt=-1e3,echoNote=0
let downbeat=null,demoBar=null,gesture=null,tapChain=[]
const maxNotes=64,maxTrailPoints=isMobile?24:36
const now=()=>paused?frozen:music?.part?.clock??(performance.now()-start)/1000
// The backing never restarts on a new call. The duet borrows whole bars from it.
function barAt(n){
 if(demoBar===null||n<demoBar)return [n,false]
 const i=n-demoBar
 return i<18?[i,true]:[i-16,false]
}
function startBeat(defer=false){
 if(paused)pause(false)
 listen()
 if(!music?.part){
  downbeat=now()
  music?.launch(downbeat,false)
  songLevel=null
 }
 if(!defer)music?.part?.pump()
}
function change(){options.change?.()}
function storePhrase(){
 options.remember?.(cache,stepNotes())
 change()
}
const screen=(x,y)=>[X+W*x,Y+H*y]
const degree=y=>clamp(Math.round((.86-y)*16)+1,0,15)
const rowY=p=>.86-(p-1)/16
function createTrail(t){
 if(demoBar!==null&&autoEnd)silenceShow()
 const s={id:index++,born:t,points:[],seq:0,answer:Infinity,stop:Infinity,stepped:false},maxTrails=isMobile?6:8
 if(trails.length>=maxTrails){
  const live=new Set(draft?[draft]:[])
  if(typeof strokes!=='undefined')for(const g of strokes.values())if(g.trail)live.add(g.trail)
  let oldIdx=trails.findIndex(q=>!live.has(q)&&Number.isFinite(q.stop)&&q.stop<t)
  if(oldIdx<0)oldIdx=trails.findIndex(q=>!live.has(q))
  if(oldIdx>=0)trails.splice(oldIdx,1)
 }
 trails.push(s)
 return s
}
function begin(t){
 // Placing a new star ends the composed duet.
 draft=createTrail(t)
}
function addNote(x,y,t,force=false,vel=1,pitchOverride=null,bornAt=t,meta=null,targetTrail=draft){
 if(!targetTrail)return null
 let a=targetTrail.points,last=a.at(-1)
 if(targetTrail.stepped&&a.length>=maxNotes)return null
 let pitch=pitchOverride!=null?clamp(Math.round(pitchOverride),0,15):degree(y),dist=last?hypot((x-last.x)*W,(y-last.y)*H):0
 if(last&&!force){
  let elapsed=t-last.time
  if(elapsed<.089||dist<22||(dist<75&&pitch===last.pitch&&elapsed<.45)||(dist<51&&elapsed<.22))return null
 }
 if(!targetTrail.stepped){
  while(a.length>=maxTrailPoints){
   a.shift()
   if(typeof strokes!=='undefined')for(const g of strokes.values())if(g.trail===targetTrail&&g.first>0)g.first--
  }
 }
 const seq=targetTrail.seq??a.length
 targetTrail.seq=seq+1
 let v=last?(seq%3===0?.94:.78)*vel:vel
 const pt={x,y,born:bornAt,time:t,pitch,v,seq,...(meta??{})}
 a.push(pt)
 return pt
}
// Each performance improvises afresh. An export repeats the answer you last heard.
let salt=floor(performance.now()*7)%9973,lastVoice=null,fixedVoice=null
function capturePhrase(points,born=points[0]?.time??0){
 if(!points?.length)return null
 const primary=[...points].sort((a,b)=>a.time-b.time)
 const raw=[]
 for(const pt of primary){
  raw.push({time:pt.time,pitch:pt.pitch,x:pt.x,y:pt.y})
  if(pt.extras?.length)for(const ex of pt.extras)raw.push({time:ex.time,pitch:ex.pitch,x:ex.x,y:ex.y})
 }
 raw.sort((a,b)=>a.time-b.time)
 const unit=(soloFeel===0||soloFeel===1)&&soloSnap?1:.5
 const quant=raw.map(n=>({...n,q:Math.round(timeToStep(n.time)/unit)*unit}))
 const firstQ=quant[0].q,barBase=downbeat!==null?floor(firstQ/16)*16:firstQ
 const shifted=[],spotMap=new Map()
 for(const n of quant){
  const j=Math.round((n.q-barBase)*2)/2
  if(j<0||j>=64)continue
  const p=clamp(Math.round(n.pitch),0,15),k=j+':'+p
  shifted.push({j,p})
  if(!spotMap.has(k))spotMap.set(k,[clamp(n.x,.04,.96),clamp(n.y,0,1)])
 }
 if(!shifted.length)return null
 const lastJ=shifted.reduce((m,n)=>max(m,n.j),0)
 const bars=lastJ<16?1:lastJ<32?2:4
 const memory=phrased(shifted,bars*16,hasChords(shifted),true)
 if(!memory.length)return null
 const keepsake=memory.map(({j,d,p})=>({j,d:min(d,6),p}))
 const spots=memory.map((n,i)=>{
  const hit=spotMap.get(n.j+':'+n.p)
  if(hit)return hit
  const from=primary[min(i,primary.length-1)]
  return [clamp(from.x,.04,.96),clamp(from.y,0,1)]
 })
 const cx=primary.reduce((m,p)=>m+p.x,0)/primary.length,cy=primary.reduce((m,p)=>m+p.y,0)/primary.length
 const key=signature({points:primary})
 lastPhrase={key,memory,keepsake,spots,bars,cx,cy,voice:soloVoiceIds[soloVoice],octave:effectiveOct()}
 const born0=min(born,primary[0].time)
 cache=primary.slice(0,maxNotes).map(p=>[+p.x.toFixed(4),+p.y.toFixed(4),+min(20,max(0,p.time-born0)).toFixed(3)])
 return lastPhrase
}
function serial(s){return s.points.map(p=>[+p.x.toFixed(4),+p.y.toFixed(4),+min(20,p.time-s.born).toFixed(3)])}
function stepNotes(){
 if(!draft?.stepped)return []
 return draft.points.map((p,i)=>[+p.x.toFixed(4),+p.y.toFixed(4),+(i*beat/2).toFixed(3)])
}
function close(t,shortTap=false,allPoints=null){
 if(typeof strokes==='undefined'||!strokes.size)music?.part?.soloRelease(shortTap,false)
 livePlay.active=false
 const pts=(allPoints?.length?allPoints:draft?.points)??[]
 if(!pts.length){draft=null;keyboard=false;held=null;return}
 if(draft?.stepped&&!allPoints?.length){submit();return}
 let srcPts=pts
 if(pts.length===1&&shortTap){
  const p=pts[0]
  if(tapChain.length&&t-tapChain.at(-1).time<2.2&&tapChain.length<maxNotes)tapChain.push(p)
  else tapChain=[p]
  while(tapChain.length>1&&p.time-tapChain[0].time>=bar*4)tapChain.shift()
  srcPts=tapChain
  capturePhrase(tapChain,tapChain[0].time)
 }else{
  tapChain=[]
  capturePhrase(pts,pts[0].born??pts[0].time)
 }
 lastTrace=srcPts.map(p=>({x:p.x,y:p.y,slot:p.slot??clamp(p.pitch/15,0,1),kind:p.kind??'normal',uid:p.uid??null,tint:p.tint??null,deg:p.pitch}))
 if(draft){
  draft.answer=t;draft.reply=null;draft.stop=max(t,draft.points.at(-1)?.time??t)+.22
  draft=null
 }
 keyboard=false;held=null
 storePhrase()
}
function good(a){
 return Array.isArray(a)&&a.length>=1&&a.length<=maxNotes&&a.every((p,i)=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=1&&p[1]>=0&&p[1]<=1&&p[2]>=0&&p[2]<=20&&(!i||p[2]>=a[i-1][2]))
}
function restore(a,unfinished){
 if(held!==null||draft||autoEnd||downbeat!==null)return
 cache=good(a)?a:[]
 if(good(unfinished)){
  begin(now());draft.stepped=true
  draft.points=unfinished.map(([x,y])=>({x,y,pitch:degree(y),time:draft.born}))
 }
}
restore(options.saved,options.unfinished)
function discard(){
 if(typeof strokes!=='undefined'){strokes.clear();livePlay.pointers.clear()}
 music?.part?.soloRelease(true,true)
 livePlay.active=false
 trails=trails.filter(s=>s!==draft)
 draft=null;held=null;gesture=null;keyboard=false
}
function undo(all=false){
 if(!draft?.stepped||held!==null)return
 if(all||draft.points.length===1)discard()
 else draft.points.pop()
 storePhrase()
}
function submit(){
 if(!draft?.stepped||held!==null)return
 cache=stepNotes()
 discard()
 play(true)
 storePhrase()
}
// Each line is two bars of call. The second voice answers two bars later.
// Onset, pentatonic degree, accent. A short-long-short figure returns in all four lines.
const etude=[
 [[0,5,1],[3,7,.89],[6,8,1],[8,9,.91],[11,8,.75],[14,7,.81],[16,6,1],[20,5,.86],[23,4,.79],[26,5,1]],
 [[0,5,1],[3,7,.91],[6,8,1],[8,9,.91],[11,10,1],[14,9,.75],[16,8,1],[19,7,.8],[22,6,.91],[26,8,.96]],
 [[0,9,1],[3,10,.88],[6,11,1],[10,10,.78],[12,9,.96],[15,8,.84],[18,7,1],[20,8,.81],[22,9,.87],[25,10,.81],[28,11,1]],
 [[0,10,1],[3,9,.85],[6,8,.94],[8,7,.87],[11,5,.79],[14,7,.87],[16,8,1],[20,7,.81],[23,6,.81],[26,5,1]]
]
function scoreAt(origin,custom=null){
 if(custom?.length){
  const s={born:origin,part:0,points:custom.map(([x,y,t])=>({x,y,pitch:degree(y),time:origin+t}))}
  s.answer=origin
  s.reply=s.points.map((p,i,a)=>({
   x:p.x,y:p.y,pitch:p.pitch,kept:true,begin:p.time,
   len:i<a.length-1?max(.14,a[i+1].time-p.time):.85
  }))
  s.stop=s.reply.at(-1).begin+s.reply.at(-1).len
  const limit=origin+Math.ceil(max(bar,s.stop-origin-.104)/bar)*bar
  return {score:[s],end:limit+2.7,limit,show:false}
 }
 const score=etude.map((line,k)=>{
  let born=origin+(2+k*4)*bar,answer=born+bar*2
  let points=line.map(([j,pitch,v],i)=>{
   let u=i/(line.length-1),x=k%2?.83-.646*u:.17+.646*u
   let y=.86-(pitch-1)/16
   let shift=stepTime(j),len=i<line.length-1?stepTime(line[i+1][0])-shift:step*(31-j)
   return {x,y,pitch,v,time:born+shift,begin:answer+shift,len}
  })
  const mean=key=>points.reduce((sum,p)=>sum+p[key]/points.length,0)
  return {born,answer,points,part:k,cx:mean('x'),cy:mean('y'),stop:answer+bar*2-step}
 })
 return {score,end:origin+50,limit:origin+50,show:true}
}
function programAudio(m,arrangement,t){
 const part=m.launch(t,arrangement.show)
 for(let s of arrangement.score)part.add(s.points,s.part,false,s.reply)
 part.limit(arrangement.limit)
 part.pump()
}
function play(useLast=false){
 if(draft||held!==null)return
 music?.part?.soloRelease(true,true)
 livePlay.active=false
 startBeat(true)
 const t=now(),part=music?.part
 part?.cancelLead()
 const isPhrase=useLast&&cache.length>0
 let at
 if(isPhrase){
  at=downbeat+beat*Math.ceil((t-downbeat+.095)/beat)
 }else{
  demoBar=part?.nextBar??0
  at=downbeat+demoBar*bar
 }
 const set=scoreAt(at,isPhrase?cache:null)
 trails=trails.filter(s=>s.stop<t-3).slice(-3)
 trails.push(...set.score.map(s=>({...s,id:index++,preview:isPhrase?t:null})))
 echoAt=-1e3
 for(const s of set.score)part?.add(s.points,s.part,false,s.reply)
 part?.pump()
 autoEnd=set.score.at(-1).stop+.06
 change()
}
function silenceShow(){
 autoEnd=0;echoAt=-1e3
 let t=now()
 if(demoBar!==null&&(t-downbeat)/bar<demoBar+18)demoBar=null
 trails=trails.filter(s=>s.stop<t||s===draft)
 music?.part?.cancelLead()
 change()
}
function queue(t){
 for(let s of trails){
  if(s===draft||!s.reply)continue
  for(let p of s.reply){
   if(!p.sung&&t>=p.begin-.012){
    p.sung=true;echoAt=p.begin;echoNote=p.pitch;songForce=1
   }
  }
 }
}
function beatLights(c,t){
 if(reduced||downbeat===null||t<downbeat)return
 const local=t-downbeat,b=floor(local/bar),stamp=local-b*bar
 const g=groove(...barAt(b))
 let hit=Math.max(0,...g.kicks.map(k=>stamp>=stepTime(k)?exp(-8*(stamp-stepTime(k))):0))
 // Follow written kicks when the player takes the rhythm into their own hands.
 if(!backingOn||grooveChoice===ownMix){
  const pulse=c=>{
   if(c.hushed||c.leaving!=null||!isKit(c))return
   const kick=c.heard.findLast(n=>n.p<2&&n.t<=t)
   if(kick)hit=max(hit,exp(-8*(t-kick.t)))
  }
  pod.forEach(pulse);if(useTracks())tracks.forEach(pulse)
 }
 c.save();c.globalCompositeOperation='lighter'
 c.globalAlpha=g.force*hit*.46
 halo(c,boatX+46,boatY-36,89,gold,.52)
 halo(c,boatX,boatY+18,178,gold,.37,26)
 beatPlace(c,hit*g.force,t)
 c.globalAlpha=g.force*.82
 const beatIndex=floor(local/(beat/2))
 for(let j=0;j<5;j++){
  let k=beatIndex-j
  if(k<0)continue
  let angle=-PI/2+k*PI/6
  let r=mr+48
  if(my+r*sin(angle)>sea-4)continue
  sparkle(c,mx+r*cos(angle),my+r*sin(angle),max(0,9-1.5*j-(local%(beat/2))*5),k%2?1:0)
 }
 c.restore()
}
