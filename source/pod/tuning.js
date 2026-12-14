// THE KEY
// Every tune is stored as steps of a five-note scale, so a pod can move to any key or mood
// without a single note being rewritten. Each mood keeps its root on step 0 and its fifth on
// step 3, because every answer the whale composes comes home to one of those two.
const letters=['C','D','E','F','G','A','B'],naturals=[0,2,4,5,7,9,11]
const rootNames=[['C'],['C♯','D♭'],['D'],['E♭','D♯'],['E'],['F'],['F♯','G♭'],['G'],['A♭','G♯'],['A'],['B♭','A♯'],['B']]
// Chords are written in D: a bass note, then six voices. The letters name their places in the progression.
const moods=[
 {name:'Major',steps:[0,2,4,7,9],degrees:[1,2,3,5,6],chords:{
  D:[38,50,57,62,64,66,69],B:[35,47,54,57,62,66,71],G:[31,50,55,59,62,66,69],A:[33,52,57,59,62,64,69],
  E:[40,50,55,59,64,66,71],F:[30,50,54,57,62,64,69],C:[33,52,55,57,61,64,69],R:[38,50,57,59,62,66,76]}},
 {name:'Minor',steps:[0,3,5,7,10],degrees:[1,3,4,5,7],chords:{
  D:[38,50,57,60,65,67,72],B:[34,46,53,57,60,62,65],G:[31,50,53,58,62,65,69],A:[33,52,55,60,62,64,67],
  E:[40,52,55,60,62,64,67],F:[29,48,53,57,60,62,67],C:[33,52,55,57,62,64,69],R:[38,50,57,60,65,69,74]}},
 {name:'Floating',steps:[0,2,5,7,10],degrees:[1,2,4,5,7],chords:{
  D:[38,50,55,60,62,64,69],B:[36,48,55,60,62,64,69],G:[31,50,55,57,62,64,69],A:[33,52,55,60,62,64,69],
  E:[40,50,55,59,62,64,69],F:[29,48,53,57,60,64,67],C:[33,50,52,57,62,64,69],R:[38,50,57,62,64,67,76]}},
 {name:'Mysterious',steps:[0,2,3,7,8],degrees:[1,2,3,5,6],chords:{
  D:[38,50,57,62,64,65,69],B:[34,46,53,57,62,64,69],G:[31,50,55,58,62,65,69],A:[33,50,52,57,62,64,69],
  E:[40,52,55,58,62,64,70],F:[29,48,53,57,60,64,69],C:[33,50,52,57,62,64,69],R:[38,50,57,62,64,65,74]}}
]
// Spelled the way a musician would write it: one letter per degree, with as few accidentals as possible.
function noteNames(root,mood){
 const {steps,degrees}=moods[mood]
 let best=null,least=Infinity
 for(const name of rootNames[root]){
  const first=letters.indexOf(name[0]);let marks=0
  const names=steps.map((s,i)=>{
   const k=(first+degrees[i]-1)%7,off=(root+s-naturals[k]+18)%12-6
   marks+=abs(off)+(abs(off)>1?9:0)
   return letters[k]+(off<0?'♭':'♯').repeat(abs(off))
  })
  if(marks<least){least=marks;best=names}
 }
 return best
}
function tune(root,mood){
 const move=(root+3)%12-5
 const chords=Object.fromEntries(Object.entries(moods[mood].chords).map(([k,[low,...rest]])=>{
  let b=low+move;while(b<28)b+=12
  return [k,[b,...rest.map(n=>n+move)]]
 }))
 return {root,mood,names:noteNames(root,mood),chords,
  scale:Array.from({length:16},(_,i)=>50+move+12*floor(i/5)+moods[mood].steps[i%5])}
}
let tuning=tune(2,0)
// A change of key waits for the next bar, so the chords, the whale and every calf move together.
let tuned=[{from:-Infinity,...tuning}]
const tuningAt=n=>tuned.findLast(k=>k.from<=n)??tuned[0]
function setKey(root,mood,opts={}){
 root=((root%12)+12)%12
 if(!moods[mood]||(root===tuning.root&&mood===tuning.mood))return
 tuning=tune(root,mood)
 const part=music?.part
 if(part){
  const from=part.nextBar
  tuned=tuned.filter(k=>k.from<from).slice(-2);tuned.push({from,...tuning})
 }else tuned=[{from:-Infinity,...tuning}]
 refresh()
 if(!opts.silent)change()
}
const keyName=()=>tuning.names[0]+' '+moods[tuning.mood].name.toLowerCase()
