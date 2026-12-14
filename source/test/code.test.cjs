// node source/test/code.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert')
const {writeCode,readCode,findCode,codeCheck,codeDigits}=new Function(`
const {abs,min,max,floor}=Math,clamp=(n,a=0,b=1)=>min(b,max(a,n)),podVoices=Array(49),moods=Array(4),places=Array(12),fxNames=Array(10)
${fs.readFileSync(path.join(__dirname,'../pod/code.js'),'utf8')}
return {writeCode,readCode,findCode,codeCheck,codeDigits}`)()
let x=11;const R=()=>(x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296,I=n=>Math.floor(R()*n)
const tune=(limit,n,d)=>{const s=new Set;while(s.size<n)s.add(I(limit));return [...s].sort((a,b)=>a-b).map(j=>({j,p:I(16),...(d?{d:1+I(6)}:{})}))}
let longest=0,sum=0,codes=[]
for(let k=0;k<4000;k++){
 const full=k%50===0,places=[0,1,2,3,4,5].sort(()=>R()-.5)
 const calves=Array.from({length:full?6:I(7)},(_,i)=>{
  const custom=R()<.5,bars=full?4:[1,2,4][I(3)]
  return {custom,bars,voice:I(20),fx:I(64),amount:I(21)/20,shift:12*(I(5)-2),octave:I(3)-1,tone:I(51)/50,hushed:R()<.3,place:places[i],home:I(8),key:'k'+i,
   phrase:custom?tune(bars*16,full?bars*16:I(bars*8),false):tune(64,1+I(28),true),answer:custom?null:tune(64,1+I(28),true)}
 })
 const t=calves.length?I(calves.length):-1,notes=tune(64,1+I(12),true)
 const song=R()<.8?{key:'k'+t,bars:[1,2,4][I(3)],home:I(8),notes,spots:notes.map(()=>[I(128)/127,I(128)/127])}:null
 const world={root:I(12),mood:I(4),place:I(6)},code=writeCode({calves,song,loop:R()<.5,world}),back=readCode(code)
 assert(back,'reads back')
 assert.deepEqual(back.calves,calves.map(({key,...c})=>c))
 assert.deepEqual(back.world,world)
 if(song){const {key,...s}=song;assert.deepEqual(back.song,{twin:t>=0&&!calves[t].custom?t:-1,...s})}else assert.equal(back.song,null)
 assert.equal(findCode('listen! https://example.com/a/b#pod-'+code+' , it is lovely'),code)
 longest=Math.max(longest,code.length);sum+=code.length;codes.push(code)
}
// Damage: one wrong character, cut short, or forged with a correct checksum.
let caught=0,forged=0,n=0
for(const c of codes){
 const i=I(c.length),bad=c.slice(0,i)+codeDigits[(codeDigits.indexOf(c[i])+1+I(61))%62]+c.slice(i+1)
 n++;if(readCode(bad)===null)caught++
 assert.equal(readCode(c.slice(0,-1-I(5))),null)
 const body=Array.from({length:8+I(200)},()=>codeDigits[I(62)]).join(''),out=readCode(body+codeCheck(body))
 if(out){forged++;assert(out.calves.length<=6)}
}
for(const junk of ['','x',null,undefined,{},'<script>','A'.repeat(5000)])assert.equal(readCode(junk),null)
console.log('ok',codes.length,'pods. Average code',Math.round(sum/codes.length),'characters, longest',longest+'.','Typos caught',caught+'/'+n+'. Random forgeries accepted:',forged)
 // Links made before keys, effects and places existed still open, in D major on the lake.
for(const old of ['2MaeP7c7UPGxObX2hs4URytp3rYfD8N23gXXPJH5QZLBqk2UuQ','2MaOjpXkHTr6rcI5wqCovmmHq446P0NfTLwI11JaTZkGdokZaZ']){
 const pod=readCode(old)
 assert(pod&&pod.calves.length===1&&pod.song.notes.length>1,'first-version link opens')
 assert.deepEqual(pod.world,{root:2,mood:0,place:0});assert.equal(pod.calves[0].fx,0);assert.deepEqual(pod.pen,[])
}
console.log('ok old links')
// Version 3 holding-pen round-trip tests (0..6 active calves + 1..12 parked calves).
let penMaxLen=0,penSum=0,penCodes=[]
for(let k=0;k<500;k++){
 const emptyActive=k%25===0,places=[0,1,2,3,4,5].sort(()=>R()-.5)
 const mkCalf=(i,place,hushed)=>{
  const custom=R()<.5,bars=[1,2,4][I(3)]
  return {custom,bars,voice:I(20),fx:I(64),amount:I(21)/20,shift:12*(I(5)-2),octave:I(3)-1,tone:I(51)/50,hushed,place,home:I(8),key:'k'+i,
   phrase:custom?tune(bars*16,I(bars*8),false):tune(64,1+I(24),true),answer:custom?null:tune(64,1+I(24),true)}
 }
 const calves=emptyActive?[]:Array.from({length:I(7)},(_,i)=>mkCalf(i,places[i],R()<.3))
 const pen=Array.from({length:1+I(12)},(_,i)=>mkCalf(i,0,false))
 const t=calves.length?I(calves.length):-1,notes=tune(64,1+I(12),true)
 const song=R()<.8?{key:'k'+t,bars:[1,2,4][I(3)],home:I(8),notes,spots:notes.map(()=>[I(128)/127,I(128)/127])}:null
 const world={root:I(12),mood:I(4),place:I(6)},code=writeCode({calves,pen,song,loop:R()<.5,world}),back=readCode(code)
 assert(back,'v3 code reads back')
 assert.deepEqual(back.calves,calves.map(({key,...c})=>c))
 assert.deepEqual(back.pen,pen.map(({key,...c})=>c))
 assert.deepEqual(back.world,world)
 if(song){const {key,...s}=song;assert.deepEqual(back.song,{twin:t>=0&&!calves[t].custom?t:-1,...s})}else assert.equal(back.song,null)
 assert.equal(findCode('listen! https://example.com/a/b#pod-'+code+' , ok'),code)
 penMaxLen=Math.max(penMaxLen,code.length);penSum+=code.length;penCodes.push(code)
}
let penCaught=0
for(const c of penCodes){
 const i=I(c.length),bad=c.slice(0,i)+codeDigits[(codeDigits.indexOf(c[i])+1+I(61))%62]+c.slice(i+1)
 if(readCode(bad)===null)penCaught++
 assert.equal(readCode(c.slice(0,-1-I(5))),null)
}
console.log('ok',penCodes.length,'holding-pen pods. Average code',Math.round(penSum/penCodes.length),'characters, longest',penMaxLen+'.','Typos caught',penCaught+'/'+penCodes.length)
// Version 4 polyphonic & 32nd-note drum round-trip tests + 8-bit FX (0..255).
const fineTune=(bars,n)=>{
 const s=new Set(['0:0','0.5:3'])
 while(s.size<n)s.add((I(bars*32)/2)+':'+I(16))
 return [...s].map(k=>{const [j,p]=k.split(':').map(Number);return {j,p,d:1}}).sort((a,b)=>a.j-b.j||a.p-b.p)
}
let fineMaxLen=0,fineSum=0,fineCodes=[]
for(let k=0;k<300;k++){
 const places=[0,1,2,3,4,5].sort(()=>R()-.5)
 const mkCalf=(i,place,hushed,forceFine)=>{
  const custom=forceFine||R()<.6,bars=[1,2,4][I(3)]
  return {custom,bars,voice:forceFine?[15,18,19][k%3]:I(20),fx:I(256),amount:I(21)/20,shift:12*(I(5)-2),octave:I(3)-1,tone:I(51)/50,hushed,place,home:I(8),key:'k'+i,
   phrase:forceFine?fineTune(bars,2+I(Math.min(60,bars*24))):custom?tune(bars*16,I(bars*8),false):tune(64,1+I(24),true),
   answer:custom?null:tune(64,1+I(24),true)}
 }
 const calves=Array.from({length:1+I(6)},(_,i)=>mkCalf(i,places[i],R()<.25,i===0))
 const pen=Array.from({length:I(4)},(_,i)=>mkCalf(i,0,false,R()<.5))
 const t=calves.findIndex(c=>!c.custom),notes=tune(64,1+I(12),true)
 const song=R()<.5?{key:'k'+(t>=0?t:0),bars:[1,2,4][I(3)],home:I(8),notes,spots:notes.map(()=>[I(128)/127,I(128)/127])}:null
 const world={root:I(12),mood:I(4),place:I(6)},code=writeCode({calves,pen,song,loop:R()<.5,world}),back=readCode(code)
 assert(back,'v4 code reads back')
 assert.deepEqual(back.calves,calves.map(({key,...c})=>c))
 assert.deepEqual(back.pen,pen.map(({key,...c})=>c))
 assert.deepEqual(back.world,world)
 fineMaxLen=Math.max(fineMaxLen,code.length);fineSum+=code.length;fineCodes.push(code)
}
let fineCaught=0
for(const c of fineCodes){
 const i=I(c.length),bad=c.slice(0,i)+codeDigits[(codeDigits.indexOf(c[i])+1+I(61))%62]+c.slice(i+1)
 if(readCode(bad)===null)fineCaught++
 assert.equal(readCode(c.slice(0,-1-I(5))),null)
}
console.log('ok',fineCodes.length,'v4 fine-drum pods. Average code',Math.round(fineSum/fineCodes.length),'characters, longest',fineMaxLen+'.','Typos caught',fineCaught+'/'+fineCodes.length)

// Version 5 keeps fractional solo phrases, all three backing parts (even if
// the user has switched back to a preset), and both new effect bits.
const run=Array.from({length:128},(_,i)=>({j:i/2,p:i%16,d:1}))
const dense=run.flatMap(({j})=>[0,2,12,14].map(p=>({j,p,d:1})))
const part=(voice,phrase,place)=>({bars:4,voice,phrase,custom:true,place,home:0,octave:0,shift:0,
   fx:768,amount:.7,hushed:false,tone:.5,answer:null})
for(let groove=0;groove<4;groove++)for(const backing of [false,true]){
 const world={root:2,mood:1,place:6,groove,backing}
 const tracks=[15,20,23].map((v,slot)=>({...part(v,slot?run:dense,slot),slot,hushed:slot===2}))
 const notes=run.slice(0,21).map(n=>({...n,d:.5}))
 const song={bars:1,home:0,notes,spots:notes.map(()=>[0,1]),key:'solo'}
 const calves=[part(22,run,0),{...part(21,notes,1),answer:notes,custom:false}]
 const code=writeCode({calves,tracks,world,song,loop:true}),back=readCode(code)
 assert.deepStrictEqual(back.tracks,tracks)
 assert.deepStrictEqual(back.calves,calves)
 assert.deepStrictEqual(back.song.notes,notes)
 assert.deepStrictEqual(back.world,world)
 assert.equal(findCode('https://example.com/#pod-'+code),code)
}
console.log('ok v5 mixed backing, muted tracks, half-steps, dense drum grids and FX')

// Version 6: 45 voices, 12 worlds, 6 groove choices, custom BPM & swing, up to 10 active + 24 pen calves.
let v6MaxLen=0,v6Codes=[]
for(let k=0;k<200;k++){
 const slotPlaces=[0,1,2,3,4,5,6,7,8,9].sort(()=>R()-.5)
 const mkCalf=(i,place,hushed)=>{
  const custom=R()<.5,bars=[1,2,4][I(3)],voice=k%2?24+I(21):I(45)
  return {custom,bars,voice,fx:I(1024),amount:I(21)/20,shift:12*(I(5)-2),octave:I(3)-1,tone:I(51)/50,hushed,place,home:I(8),key:'v6k'+i,
   phrase:custom?tune(bars*16,1+I(bars*8),false):tune(64,1+I(20),true),answer:custom?null:tune(64,1+I(20),true)}
 }
 const count=k%10===0?10:1+I(10)
 const calves=Array.from({length:count},(_,i)=>mkCalf(i,slotPlaces[i],R()<.25))
 const penCount=k%10===0?24:I(25)
 const pen=Array.from({length:penCount},(_,i)=>mkCalf(i,0,false))
 const tracks=R()<.5?[15,42,44].map((v,slot)=>({...part(v,run.slice(0,16),slot),slot,hushed:slot===1})):[]
 const t=calves.findIndex(c=>!c.custom),notes=tune(64,1+I(10),true)
 const song=t>=0?{key:'v6k'+t,bars:[1,2,4][I(3)],home:I(8),notes,spots:notes.map(()=>[I(128)/127,I(128)/127])}:null
 const world={root:I(12),mood:I(4),place:7+I(5),groove:[0,1,2,3,4,5][I(6)],backing:R()<.8,
  ...(R()<.7?{bpm:60+I(121)}:{}),...(R()<.7?{swing:I(21)/20}:{})}
 const code=writeCode({calves,pen,tracks,song,loop:R()<.5,world}),back=readCode(code)
 assert(back,'v6 code reads back')
 assert.deepStrictEqual(back.calves,calves.map(({key,...c})=>c))
 assert.deepStrictEqual(back.pen,pen.map(({key,...c})=>c))
 assert.deepStrictEqual(back.tracks,tracks)
 assert.deepStrictEqual(back.world,world)
 if(song){const {key,...s}=song;assert.deepStrictEqual(back.song,{twin:t,...s})}
 assert.equal(findCode('https://example.com/#pod-'+code),code)
 v6MaxLen=Math.max(v6MaxLen,code.length);v6Codes.push(code)
}
let v6Caught=0
for(const c of v6Codes){
 const i=I(c.length),bad=c.slice(0,i)+codeDigits[(codeDigits.indexOf(c[i])+1+I(61))%62]+c.slice(i+1)
 if(readCode(bad)===null)v6Caught++
 assert.equal(readCode(c.slice(0,-1-I(5))),null)
}
console.log('ok',v6Codes.length,'v6 pro pods. Longest',v6MaxLen+'. Typos caught',v6Caught+'/'+v6Codes.length)

for(let groove=6;groove<26;groove++)for(const backing of [true,false]){
 const world={root:groove%12,mood:groove%4,place:groove%12,groove,backing,bpm:[60,60.5,65.5,172,180][groove%5]}
 const calves=backing?[45,46,47,48].map((id,i)=>part(id,run,i)):[]
 const code=writeCode({calves,world})
 assert.deepStrictEqual(readCode(code).world,world)
 assert.deepStrictEqual(readCode(code).calves,calves)
}
assert.equal(readCode(writeCode({world:{root:0,mood:1,place:1,groove:26},calves:[]})),null)
console.log('ok v7 recorded loops, electric guitars and half-BPM tempos')
