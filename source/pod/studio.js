// THE STUDIO
// Open a calf and the sky becomes its page. Time runs left to right, pitch rises, and the
// calf swims through its own stars with the rest of the pod still playing.
// Every row is a note of the pod's own five-note scale, so nothing can be out of key.
let edit=null,veil=0
const stage=[.13,.7]
const isKit=c=>!!podVoices[c?.voice]?.kit
const rowName=(c,p)=>podVoices[c.voice].rows?.[floor(p/2)]??tuning.names[p%5]
function strokeName(c,p){
 const v=podVoices[c.voice]
 if(v.kit?.[floor(p/2)][1]?.startsWith('open'))return p%2?'Open hat':'Closed hat'
 return rowName(c,p)
}
const steps=c=>c.bars*16,snap=c=>edit?.calf===c?edit.grid:(c.bars===1?1:2)
// On narrow screens keep no more than 32 columns under a fingertip.
function pageCount(c){
 const columns=surface.clientWidth<=700?32:64
 return max(1,steps(c)/(columns*snap(c)))
}
function viewRange(c){
 const pages=pageCount(c),span=steps(c)/pages
 return [min(edit?.page??0,pages-1)*span,span]
}
const gridLeft=.085,gridWide=.865
const gridX=(c,j)=>{const [v0,span]=viewRange(c);return gridLeft+gridWide*(j-v0+snap(c)/2)/span}
const gridY=p=>stage[1]-(p+.5)/16*(stage[1]-stage[0])
function cellAt(c,x,y){
 const s=snap(c),[v0,span]=viewRange(c),col=clamp(floor((x-gridLeft)/gridWide*span/s),0,roundToInt(span/s)-1)
 return {j:v0+col*s,p:clamp(floor((stage[1]-y)/(stage[1]-stage[0])*16),0,15)}
}
const roundToInt=x=>Math.max(1,Math.round(x))
// Stars are held until the next one, up to a dotted quarter, with the loop's end wrapping round.
function hasChords(list){
 const seen=new Set()
 for(const n of list){const k=Math.round(n.j*2);if(seen.has(k))return true;seen.add(k)}
 return false
}
function phrased(list,total,poly=false,sustain=!poly){
 if(poly){
  const seen=new Set(),out=[]
  for(const n of list){
   const j=Math.round(n.j*2)/2,p=clamp(Math.round(n.p),0,15),k=j+':'+p
   if(j>=0&&j<total&&!seen.has(k)){seen.add(k);out.push({j,p,d:1})}
  }
  out.sort((u,v)=>u.j-v.j||u.p-v.p)
  if(sustain&&out.length){
   const times=[],tIdx=new Map()
   for(const n of out)if(!tIdx.has(n.j)){tIdx.set(n.j,times.length);times.push(n.j)}
   for(const n of out){
    const ti=tIdx.get(n.j)
    n.d=clamp((times[ti+1]??times[0]+total)-n.j,.5,6)
   }
  }
  return out
 }
 // A drum chord switched to a melodic voice becomes one pitch at that instant.
 const norm=list.map(({j,p})=>({j:Math.round(j*2)/2,p:clamp(Math.round(p),0,15)})).filter(n=>n.j>=0&&n.j<total)
 const a=[...new Map(norm.map(n=>[n.j,n])).values()].sort((u,v)=>u.j-v.j)
 a.forEach((n,i)=>{n.d=clamp((a[i+1]?.j??a[0].j+total)-n.j,.5,6)})
 return a
}
const drumPresets=[
 {name:'Pocket',notes:[[0,0],[0,12],[2,12],[4,2],[4,12],[6,12],[8,12],[10,0],[10,12],[12,2],[12,10],[12,13],[14,12],[14,14],[15,8]]},
 {name:'Snare Roll',notes:[[0,0],[0,12],[2,12],[4,3],[4,12],[6,0],[6,12],[8,0],[8,12],[10,12],[12,3],[12.5,3],[13,2],[13.5,3],[14,3],[14.5,2],[15,3],[15.5,3]]},
 {name:'Trap 32nd',notes:[[0,0],[0,12],[2,12],[3,12],[3.5,12],[4,12],[6,0],[6,12],[7,12],[7.5,12],[8,3],[8,11],[8,12],[10,0],[10,12],[11,12],[11.5,12],[12,12],[13,12],[13.5,12],[14,0],[14,12],[14.5,12],[15,12],[15.5,13]]},
 {name:'4-Floor',notes:[[0,0],[0,12],[2,13],[2,14],[4,0],[4,2],[4,10],[4,12],[6,13],[6,14],[8,0],[8,12],[10,13],[10,14],[12,0],[12,2],[12,10],[12,12],[14,13],[14,14],[15,4]]},
 {name:'Breakbeat',notes:[[0,0],[0,12],[2,0],[2,12],[4,3],[4,12],[6,12],[7,2],[8,12],[9,3],[10,0],[10,13],[12,3],[12,10],[14,5],[14,12],[15,2],[15.5,12]]},
 {name:'Tidepool',notes:[[0,0],[0,12],[1,14],[2,6],[3,8],[4,2],[4,12],[5,15],[6,0],[6,7],[7.5,2],[8,12],[9,1],[9,8],[10,6],[11,14],[12,2],[12,13],[13,7],[14,5],[14,12],[15,4],[15.5,7]]},
 {name:'808 Bounce',notes:[[0,0],[0,12],[2,12],[3,0],[4,10],[4,12],[6,12],[7,6],[8,0],[8,12],[9.5,0],[10,12],[11,14],[12,10],[12,12],[14,0],[14,12],[15,7],[15.5,12]]},
 {name:'Lo-Fi Swing',notes:[[0,0],[0,14],[2,12],[4,2],[4,12],[6,14],[7,8],[8,0],[9,12],[10,0],[10,14],[12,2],[12,12],[14,13],[15,9]]},
 {name:'DnB Amen',notes:[[0,0],[0,12],[2,0],[2,12],[4,3],[4,12],[6,12],[7,2],[8,12],[9,2],[10,0],[10,12],[11,0],[12,3],[12,12],[14,13],[14.5,12],[15,2],[15.5,12]]},
 {name:'Afro 12/8',notes:[[0,0],[0,8],[0,14],[2,6],[3,8],[4,4],[4,14],[6,0],[6,7],[8,8],[8,12],[10,6],[10,14],[11,8],[12,2],[12,10],[14,7],[14,14],[15,6]]}
]
function refresh(){if(here&&(paused||reduced))render(now())}
function openCalf(c){
 if(draft||!c||c.leaving!==null||edit?.calf===c)return
 music?.part?.soloRelease(true,true);orbitComet=null;livePlay.active=false;livePlay.hover=false;livePlay.hoverStar=null
 if(edit)closeCalf()
 if(downbeat===null)startBeat()
 if(demoBar!==null&&autoEnd)silenceShow()
 hovered=null;surface.style.cursor=''
 notice=null
 const fine=c.phrase.some(n=>n.j%1)
 edit={calf:c,history:[],cursor:null,hover:null,act:null,grid:fine?.5:isKit(c)||c.bars===1||c.phrase.some(n=>n.j%2)?1:2,page:0}
 if(c.hushed)hush(c,false,true)
 c.heard.length=0
 music?.part?.refocus(c)
 refresh();change()
}
function closeCalf(){
 if(!edit)return
 const c=edit.calf
 edit=null;surface.style.cursor=''
 music?.part?.rejoin(c)
 if(c.slot==null&&c.leaving===null)announce(c.phrase.length?'Back in the loop.':'This calf is resting. Hold it to give it a song.',4)
 refresh();change()
}
function remember(){
 const c=edit.calf
 edit.history.push(JSON.stringify([c.phrase,c.bars]))
 if(edit.history.length>80)edit.history.shift()
}
// The first change makes the song the calf's own. It then repeats exactly as written.
function write(notes,bars=edit.calf.bars){
 const c=edit.calf,kit=isKit(c)
 c.bars=bars;c.phrase=phrased(notes,bars*16,kit||hasChords(notes),!kit);c.answer=c.phrase
 edit.page=min(edit.page,pageCount(c)-1)
 if(!c.custom){c.custom=true;c.key='own '+c.id;c.home=0}
 refresh();change()
}
function setStudioGrid(g){
 const c=edit?.calf
 if(!c||![2,1,.5].includes(g)||edit.grid===g)return
 edit.grid=g
 edit.page=0
 if(edit.cursor){
  const [v0,span]=viewRange(c)
  edit.cursor.j=clamp(v0+Math.round((edit.cursor.j-v0)/g)*g,v0,v0+span-g)
 }
 refresh();change()
}
function setStudioPage(pg){
 const c=edit?.calf
 if(!c||!Number.isInteger(pg)||pg<0||pg>=pageCount(c))return
 edit.page=pg;edit.hover=null;edit.cursor=null;refresh();change()
}
function applyFxPreset(idx){
 const c=edit?.calf,p=fxPresets[idx]
 if(!c||!p)return
 c.fx=p.fx;c.amount=p.amount
 music?.part?.refit(c);music?.part?.fxAmount(c);change()
}
function applyDrumPreset(idx){
 const c=edit?.calf,pr=drumPresets[idx]
 if(!c||!pr||!isKit(c))return
 remember()
 const list=[]
 for(let b=0;b<c.bars;b++)for(const [j,p] of pr.notes)list.push({j:j+b*16,p})
 if(pr.notes.some(([j])=>j%1))edit.grid=.5
 write(list,c.bars)
}
function undoSong(){
 if(!edit?.history.length)return
 const [notes,bars]=JSON.parse(edit.history.pop())
 write(notes,bars)
}
function clearSong(){if(edit?.calf.phrase.length){remember();write([])}}
function setBars(bars){
 const c=edit?.calf
 if(!c||c.bars===bars)return
 remember()
 let list=c.phrase.filter(n=>n.j<bars*16)
 // A longer page begins with the tune repeated, so the music carries on while you vary it.
 for(let k=c.bars;k<bars;k+=c.bars)list=list.concat(c.phrase.map(n=>({...n,j:n.j+k*16})))
 edit.page=0;edit.cursor=null
 write(list,bars)
}
function setVoice(i){
 const c=edit?.calf
 if(!c||!podVoices[i]||c.voice===i)return
 const wasKit=isKit(c)
 tuneVoice(c,i)
 const kit=isKit(c)
 if(kit&&edit.grid>1)edit.grid=1
 c.phrase=phrased(c.phrase,c.bars*16,kit||(!wasKit&&hasChords(c.phrase)),!kit);c.answer=c.phrase
 music?.part?.revoice?.(c)
 refresh();change()
}
function setOctave(v){if(edit){edit.calf.octave=clamp(v,-1,1);change()}}
function setTone(v){if(edit){edit.calf.tone=clamp(v);music?.part?.tint(edit.calf);change()}}
function setFx(i){
 const c=edit?.calf
 if(!c||!fxNames[i])return
 c.fx^=1<<i;music?.part?.refit(c);change()
}
function setAmount(v){if(edit){edit.calf.amount=clamp(v);music?.part?.fxAmount(edit.calf);change()}}
// Where the groove is within this calf's loop, in sixteenths.
function playhead(c,t){
 const local=max(0,t-downbeat),n=floor(local/bar)
 const pair=floor((local-n*bar)/(2*step)),within=local-n*bar-pair*2*step
 const j=within<step+swing?within/(step+swing):1+(within-step-swing)/(step-swing)
 return barAt(n)[0]%c.bars*16+pair*2+j
}

