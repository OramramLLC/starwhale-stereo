// node source/test/expansion.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,'../pod',file),'utf8')

// 1. Verify tier entitlement, limits, and billing provider hooks
let changed=0
const mem=new Map()
const fakeStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
const placesStub=Array.from({length:12},(_,i)=>({pro:i>=7}))
const voicesStub=Array.from({length:49},(_,i)=>({pro:i>=24&&i<45}))
const {tierState,isPro,tierLimits,isVoicePro,canUseVoice,isPlacePro,canUsePlace,isGroovePro,canUseGroove,setProPreview,billing}=new Function('localStorage','places','podVoices','ownMix','change',`
${read('tier.js')}
return {tierState,isPro,tierLimits,isVoicePro,canUseVoice,isPlacePro,canUsePlace,isGroovePro,canUseGroove,setProPreview,billing:globalThis.StarwhaleBilling}
`)(fakeStorage,placesStub,voicesStub,3,()=>{changed++})

assert.equal(isPro(),false)
assert.deepEqual(tierLimits(),{podMax:6,penMax:12,libMax:40})
assert.equal(canUseVoice(23),true)
assert.equal(canUseVoice(24),false)
assert.equal(canUseVoice(48),true)
assert.equal(canUseGroove(0,25),true)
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
 const index={...freeIndex,...proIndex,...require('../sounds/guitars.json')}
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
 assert.equal(soloVoiceIds.length,43,'43 melodic soloist voices')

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

 // 4. Verify halo(), clamp(), smooth(), rgb(), aurora() NaN/Infinity safety and render() composite reset
 const worldSrc=fs.readFileSync(path.join(__dirname,'../shared/world.js'),'utf8').replace(/^[\s\S]*?function nightSea\([^)]*\)\{/,'')
 const fakeCv=()=>({width:0,height:0,getContext:()=>({createRadialGradient:()=>{throw new Error('should not be called')},fillRect(){},drawImage(){}})})
 const {halo,clamp,smooth,rgb}=new Function('document','surface','options',worldSrc+'\nreturn {halo,clamp,smooth,rgb}')(
  {createElement:fakeCv},{getContext:()=>({})},{}
 )
 assert.equal(clamp(NaN,0,1),0)
 assert.equal(clamp(Infinity,0,1),1)
 assert.equal(clamp(-Infinity,0,1),0)
 assert.equal(smooth(Infinity+.15,Infinity+1.8,10),0)
 assert.equal(1-smooth(Infinity+.15,Infinity+1.8,10),1)
 const revSmooth=smooth(5.2,4.4,4.8)
 assert(Number.isFinite(revSmooth)&&revSmooth>0&&revSmooth<1,'reverse finite smooth preserved')
 assert.equal(rgb('14,0,47',NaN),'rgba(14,0,47,0)')
 const dummyCtx={globalAlpha:1,drawImage(){throw new Error('should not draw invalid halo')}}
 for(const args of [[dummyCtx,NaN,0,10,'255,0,0',1],[dummyCtx,0,0,0,'255,0,0',1],[dummyCtx,0,0,-5,'255,0,0',1],[dummyCtx,0,0,10,'255,0,0',0],[dummyCtx,0,0,10,'255,0,0',1,0]]){
  halo(...args)
 }
 const oceanSrc=fs.readFileSync(path.join(__dirname,'../shared/ocean.js'),'utf8')
 const sceneSrc=fs.readFileSync(path.join(__dirname,'../pod/scene.js'),'utf8')
 const gesturesSrc=read('gestures.js')
 assert(/function aurora[\s\S]*?!Number\.isFinite\(a\)/.test(oceanSrc),'aurora guards non-finite alpha')
 assert(/function aurora[\s\S]*?try\{[\s\S]*?finally\{\s*c\.restore\(\)/.test(oceanSrc),'aurora balances save/restore in finally')
 assert(/!Number\.isFinite\(s\.stop\)/.test(sceneSrc),'scene.js guards non-finite s.stop')
 assert(/resetLiveKeys[\s\S]*?finalizeOpenTrails/.test(gesturesSrc),'resetLiveKeys finalizes open trails')
 assert(/capPointer=.*type!=='touch'/.test(gesturesSrc),'capPointer skips setPointerCapture on touch')

 let auroraSaves=0,auroraRestores=0
 const {aurora}=new Function('W','H','X','Y','sea','TAU','sin','cos','clamp','rgb','linear','halo','mx','my','mr','ribbons','coming','here','nearest',
  oceanSrc.slice(oceanSrc.indexOf('function aurora('),oceanSrc.indexOf('function sparkle('))+'\nreturn {aurora}'
 )(1600,1000,0,0,747,Math.PI*2,Math.sin,Math.cos,clamp,rgb,()=>({}),()=>{},500,300,190,[{},{}],null,{place:{veiled:true},sky:{}},()=>({place:{hush:1}}))
 const auroraCtx={
  save(){auroraSaves++},restore(){auroraRestores++},
  fillRect(){},drawImage(){},beginPath(){},arc(){},clip(){},
  globalCompositeOperation:'source-over',globalAlpha:1,fillStyle:''
 }
 aurora(auroraCtx,1,NaN)
 aurora(auroraCtx,1,.5)
 assert.equal(auroraSaves,auroraRestores,'aurora never leaks ctx.save stack')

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

 // 5. Full-engine two-hand multi-touch simulation (reproduces the Chromium NaN/save-stack whiteout)
 const engineFiles=[...['world','whale','ocean'].map(k=>'../shared/'+k),...['tier','painters','rift','worlds_pro','places','tuning','effects','instruments','current','recordings','backing','grooves','music','answer','pod','studio','code','keep','opening','scene','gestures','bounce','end'].map(k=>'../pod/'+k)]
 const fullSrc=engineFiles.map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')).join('\n').replace('/* VCSL */{}','{}')
 let fakeNow=1000,capturedTouch=false,saveDepth=0,rafQueue=[],renderErrCount=0
 const makeMockCtx=(canvas)=>{
  let _fill='#000',_stroke='#000'
  const checkColor=v=>{if(typeof v==='string'&&/NaN|undefined/.test(v))throw new SyntaxError('Invalid color: '+v)}
  const c={
   canvas,globalAlpha:1,globalCompositeOperation:'source-over',shadowBlur:0,lineWidth:1,lineCap:'butt',font:'',textAlign:'left',textBaseline:'alphabetic',
   get fillStyle(){return _fill},set fillStyle(v){checkColor(v);_fill=v},
   get strokeStyle(){return _stroke},set strokeStyle(v){checkColor(v);_stroke=v},
   save(){if(canvas===mockSurface)saveDepth++},
   restore(){if(canvas===mockSurface){saveDepth--;assert(saveDepth>=0,'unmatched restore()')}},
   setTransform(){},transform(){},translate(){},scale(){},rotate(){},
   beginPath(){},closePath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},bezierCurveTo(){},arc(){},ellipse(){},rect(){},roundRect(){},clip(){},setLineDash(){},
   fill(){},stroke(){},fillRect(){},strokeRect(){},fillText(){},measureText:s=>({width:s.length*7}),drawImage(){},
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   createLinearGradient:(x0,y0,x1,y1)=>{assert([x0,y0,x1,y1].every(Number.isFinite),'finite gradient coords');return {addColorStop:(_,col)=>checkColor(col)}},
   createRadialGradient:(x0,y0,r0,x1,y1,r1)=>{assert([x0,y0,r0,x1,y1,r1].every(Number.isFinite),'finite radial coords');return {addColorStop:(_,col)=>checkColor(col)}}
  }
  return c
 }
 const listeners={},winListeners={}
 const mkCanvas=()=>{const cv={width:390,height:844,style:{},isConnected:true};const c=makeMockCtx(cv);cv.getContext=()=>c;return cv}
 const mockSurface={
  width:780,height:1688,clientWidth:390,clientHeight:844,style:{cursor:''},isConnected:true,
  getBoundingClientRect:()=>({left:0,top:0,width:390,height:844}),
  setPointerCapture(){capturedTouch=true},
  addEventListener(ev,fn){(listeners[ev]??=[]).push(fn)}
 }
 mockSurface.getContext=()=>makeMockCtx(mockSurface)
 const winEnv={
  document:{createElement:()=>mkCanvas(),addEventListener(){},hidden:false},
  addEventListener(ev,fn){(winListeners[ev]??=[]).push(fn)},
  matchMedia:q=>({matches:q.includes('coarse')}),
  ResizeObserver:class{observe(){}},
  Path2D:class{moveTo(){}lineTo(){}bezierCurveTo(){}quadraticCurveTo(){}closePath(){}},
  localStorage:fakeStorage,
  devicePixelRatio:2,
  AudioContext:function(){throw new Error('headless')},
  performance:{now:()=>fakeNow},
  requestAnimationFrame:fn=>{rafQueue.push(fn);return rafQueue.length},
  cancelAnimationFrame:()=>{},
  setTimeout,clearTimeout,setInterval:()=>0,clearInterval:()=>{},
  console:{...console,error:(...a)=>{renderErrCount++;throw new Error('Unexpected render console.error: '+a.join(' '))}},
  globalThis:{screen:{width:390,height:844}}
 }
 winEnv.window=winEnv
 const nightSea=new Function('env',`with(env){${fullSrc}\nreturn nightSea}`)(winEnv)
 nightSea(mockSurface,{})
 const emit=(ev,props)=>{
  fakeNow+=32
  const e={button:0,isPrimary:true,pointerType:'touch',preventDefault(){},...props}
  for(const fn of listeners[ev]??[])fn(e)
  for(let k=0,n=rafQueue.length;k<n;k++){
   const fn=rafQueue.shift();saveDepth=0;fn(fakeNow);assert.equal(saveDepth,0,`balanced ctx.save/restore after ${ev}`)
  }
 }
 // Two simultaneous hands dragging across 16 frames + non-primary lift + cancel + fresh 2-hand drag
 emit('pointerdown',{pointerId:101,isPrimary:true,clientX:85,clientY:340})
 emit('pointerdown',{pointerId:102,isPrimary:false,clientX:295,clientY:290})
 for(let i=1;i<=16;i++){
  emit('pointermove',{pointerId:101,isPrimary:true,clientX:85+i*5,clientY:340-i*7})
  emit('pointermove',{pointerId:102,isPrimary:false,clientX:295-i*4,clientY:290+i*7})
 }
 assert.equal(capturedTouch,false,'touch pointers must not call setPointerCapture')
 emit('pointerup',{pointerId:101,isPrimary:true,clientX:165,clientY:228})
 for(let i=1;i<=8;i++)emit('pointermove',{pointerId:102,isPrimary:false,clientX:231-i*4,clientY:402-i*5})
 emit('pointercancel',{pointerId:102,isPrimary:false,clientX:199,clientY:362})
 emit('pointerdown',{pointerId:201,isPrimary:true,clientX:100,clientY:300})
 emit('pointerdown',{pointerId:202,isPrimary:false,clientX:280,clientY:300})
 for(let i=1;i<=8;i++){
  emit('pointermove',{pointerId:201,isPrimary:true,clientX:100+i*6,clientY:300-i*4})
  emit('pointermove',{pointerId:202,isPrimary:false,clientX:280-i*6,clientY:300+i*4})
 }
 emit('pointerup',{pointerId:202,isPrimary:false,clientX:232,clientY:332})
 emit('pointerup',{pointerId:201,isPrimary:true,clientX:148,clientY:268})
 assert.equal(renderErrCount,0,'zero render errors during full two-hand simulation')

 // 6. v1.0 itch.io web launch checks: start gate, iOS hint, credits modal, LICENSES.txt, and zero root-relative paths
 const htmlSrc=read('player.html')
 assert(htmlSrc.includes('initial-scale=1.0, maximum-scale=1.0, user-scalable=no'),'strict mobile viewport lock')
 assert(htmlSrc.includes('id="startGate"')&&htmlSrc.includes('Tap / Click to Start'),'start overlay present')
 assert(/flip off silent mode on iOS/i.test(htmlSrc),'iOS silent-switch hint present')
 assert(htmlSrc.includes('id="creditsModal"')&&htmlSrc.includes('id="creditsBtn"'),'credits modal present')
 assert(/startGate\.addEventListener\('pointerdown',dismissStartGate/.test(htmlSrc),'pointerdown audio unlock wired')
 assert(/startGate\.addEventListener\('touchend',dismissStartGate/.test(htmlSrc),'touchend audio unlock wired')
 assert(htmlSrc.includes('id="helpBtn"')&&htmlSrc.includes('id="gateGuideBtn"')&&htmlSrc.includes('id="guideModal"')&&htmlSrc.includes('id="tourCard"')&&htmlSrc.includes('starwhale-tour-done'),'tour and quick guide UI present')
 assert(htmlSrc.includes("closest?.('#creditsBtn,#gateGuideBtn')"),'dismissStartGate guards both #creditsBtn and #gateGuideBtn')
 const uiScript=htmlSrc.match(/<script>\s*'use strict'[\s\S]*?<\/script>/)?.[0]?.replace(/^<script>|<\/script>$/g,'')
 assert(uiScript&&uiScript.includes("const shelf='whalesong-pod-1'"),'found UI script block in player.html')
 new Function(uiScript)
 const buildSrc=fs.readFileSync(path.join(__dirname,'../build.cjs'),'utf8')
 assert(buildSrc.includes('window.self===window.top'),'iframe-safe SW registration guard')
 const licensesTxt=fs.readFileSync(path.join(__dirname,'../../LICENSES.txt'),'utf8')
 for(const idxObj of [freeIndex,proIndex,require('../sounds/guitars.json')]){
  for(const entries of Object.values(idxObj)){
   for(const e of entries)assert(licensesTxt.includes(e.file),`LICENSES.txt includes ${e.file}`)
  }
 }

 // 7. Keep-as-calf fidelity & Studio grid silence checks
 const testHook="if(!options.testing){"
 assert(fullSrc.includes(testHook),'found testing hook in engine source')
 const injectedSrc=fullSrc.replace(testHook,`options.expose?.({
  podVoices,soloVoiceIds,setTempo,stepTime,timeToStep,capturePhrase,soloStarExtras,keepPhraseCalf,liveVoiceShift,
  setSoloVoice,setSoloFeel,setSoloSnap,setSoloOct,openCalf,closeCalf,addBlankCalf,addDrumCalf,
  studioPress,studioMove,studioRelease,studioCursor,studioToggle,record,applyDrumPreset,setVoice,hush,
  phrased,hasChords,writeCode,readCode,loadPod,world,
  getClock:()=>({beat,step,bar,swing,downbeat}),setDownbeat:v=>{downbeat=v},
  setMusic:v=>{music=v},getPod:()=>pod,getLastPhrase:()=>lastPhrase,getEdit:()=>edit,
  begin,addNote,close,triggerSoloStar,maxNotes,maxTrailPoints,getDraft:()=>draft,getTrails:()=>trails,getSessionPoints:()=>sessionPoints,getStrokes:()=>strokes,openFirst,render
 });`+testHook)
 let api=null
 const nightSea7=new Function('env',`with(env){${injectedSrc}\nreturn nightSea}`)(winEnv)
 nightSea7(mockSurface,{testing:true,expose:x=>{api=x}})
 assert(api,'captured internal test API')

 let chirpCount=0,mockClock=0
 const mockPart={
  get time(){return 0},get nextBar(){return 0},
  clock:0,pump(){},chirp(){chirpCount++},softSnap:()=>{mockClock+=.12;return mockClock},soloStar(){},soloNote(){},seatLevel(){},refocus(){},rejoin(){},revoice(){},tint(){},refit(){},refitAll(){},fxAmount(){},soloRelease(){},songLevel(){},duck(){},unseat(){},cancelLead(){},mixBacking(){},farewell(){}
 }
 api.setMusic({part:mockPart,syncTempo(){},launch(){return mockPart}})
 api.setTempo(75,{silent:true})
 api.setDownbeat(10)
 const clk=api.getClock()
 assert(Math.abs(clk.step-.2)<1e-6,'75 BPM step is 0.2s')

 // Swung 1/16 steps at 75 BPM map back to exact 0..7 in 1 bar
 api.setSoloFeel(0);api.setSoloSnap(true)
 const sitarIdx=api.podVoices.findIndex(v=>v.name==='Sitar')
 const pianoIdx=api.podVoices.findIndex(v=>v.name==='Piano')
 const sub808Idx=api.podVoices.findIndex(v=>v.name==='Sub 808')
 const wobbleIdx=api.podVoices.findIndex(v=>v.name==='Wobble')
 const heavyIdx=api.podVoices.findIndex(v=>v.name==='Heavy Rhythm')
 const sitarSoloIdx=api.soloVoiceIds.indexOf(sitarIdx)
 assert(sitarIdx>0&&sitarSoloIdx>=0&&pianoIdx>0&&sub808Idx>0&&wobbleIdx>0&&heavyIdx>0,'resolved test voice indices')
 api.setSoloVoice(sitarSoloIdx);api.setSoloOct(1)
 const pts8=Array.from({length:8},(_,i)=>({x:.1+i*.08,y:.5,time:10+api.stepTime(i),pitch:5+i%5}))
 const cap8=api.capturePhrase(pts8,pts8[0].time)
 assert.deepStrictEqual(cap8.memory.map(n=>n.j),[0,1,2,3,4,5,6,7])
 assert.equal(cap8.bars,1,'8 1/16 notes fit in 1 bar')

 // Beat-4 phrase stays 1 bar; mid-bar phrase keeps beat offset
 const capBeat4=api.capturePhrase([12,13,14,15].map(j=>({x:.4,y:.5,time:10+api.stepTime(j),pitch:7})),10+api.stepTime(12))
 assert.deepStrictEqual(capBeat4.memory.map(n=>n.j),[12,13,14,15])
 assert.equal(capBeat4.bars,1,'beat-4 phrase stays 1 bar instead of expanding to 2')
 const capMid=api.capturePhrase([8,9,10,11,12,13].map(j=>({x:.4,y:.5,time:10+api.stepTime(j),pitch:8})),10+api.stepTime(8))
 assert.deepStrictEqual(capMid.memory.map(n=>n.j),[8,9,10,11,12,13],'mid-bar offset preserved')

 // 1/32 feel preserves .5 steps; Triplet feel maps cleanly to distinct .5 steps
 api.setSoloFeel(3)
 const cap32=api.capturePhrase([0,.5,1,1.5,2].map(j=>({x:.3,y:.5,time:10+api.stepTime(j),pitch:6})),10)
 assert.deepStrictEqual(cap32.memory.map(n=>n.j),[0,.5,1,1.5,2],'1/32 preserves half-steps')
 api.setSoloFeel(2)
 const capTrip=api.capturePhrase([0,1,2,3].map(k=>({x:.3,y:.5,time:10+k*(clk.beat/3),pitch:6+k})),10)
 assert.deepStrictEqual(capTrip.memory.map(n=>n.j),[0,1.5,2.5,4],'triplet maps to distinct steps')

 // Notes up to j=63.5 are retained (not truncated at 54) and >=64 dropped
 api.setSoloFeel(3)
 const capLong=api.capturePhrase([0,55,63.5,64,65].map(j=>({x:.3,y:.5,time:10+api.stepTime(j),pitch:7})),10)
 assert.deepStrictEqual(capLong.memory.map(n=>n.j),[0,55,63.5],'keeps notes up to 63.5 and drops >=64')
 assert.equal(capLong.bars,4)

 // soloStarExtras captures harm, anchor, bloom (chord), and comet tail
 api.setSoloFeel(0)
 const exHarm=api.soloStarExtras(5,0,12,.5,true,'normal')
 assert.equal(exHarm.length,1,'harm adds harmony voice')
 assert.equal(exHarm[0].time,12)
 const exAnchor=api.soloStarExtras(8,0,12,.5,false,'anchor')
 assert.equal(exAnchor.length,1,'anchor adds lower fifth')
 assert.equal(exAnchor[0].pitch,3)
 const exBloom=api.soloStarExtras(5,0,12,.5,false,'bloom')
 assert.equal(exBloom.length,2,'bloom adds 2 chord neighbors')
 assert(exBloom.every(e=>e.time===12),'bloom notes share onset step')
 const exComet=api.soloStarExtras(5,0,12,.5,false,'comet')
 assert.equal(exComet.length,2,'comet adds 2 tail notes')
 assert(Math.abs(exComet[0].time-(12+clk.step))<1e-6&&Math.abs(exComet[1].time-(12+2*clk.step))<1e-6,'comet spaces tail by step')

 // keepPhraseCalf preserves voice, octave, shift, custom:true, and polyphonic chords across save/load & Studio edits
 assert.equal(api.liveVoiceShift(sitarIdx),0)
 assert.equal(api.liveVoiceShift(pianoIdx),0)
 assert.equal(api.liveVoiceShift(sub808Idx),-24)
 assert.equal(api.liveVoiceShift(wobbleIdx),-24)
 assert.equal(api.liveVoiceShift(heavyIdx),-12)
 assert.equal(api.liveVoiceShift(0),-12)
 api.setSoloVoice(sitarSoloIdx);api.setSoloOct(1)
 const exBloom0=api.soloStarExtras(5,0,10+api.stepTime(0),.4,false,'bloom')
 const bloomCap=api.capturePhrase([{x:.4,y:.5,time:10+api.stepTime(0),pitch:5,extras:exBloom0},{x:.6,y:.4,time:10+api.stepTime(4),pitch:8}],10)
 assert(api.hasChords(bloomCap.memory),'captured bloom phrase retains simultaneous notes')
 api.setSoloVoice(0);api.setSoloOct(0) // switch away before pressing Keep as calf
 api.keepPhraseCalf()
 const kept=api.getPod().at(-1)
 assert(kept&&kept.custom===true&&kept.home===0,'kept calf is custom with home 0')
 assert.equal(kept.voice,sitarIdx,'preserves captured voice rather than later soloVoice')
 assert.equal(kept.octave,1,'preserves captured octave')
 assert.equal(kept.shift,0,'uses liveVoiceShift instead of tuneVoice octave-folding')
 assert(api.hasChords(kept.phrase),'kept calf retains chords')
 const t0Notes=kept.phrase.filter(n=>n.j===0)
 assert(t0Notes.length>=2&&t0Notes.every(n=>n.d===4),'melodic chord notes share duration to next onset')

 const codeStr=api.writeCode({calves:api.getPod(),world:api.world()})
 assert(api.loadPod(codeStr),'polyphonic custom kept calf round-trips through pod code')
 const reloaded=api.getPod().at(-1)
 assert.deepStrictEqual(reloaded.phrase,kept.phrase,'reloaded pod preserves exact chord notes & durations')

 // Studio preserves chords on melodic voice change, collapses when switching from kit back to melodic, and stays silent
 api.setMusic({part:mockPart,syncTempo(){},launch(){return mockPart}})
 chirpCount=0
 api.openCalf(reloaded)
 api.setVoice(pianoIdx)
 assert(api.hasChords(api.getEdit().calf.phrase),'melodic voice change preserves chords')
 api.studioPress({clientX:200,clientY:350,pointerId:9,button:0,pointerType:'mouse'})
 api.studioMove({clientX:240,clientY:280,pointerId:9,pointerType:'mouse'})
 api.studioRelease({pointerId:9,type:'pointerup'})
 api.studioCursor(1,0);api.studioCursor(0,1);api.studioToggle()
 api.record(2)
 assert.equal(api.getEdit().skip,undefined,'record no longer sets edit.skip')
 api.hush(api.getEdit().calf,true,false);api.hush(api.getEdit().calf,false,false)
 api.closeCalf()

 api.addDrumCalf()
 const drumCalf=api.getPod().at(-1)
 assert(api.getEdit()?.calf===drumCalf,'opened new drum calf')
 api.applyDrumPreset(0)
 api.setVoice(pianoIdx)
 assert.equal(api.hasChords(drumCalf.phrase),false,'switching drum kit to melodic collapses drum chords')
 api.closeCalf()

 api.addBlankCalf()
 const blank=api.getPod().at(-1)
 api.setVoice(sitarIdx)
 assert.equal(chirpCount,0,'Studio grid edits, preset load, cursor, record, voice switch, and unhush fire zero chirp previews')
 api.closeCalf()

 // 8. Rolling live star trail buffer (FIFO eviction) & preserved stepped placement cap
 api.setMusic(null)
 api.openFirst()
 api.setMusic({part:mockPart,syncTempo(){},launch(){return mockPart}})
 api.setDownbeat(20)
 api.begin(20)
 const liveDraft=api.getDraft()
 assert(liveDraft&&liveDraft.seq===0,'new live trail initializes seq=0')
 const sessionLog=api.getSessionPoints()
 sessionLog.length=0
 for(let i=0;i<100;i++){
  const x=.1+((i*17)%80)/100,y=.2+((i*11)%60)/100,tNow=20+i*.12
  const res=api.triggerSoloStar({x,y,vel:.9,tNow,trail:liveDraft})
  assert(res,'triggerSoloStar emits note '+i)
 }
 assert.equal(liveDraft.points.length,api.maxTrailPoints,'live trail caps visually at maxTrailPoints instead of halting emission')
 assert.equal(liveDraft.seq,100,'live trail monotonically tracks emitted sequence count')
 const expectedLastX=.1+((99*17)%80)/100,expectedLastY=.2+((99*11)%60)/100
 assert(Math.abs(liveDraft.points.at(-1).x-expectedLastX)<1e-6&&Math.abs(liveDraft.points.at(-1).y-expectedLastY)<1e-6,'newest visual star tracks current cursor coordinates')
 assert.equal(liveDraft.points.at(-1).seq,99,'newest star has seq 99')
 assert.equal(liveDraft.points[0].seq,100-api.maxTrailPoints,'oldest visual star was evicted FIFO')
 for(let i=1;i<liveDraft.points.length;i++){
  assert.equal(liveDraft.points[i].seq,liveDraft.points[i-1].seq+1,'trail seq stays strictly consecutive after eviction')
 }
 assert.equal(sessionLog.length,100,'phrase capture log retains full session points independently of visual ring cap')
 saveDepth=0;api.render(45);assert.equal(saveDepth,0,'balanced ctx.save/restore rendering rolled-over live trail')
 api.close(46)
 saveDepth=0;api.render(46.5);assert.equal(saveDepth,0,'balanced ctx.save/restore rendering closed rolled-over trail')

 api.begin(50)
 const stepDraft=api.getDraft()
 stepDraft.stepped=true
 for(let i=0;i<api.maxNotes;i++){
  const pt=api.addNote(.15+i*.01,.5,50+i*.1,true,1,6,50+i*.1,null,stepDraft)
  assert(pt,'stepped draft accepts note '+i)
 }
 assert.equal(stepDraft.points.length,api.maxNotes,'stepped draft fills to maxNotes')
 assert.equal(api.addNote(.9,.5,60,true,1,6,60,null,stepDraft),null,'stepped draft preserves hard maxNotes cap')
 assert.equal(stepDraft.points[0].seq,0,'stepped draft does not evict earliest star')
 stepDraft.points.length=0
 api.close(61)

 console.log('ok tier gating, billing hooks, 49 voices, 12 worlds, 60 grooves, multi-touch canvas safety, itch launch readiness, keep-as-calf fidelity, studio silence, and rolling star trail buffer')
})
