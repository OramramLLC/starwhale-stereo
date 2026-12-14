// node source/test/expansion.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,'../pod',file),'utf8')

// 1. Verify tier entitlement, limits, and billing provider hooks
let changed=0
const mem=new Map()
const fakeStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const placesStub=Array.from({length:12},(_,i)=>({pro:i>=7}))
const voicesStub=Array.from({length:45},(_,i)=>({pro:i>=24}))
const {tierState,isPro,tierLimits,isVoicePro,canUseVoice,isPlacePro,canUsePlace,isGroovePro,canUseGroove,setProPreview,billing}=new Function('localStorage','places','podVoices','ownMix','change',`
${read('tier.js')}
return {tierState,isPro,tierLimits,isVoicePro,canUseVoice,isPlacePro,canUsePlace,isGroovePro,canUseGroove,setProPreview,billing:globalThis.StarwhaleBilling}
`)(fakeStorage,placesStub,voicesStub,3,()=>{changed++})

assert.equal(isPro(),false)
assert.deepEqual(tierLimits(),{podMax:6,penMax:12,libMax:40})
assert.equal(canUseVoice(23),true)
assert.equal(canUseVoice(24),false)
assert.equal(canUsePlace(6),true)
assert.equal(canUsePlace(7),false)
assert.equal(canUseGroove(0,0),true)
assert.equal(canUseGroove(0,3),true)
assert.equal(canUseGroove(0,4),false)
assert.equal(canUseGroove(7,0),false)
assert.equal(canUseGroove(7,3),true)

setProPreview(true)
assert.equal(isPro(),true)
assert.equal(tierState().source,'preview')
assert.deepEqual(tierLimits(),{podMax:10,penMax:24,libMax:200})
assert.equal(canUseVoice(44),true)
assert.equal(canUsePlace(11),true)
assert.equal(canUseGroove(0,5),true)
assert.equal(canUseGroove(11,4),true)
assert(changed>=1,'tier change triggers callback')

setProPreview(false)
assert.equal(isPro(),false)

