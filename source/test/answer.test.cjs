// node source/test/answer.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert')
const src=fs.readFileSync(path.join(__dirname,'../pod/answer.js'),'utf8')
const {compose,remembered,barsFor}=new Function(`
const {abs,min,max,floor}=Math,clamp=(n,a=0,b=1)=>min(b,max(a,n))
function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
${src}
return {compose,remembered,barsFor}`)()
let x=7;const R=()=>(x=(Math.imul(x,1103515245)+12345)>>>0)/4294967296
const turns={};let unique=0,leaps=0,total=0
for(let k=0;k<20000;k++){
 const N=1+Math.floor(R()*32),tap=R()<.5;let j=0
 const phrase=Array.from({length:N},(_,i)=>{const d=i===N-1?6:tap?2:[1,2,2,3,4,6][Math.floor(R()*6)];const n={j,d,p:Math.floor(R()*16)};j+=d;return n})
 const {notes,turn}=compose(phrase,k);turns[turn]=(turns[turn]||0)+1;total++
 const keep=N<3?N:Math.min(N-1,Math.round(N/2))
 for(let i=0;i<keep;i++){assert.equal(notes[i].p,phrase[i].p);assert.equal(notes[i].j,phrase[i].j)}
 assert(notes.every(n=>Number.isInteger(n.p)&&n.p>=0&&n.p<=15&&n.d>0))
 notes.forEach((n,i)=>{if(i)assert.equal(n.j,notes[i-1].j+notes[i-1].d,`gap or overlap: ${JSON.stringify([phrase,notes])}`)})
 assert([0,3].includes(notes.at(-1).p%5),'ends at home')
 assert.notEqual(notes.at(-1).p,phrase.at(-1).p,'never a plain echo')
 const other=compose(phrase,k+1,turn);assert.notEqual(other.turn,turn)
 if(JSON.stringify(other.notes)!==JSON.stringify(notes))unique++
 for(let i=keep;i<notes.length;i++)if(Math.abs(notes[i].p-notes[i-1].p)>6)leaps++
 const r=remembered(phrase),a=compose(r,k).notes,b=barsFor(r,a)
 assert(a.at(-1).j<64&&r.at(-1).j<64&&[1,2,4].includes(b)&&a.at(-1).j<b*16)
}
console.log('ok',total,'phrases. Replay sounds different:',(100*unique/total).toFixed(1)+'%','wide leaps:',leaps,turns)
const show=a=>a.map(n=>['D','E','F#','A','B'][n.p%5]+(2+Math.floor((n.p+(n.p%5>2?0:0))/5)+1)+':'+n.d).join(' ')
const demo=[3,6,11,5].map((p,i)=>({j:i*2,d:i===3?6:2,p}))
console.log('you   ',show(demo));for(const s of [1,2,3,4,5])console.log('whale ',show(compose(demo,s).notes),compose(demo,s).turn)
