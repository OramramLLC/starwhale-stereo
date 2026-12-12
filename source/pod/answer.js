
// THE ANSWER
// A phrase is a list of {j,d,p}: sixteenth-note onset, length in sixteenths, pentatonic degree.
// The whale keeps the opening so the tune stays recognizable, then finds its own way home.
// Every answer lands on D or A, the two tones shared by every chord in the groove, so it
// resolves wherever in the cycle it is sung.
const homeTones=[0,3,5,8,10,13,15]
const turns=['mirror','turn','climb','settle']
function landing(from,avoid){
 let best=homeTones[0],cost=Infinity
 for(const p of homeTones){
  if(p===avoid)continue
  const c=abs(p-from)+(p%5?.9:0)+(p===from?1.6:0)
  if(c<cost){cost=c;best=p}
 }
 return best
}
// Neighboring salts must not lead to neighboring answers.
function scramble(n){
 n=Math.imul(n+1,2654435761)>>>0;n=Math.imul(n^n>>>15,2246822519)>>>0;n=Math.imul(n^n>>>13,3266489917)>>>0
 return (n^n>>>16)>>>0
}
function compose(notes,salt,avoidTurn=null){
 const r=seed(scramble(salt)),N=notes.length,last=notes[N-1]
 const choices=turns.filter(t=>t!==avoidTurn),turn=choices[floor(r()*choices.length)]
 const out=[]
 const put=(j,d,p,src,kept=false)=>out.push({j,d,p:clamp(p,0,15),src,kept})
 if(N===1){
  const up=last.p<12?1:-1,next=last.p+up*(1+floor(r()*2))
  put(0,3,last.p,0,true);put(3,3,next,1);put(6,8,landing(next,last.p),2)
  return {turn,notes:out}
 }
 if(N===2){
  const step=max(2,notes[1].j-notes[0].j)
  put(0,notes[0].d,notes[0].p,0,true);put(notes[1].j,min(step,4),notes[1].p,1,true)
  put(notes[1].j+min(step,4),8,landing(notes[1].p,last.p),2)
  return {turn,notes:out}
 }
 const keep=min(N-1,Math.round(N/2)),pivot=notes[keep-1].p
 let widest=2
 for(let i=1;i<N;i++)widest=max(widest,abs(notes[i].p-notes[i-1].p))
 const reach=min(6,max(3,widest))
 for(let i=0;i<keep;i++)put(notes[i].j,notes[i].d,notes[i].p,i,true)
 // Even runs of eighths relax into the 3+3+2 figure of the kick drum.
 const tail=notes.slice(keep),even=tail.length>=3&&tail.slice(0,-1).every(n=>n.d===2)
 let j=tail[0].j,before=pivot
 for(let i=0;i<tail.length-1;i++){
  const n=tail[i];let p
  switch(turn){
   case 'mirror':p=2*pivot-n.p;break
   case 'turn':p=tail[tail.length-1-i].p;break
   case 'climb':p=n.p+(pivot>10?-2:2);break
   default:p=before+Math.sign(landing(before,last.p)-before||1)
  }
  if(p<0||p>15)p=n.p
  p=clamp(p,before-reach,before+reach)
  if(p===before&&n.p!==notes[keep+i-1].p)p+=p<8?1:-1
  const d=even&&i>=tail.length-3?3:n.d
  // A long held note leaves room for a passing tone.
  if(d>=4&&r()<.6){
   const pass=p+(r()<.5?1:-1)
   put(j,d-2,p,keep+i);put(j+d-2,2,pass,keep+i+.5)
   before=clamp(pass,0,15)
  }else{put(j,d,p,keep+i);before=clamp(p,0,15)}
  j+=d
 }
 put(j,8,landing(before,last.p),N-1)
 return {turn,notes:out}
}
// A calf carries at most four bars, so a very long drawing is remembered by its opening.
function remembered(notes){
 const list=notes.filter(n=>n.j<=54).map(n=>({...n}))
 const end=list.at(-1);end.d=min(6,max(2,end.d))
 return list
}
function barsFor(...lists){
 const end=max(...lists.map(a=>a.at(-1).j+4))
 return end<=16?1:end<=32?2:4
}