billing.registerProvider({
 name:'stripe',
 async purchase(){return {ok:true,unlocked:true,source:'stripe'}},
 async restore(){return {ok:true,unlocked:true,source:'stripe'}}
})
;(async()=>{
 const res=await billing.purchase('pro')
 assert.equal(res.ok,true)
 assert.equal(isPro(),true)
 assert.equal(tierState().source,'stripe')
})().then(()=>{

 // 2. Verify all 12 worlds, 60 grooves, and audio sound references
 const freeIndex=require('../sounds/index.json')
 const proIndex=require('../sounds/pro-index.json')
 const index={...freeIndex,...proIndex}
 const proMelodic=['rhodes','celesta','steelpan','clav','cello','pizz','koto','sitar','trumpet','sax','panflute','dreampad','glassbell']
 const proKitHits=['kick808','snare808','tom808','cowbell808','rim808','clap808','hat808','open808','maraca808',
  'kickLofi','snareLofi','rimLofi','foleyLofi','snapLofi','clapLofi','hatLofi','openLofi','crackleLofi',
  'odaiko','shime','ka','tsuzumi','hyoshigi','rin','chappa','windPerc']
 for(const k of proMelodic)assert(Array.isArray(proIndex[k])&&proIndex[k].length>=4&&proIndex[k][0].root!=null,`pro pitched ${k} in pro-index.json`)
 for(const k of proKitHits)assert(Array.isArray(proIndex[k])&&proIndex[k].length>=1&&proIndex[k][0].root==null,`pro drum ${k} in pro-index.json`)
 const {podVoices,soloVoiceIds}=new Function('ice','seafoam','gold',read('pod.js').split('const rhythmFeels=')[0]+'\nreturn {podVoices,soloVoiceIds}')('1,2,3','1,2,3','1,2,3')
 const electricSrc=read('current.js')
 const electricKinds=new Function('const {abs,min,max}=Math,hz=m=>440;\n'+electricSrc+'\nreturn electricKinds')()
 const musicSrc=read('music.js')
 const placesSrc=read('places.js')
 const groovesSrc=read('grooves.js')

 const placeDefs=new Function('const noop=()=>{};'+
  ['heavens','scenery','paintPolarSky','paintPolarShore','floes','snowfall','paintLagoonSky','paintLagoonShore','plume','dolphins',
   'paintCitySky','paintCityShore','cityLife','cityBeat','paintDeepSky','paintDeepShore','godRays','reefLife','seabed','submersible','jellies','bubbles',
   'paintRingedSky','paintRingedShore','rocks','riftSky','riftShore','riftBeat','kyotoSky','kyotoShore','kyotoRain','kyotoBeat',
   'coastSky','coastShore','coastBeat','oasisSky','oasisShore','oasisAir','oasisBeat','nebulaSky','nebulaShore','nebulaFront','nebulaBeat',
   'fireflySky','fireflyShore','fireflyFront','fireflyBeat','halo','sea'].map(n=>`const ${n}=noop;`).join('')+
  placesSrc.split('// The place on screen')[0]+'\nreturn places')()

 assert.equal(placeDefs.length,12,'12 worlds')
 for(let i=0;i<placeDefs.length;i++){
  const p=placeDefs[i]
  assert(p.bpm>=60&&p.bpm<=180,`world ${p.name} bpm ${p.bpm} in range`)
  const step=60/p.bpm/4
  assert(p.swing>=0&&p.swing<step*.4,`world ${p.name} swing safe`)
  assert.equal(!!p.pro,i>=7,`world ${p.name} pro flag`)
 }

 const {variants,coreGrooves}=new Function('const ownMix=3,grooveChoice=0,electricBassKinds=new Set(["wobble","growl","sub808","acid","reese"]);\n'+groovesSrc+'\nreturn {variants,coreGrooves}')()
 const specNames=new Set([...musicSrc.matchAll(/([a-zA-Z0-9_]+):\{dur:/g)].map(m=>m[1]))
 const caseNames=new Set([...musicSrc.matchAll(/case '([a-zA-Z0-9_]+)':/g)].map(m=>m[1]))
 for(const spec of specNames)assert(caseNames.has(spec),`sample() implements ${spec}`)

 const validSound=name=>specNames.has(name)||electricKinds.has(name)||Boolean(index[name])||name==='brush'||name==='tom'
 for(const v of podVoices){
  if(v.sample)assert(validSound(v.sample),`voice sample ${v.sample} exists`)
  if(v.electric)assert(electricKinds.has(v.electric),`voice electric ${v.electric} exists`)
  if(v.kit)for(const [a,b] of v.kit){assert(validSound(a),`kit ${a} exists`);assert(validSound(b),`kit ${b} exists`)}
 }
 for(const p of placeDefs){
  const list=variants[p.style]
  assert.equal(list.length,4,`world ${p.style} has 4 variant grooves (+ core + My track = 6)`)
  for(const g of [coreGrooves[p.style],...list].filter(Boolean)){
   if(g.kickDrum)assert(validSound(g.kickDrum),`kickDrum ${g.kickDrum} valid`)
   assert(validSound(g.drum),`drum ${g.drum} valid`)
   assert(validSound(g.high),`high ${g.high} valid`)
   assert(validSound(g.keys),`keys ${g.keys} valid`)
   assert(validSound(g.lead),`lead ${g.lead} valid`)
   if(g.sub)assert(validSound(g.sub),`sub ${g.sub} valid`)
   if(g.perc)for(const [d] of g.perc)assert(validSound(d),`perc ${d} valid`)
  }
 }
 assert.equal(soloVoiceIds.length,39,'39 melodic soloist voices')

 // 3. Verify selectBacking allows toggling backing on/off when on a visited Pro world/groove
 const backEnv=new Function(`
  let wanted=7,calfSerial=0,draft=null
  const canUseGroove=(w,c)=>c===3
  const music=null,now=()=>0,openCalf=()=>{},tuneVoice=()=>{},change=()=>{}
  ${read('backing.js')}
  configureBacking(4,true)
  const toggledOff=selectBacking(4,false)
  const toggledOn=selectBacking(4,true)
  const blockedNew=selectBacking(5,true)
  return {toggledOff,toggledOn,blockedNew,backingOn,grooveChoice}
 `)()
 assert.equal(backEnv.toggledOff,true)
 assert.equal(backEnv.toggledOn,true)
 assert.equal(backEnv.blockedNew,false)
 assert.equal(backEnv.grooveChoice,4)

 // 4. Verify halo() guards against invalid geometry and render() restores composite state on error
 const worldSrc=fs.readFileSync(path.join(__dirname,'../shared/world.js'),'utf8').replace(/^[\s\S]*?function nightSea\([^)]*\)\{/,'')
 const fakeCv=()=>({width:0,height:0,getContext:()=>({createRadialGradient:()=>{throw new Error('should not be called')},fillRect(){},drawImage(){}})})
 const {halo}=new Function('document','surface','options',worldSrc+'\nreturn {halo}')(
  {createElement:fakeCv},{getContext:()=>({})},{}
 )
 const dummyCtx={globalAlpha:1,drawImage(){throw new Error('should not draw invalid halo')}}
 for(const args of [[dummyCtx,NaN,0,10,'255,0,0',1],[dummyCtx,0,0,0,'255,0,0',1],[dummyCtx,0,0,-5,'255,0,0',1],[dummyCtx,0,0,10,'255,0,0',0],[dummyCtx,0,0,10,'255,0,0',1,0]]){
  halo(...args)
 }
 const sceneSrc=fs.readFileSync(path.join(__dirname,'../pod/scene.js'),'utf8')
 const mockCtx={globalCompositeOperation:'lighter',globalAlpha:.1,shadowBlur:9,save(){},restore(){this.globalCompositeOperation='lighter';this.globalAlpha=.25},setTransform(){},setLineDash(){}}
 const {render}=new Function('ctx','etude','mix','clamp','smooth','exp','max','min','hypot','sin','cos','abs','sqrt','isMobile',
  `let current=0,px=0,py=0,aimX=0,aimY=0,paused=false,reduced=false,songForce=0,echoAt=-1e3,echoNote=0,respond=0;
  const livePlay={glow:0,active:false,y:.5,energy:0,ringAt:-1e3,wiggle:0,speed:0},trails=[];
  const tendCrossing=()=>{},frame=()=>{},queue=()=>{},tendPod=()=>{};
  const drawSky=c=>{c.globalCompositeOperation='lighter';c.globalAlpha=.2;throw new Error('injected render error')};
  ${sceneSrc}\nreturn {render}`
 )(mockCtx,[[]],(a,b,t)=>a+(b-a)*t,(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),()=>0,Math.exp,Math.max,Math.min,Math.hypot,Math.sin,Math.cos,Math.abs,Math.sqrt,true)
 let caught=false
 try{render(1)}catch{caught=true}
 assert.equal(caught,true)
 assert.equal(mockCtx.globalCompositeOperation,'source-over')
 assert.equal(mockCtx.globalAlpha,1)
 assert.equal(mockCtx.shadowBlur,0)

 console.log('ok tier gating, billing hooks, 45 voices, 12 worlds, 60 grooves, and all sample references')
})