// Pointer: touch empty sky to add, keep going to paint, drag a star to move it, tap it to remove.
function studioPoint(ev){
 const r=surface.getBoundingClientRect()
 return [(ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height,r]
}
function starAt(ev){
 const c=edit.calf,[x,y,r]=studioPoint(ev),[v0,span]=viewRange(c)
 const rx=min(24,gridWide*r.width*snap(c)/span*.64),ry=min(22,(stage[1]-stage[0])*r.height/16*.75)
 let best=null,near=1
 for(const n of c.phrase){
  if(n.j<v0||n.j>=v0+span)continue
  const d=hypot((x-gridX(c,n.j))*r.width/rx,(y-gridY(n.p))*r.height/ry)
  if(d<near){near=d;best=n}
 }
 return best
}
function studioPress(ev){
 const c=edit.calf,[x,y]=studioPoint(ev),hit=starAt(ev)
 if(y>stage[1]+.04||y<stage[0]-.05)return
 try{surface.setPointerCapture(ev.pointerId)}catch{}
 remember();edit.cursor=null
 const poly=isKit(c)||hasChords(c.phrase)
 edit.act={id:ev.pointerId,x:ev.clientX,y:ev.clientY,hit,poly,base:hit?c.phrase.filter(n=>n!==hit):null,moved:false,last:[x,y]}
 if(!hit)place([cellAt(c,x,y)],poly)
}
function place(cells,poly=isKit(edit.calf)||hasChords(edit.calf.phrase)){
 const c=edit.calf,s=snap(c)
 const list=c.phrase.filter(n=>!cells.some(q=>poly?(n.p===q.p&&abs(n.j-q.j)<s*.9):(n.j>=q.j&&n.j<q.j+s)))
 write(list.concat(cells))
}
function studioMove(ev){
 const c=edit.calf,a=edit.act,[x,y]=studioPoint(ev)
 if(!a){
  if(ev.pointerType==='touch')return
  const inside=y<stage[1]+.04&&y>stage[0]-.05,over=starAt(ev)
  edit.hover=inside&&!over?cellAt(c,x,y):null
  surface.style.cursor=over?'pointer':inside?'crosshair':'default'
  return
 }
 if(a.id!==ev.pointerId)return
 if(!a.moved&&hypot(ev.clientX-a.x,ev.clientY-a.y)<(ev.pointerType==='touch'?10:5))return
 a.moved=true;edit.hover=null
 const at=cellAt(c,x,y),s=snap(c)
 if(a.hit){
  if(at.j===a.at?.j&&at.p===a.at?.p)return
  a.at=at
  write(a.base.filter(n=>a.poly?!(n.p===at.p&&abs(n.j-at.j)<s*.9):(n.j<at.j||n.j>=at.j+s)).concat(at))
 }else{
  // Fill any columns a quick stroke jumped over.
  const from=cellAt(c,...a.last),cells=[],dir=Math.sign(at.j-from.j)||1,count=Math.round(abs(at.j-from.j)/s)
  if(at.j===from.j&&at.p===from.p)return
  for(let idx=0;idx<=count;idx++){
   const j=from.j+idx*s*dir,u=count?idx/count:1
   if(idx>0||count===0)cells.push({j,p:Math.round(mix(from.p,at.p,u))})
  }
  place(cells,a.poly);a.last=[x,y]
 }
}
function studioRelease(e){
 const a=edit.act
 if(!a||a.id!==e.pointerId)return
 edit.act=null
 if(e.type==='pointercancel'){undoSong();return}
 if(a.hit&&!a.moved)write(a.base)
 else if(a.hit&&!a.at)edit.history.pop()
 change()
}
// Keyboard: arrows move a cursor, Enter sets or clears a star, letters record along with the beat.
function studioCursor(dj,dp){
 if(!edit)return
 const c=edit.calf,s=snap(c),k=edit.cursor,[v0,span]=viewRange(c)
 edit.cursor=k?{j:v0+((Math.round((k.j-v0)/s)+dj+roundToInt(span/s))%roundToInt(span/s))*s,p:clamp(k.p+dp,0,15)}:{j:v0,p:c.phrase[0]?.p??7}
 refresh();change()
}
function studioToggle(){
 if(!edit)return
 if(!edit.cursor){studioCursor(0,0);return}
 const c=edit.calf,{j,p}=edit.cursor,s=snap(c),poly=isKit(c)||hasChords(c.phrase)
 const there=c.phrase.find(n=>poly?(abs(n.j-j)<s*.9&&n.p===p):(n.j>=j&&n.j<j+s&&n.p===p))
 remember()
 if(there)write(c.phrase.filter(n=>n!==there))
 else place([{j,p}],poly)
}
function record(k){
 const c=edit.calf,s=snap(c),p=k+4
 if(paused)return
 const j=Math.round(playhead(c,now())/s)*s%steps(c)
 remember()
 place([{j,p}])
}

// PICTURE
// Returns how visible the calf is, and leaves its place on the page in ex, ey.
function studioSeat(q,t,size){
 if(edit?.calf!==q)return 1
 const total=steps(q),at=playhead(q,t),a=q.phrase,[v0,span]=viewRange(q)
 let y=.5*(stage[0]+stage[1])
 if(a.length){
  // Lean toward the next star before it arrives.
  const k=a.findLastIndex(n=>n.j<=at),n=a.at(k),m=a[(k+1)%a.length],gap=((m.j-n.j+total)%total)||total
  const gone=(at-n.j+total)%total
  y=gridY(mix(n.p,m.p,smooth(max(0,gap-3),gap,gone)))
 }
 const [x,wy]=screen(reduced?gridLeft*.6:gridX(q,clamp(at,v0,v0+span)),y+.012)
 const jump=abs(x-q.ex)>W*.4
 q.ex=x-size*430;q.ey=q.ey&&!jump?mix(q.ey,wy,.24):wy
 const onPage=at>=v0&&at<v0+span?1:.22
 return reduced?1:onPage*smooth(-.01,.045,at/total)*(1-smooth(.965,1,at/total))*.92
}
function drawStudio(c,t,time){
 veil+=((edit?1:0)-veil)*(reduced||paused?1:.13)
 const swimmers=[...pod,...tracks].filter(q=>q.focus>.004||edit?.calf===q)
 if(veil>.004){c.fillStyle=rgb('2,9,29',.6*veil);c.fillRect(X,Y,W,H)}
 if(edit)drawPage(c,t)
 for(const q of swimmers)podCalf(c,q,t,time)
 if(edit)drawStars(c,t,time)
}
function drawPage(c,t){
 const q=edit.calf,total=steps(q),s=snap(q),[v0,span]=viewRange(q),px=W/max(1,surface.clientWidth),tone=podVoices[q.voice].tint
 const [x0]=screen(gridLeft,0),[x1]=screen(gridLeft+gridWide,0),[,y0]=screen(0,stage[0]),[,y1]=screen(0,stage[1])
 c.save();c.globalAlpha=veil
 c.textBaseline='middle';c.textAlign='right'
 const small=surface.clientHeight<560
 for(let p=0;p<16;p++){
  const kit=isKit(q),[,y]=screen(0,gridY(p)),home=kit?p%2===0:p%5===0
  line(c,x0,y,x1,y,rgb(home?tone:ice,home?.34:.11),home?1.3:.9)
  const hats=kit&&podVoices[q.voice].kit[floor(p/2)][1]?.startsWith('open')&&(y1-y0)>300*px&&surface.clientWidth>760
  if(!hats&&(small||kit)&&!home)continue
  c.font=(home?'600 ':'')+(home?13:12)*px+'px "Segoe UI",Arial,sans-serif'
  if(kit)c.font=(small?10:11.5)*px+'px "Segoe UI",Arial,sans-serif'
  c.fillStyle=rgb(home?lemon:'190,214,240',home?.95:.66);
  // Drum names are long, so on a narrow screen they sit inside the page.
  if(hats)c.fillText(strokeName(q,p),x0-9*px,y)
  else if(kit&&surface.clientWidth<700){c.textAlign='left';c.fillText(rowName(q,p),x0+5*px,y-(y1-y0)/32)}
  else c.fillText(rowName(q,p),x0-9*px,kit?y-(y1-y0)/32:y)
 }
 const cols=roundToInt(span/s)
 for(let i=0;i<=cols;i++){
  const j=v0+i*s,x=mix(x0,x1,i/cols),kind=j%16===0?.44:j%4===0?.22:j%1===0?.08:.035
  line(c,x,y0,x,y1,rgb(kind>.4?lemon:ice,kind),kind>.4?1.4:.9)
 }
 const ghost=edit.hover??edit.cursor
 if(ghost&&ghost.j>=v0&&ghost.j<v0+span){
  const [x,y]=screen(gridX(q,ghost.j),gridY(ghost.p)),cw=(x1-x0)*s/span,ch=(y1-y0)/16
  c.fillStyle=rgb(tone,.16);c.fillRect(x-cw/2,y-ch/2,cw,ch)
  if(edit.cursor){c.strokeStyle=rgb(lemon,.9);c.lineWidth=1.6;c.strokeRect(x-cw/2,y-ch/2,cw,ch)}
 }
 c.globalCompositeOperation='lighter'
 const at=playhead(q,t),x=mix(x0,x1,(at-v0+s/2)/span)
 if(at>=v0&&at<v0+span&&x<=x1){
  c.fillStyle=linear(c,x-58,0,x,0,rgb(tone,0),rgb(tone,.16));c.fillRect(max(x0,x-58),y0,min(58,x-x0),y1-y0)
  line(c,x,y0,x,y1,rgb(tone,.85),1.6)
 }
 c.restore()
}
function drawStars(c,t,time){
 const q=edit.calf,total=steps(q),s=snap(q),[v0,span]=viewRange(q),kit=isKit(q),tone=podVoices[q.voice].tint,at=playhead(q,t),spark=calfLook(q.voice).spark
 const glow=(x,y,r)=>c.drawImage(spark,x-r*2.6,y-r*2.6,r*5.2,r*5.2)
 const size=clamp(W/1500,.6,1.1)*(s===.5?.72:q.bars===4?.82:1)
 const visible=q.phrase.filter(n=>n.j>=v0&&n.j<v0+span)
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=veil;c.lineCap='round'
 let before=null
 for(const n of visible){
  const [x,y]=screen(gridX(q,n.j),gridY(n.p)),ago=((at-n.j+total)%total)*step,k=paused?0:exp(-ago*3.6)
  if(!kit&&before)line(c,...before,x,y,rgb(tone,.5),1.5)
  const [tail]=screen(gridX(q,min(n.j+(kit?s*.55:n.d*.8),v0+span-s/2)),0)
  line(c,x,y,max(x,tail),y,rgb(tone,.3+.5*k),5.5*size)
  before=[x,y]
 }
 for(const n of visible){
  const [x,y]=screen(gridX(q,n.j),gridY(n.p)),ago=((at-n.j+total)%total)*step,k=paused?0:exp(-ago*3.6)
  glow(x,y,(10+13*k+.8*sin(time*2+n.j))*size);dot(c,x,y,3.4*size,'#fffbe6')
  if(k>.05)ring(c,x,y,(12+52*(1-k))*size,rgb(tone,.8*k),1.5)
 }
 c.restore()
}
