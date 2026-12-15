
// THE POD
// Each finished phrase leaves a calf that keeps singing it, then the whale's answer to it,
// on the same eight-bar cycle as the chords.
const podLimit=()=>typeof tierLimits==='function'?tierLimits().podMax:6
const penLimit=()=>typeof tierLimits==='function'?tierLimits().penMax:12
const podSongBars=16
// Each voice has its own register, so calves stack like parts in an arrangement.
const drumRows=['Kick','Snare','Tom','Conga','Rim','Clap','Hat','Shaker']
const voiceCategories=[
 {id:'keys',name:'Keys & Mallets',short:'Keys'},
 {id:'strings',name:'Strings & Plucked',short:'Strings'},
 {id:'guitars',name:'Electric Guitars',short:'Guitars'},
 {id:'winds',name:'Winds & Voices',short:'Winds'},
 {id:'synth',name:'Synths & Leads',short:'Synths'},
 {id:'bass',name:'Bass & Sub',short:'Bass'},
 {id:'drums',name:'Drums & Kits',short:'Drums'}
]
const podVoices=[
 {name:'Whale',cat:'winds',tint:ice,center:65,level:.12,rise:.075,fall:.38,glide:2.2,space:.85,echo:.22,filter:'whale',partials:[[.5,.22],[1,1],[2,.36],[3,.14],[4,.05]]},
 {name:'Harp',cat:'strings',tint:'255,206,120',center:73,level:.185,sample:'harp',rise:.003,fall:.72,space:.74,echo:.24,filter:'pluck',partials:[[1,.14]]},
 {name:'Strings',cat:'strings',tint:'196,160,255',center:53,level:.155,sample:'silk',base:59,zones:[47,59,71],rise:.09,fall:.48,space:.82,echo:.16,filter:'warm',partials:[[1,.2]]},
 {name:'Whistle',cat:'winds',tint:'255,158,186',center:79,level:.088,rise:.055,fall:.36,glide:3.0,breath:.09,space:.78,echo:.26,partials:[[1,1],[2,.08],[3,.02]]},
 {name:'Bells',cat:'keys',tint:seafoam,center:83,level:.125,sample:'glass',base:76,zones:[64,76,88],rise:.002,fall:.72,space:.82,echo:.28,filter:'pluck',partials:[[.5,.15]]},
 {name:'Choir',cat:'winds',tint:'255,165,112',center:69,level:.14,sample:'choir',base:64,zones:[52,64,76],rise:.11,fall:.5,glide:1.3,space:.9,echo:.22,filter:'warm',partials:[[1,.22]]},
 {name:'Marimba',cat:'keys',tint:'196,238,122',center:62,level:.19,sample:'marimba',rise:.002,fall:.34,space:.46,echo:.14,filter:'pluck',partials:[]},
 {name:'Keys',cat:'keys',tint:'232,232,238',wash:.94,center:66,level:.15,sample:'key',base:64,zones:[52,64,76],rise:.003,fall:.44,space:.56,echo:.16,filter:'pluck',partials:[]},
 {name:'Bass',cat:'bass',tint:'112,128,255',center:41,level:.29,sample:'bass',base:35,zones:[28,35,47],rise:.003,fall:.24,space:.14,echo:0,filter:'bass',partials:[]},
 {name:'Guitar',cat:'strings',tint:'240,120,88',center:59,level:.175,sample:'guitar',base:57,zones:[45,57,69],rise:.002,fall:.52,space:.52,echo:.18,filter:'pluck',partials:[]},
 {name:'Flute',cat:'winds',tint:'206,250,190',center:76,level:.135,sample:'flute',base:76,zones:[64,76,88],rise:.045,fall:.28,space:.76,echo:.22,filter:'warm',partials:[]},
 {name:'Horn',cat:'winds',tint:'255,216,72',center:55,level:.155,sample:'horn',base:57,zones:[45,57,69],rise:.032,fall:.26,space:.64,echo:.14,filter:'brass',partials:[]},
 {name:'Organ',cat:'keys',tint:'224,108,238',center:60,level:.13,sample:'organ',base:60,zones:[48,60,72],rise:.006,fall:.14,space:.54,echo:.1,filter:'warm',partials:[]},
 {name:'Kalimba',cat:'keys',tint:'74,206,160',center:69,level:.155,sample:'kalimba',base:69,zones:[57,69,81],rise:.002,fall:.52,space:.54,echo:.2,filter:'pluck',partials:[]},
 {name:'Synth',cat:'synth',tint:'255,96,158',center:71,level:.135,sample:'synth',base:69,zones:[57,69,81],rise:.004,fall:.34,space:.58,echo:.2,filter:'synth',partials:[]},
 // Each pair of rows shares a label. Entries give the two strokes, volume,
 // two playback rates and stereo position. Keep the original voice IDs stable.
 {name:'Drums',cat:'drums',detail:'Acoustic drums · lower hat closed, upper hat open',tint:'239,166,121',center:67,level:1.12,space:.18,echo:.025,rows:drumRows,kit:[
  ['kick','kick',.67,.97,1.1,0],['snare','snare',.54,.96,1.1,-.045],
  ['floor','rack',.46,1,1.12,-.23],['conga','quinto',.37,.94,1,.24],
  ['rim','shot',.34,.98,.95,-.14],['clap','clap',.39,.96,1.07,.14],
  ['hat','open',.22,1,.97,.26],['shaker','sand',.24,.95,1.04,-.28]]},
 {name:'Piano',cat:'keys',detail:'Grand piano',tint:'255,239,197',center:64,level:.205,sample:'piano',rise:.002,fall:.81,space:.51,echo:.095,filter:'pluck',partials:[]},
 {name:'Vibes',cat:'keys',detail:'Vibraphone',tint:'122,246,221',center:72,level:.158,sample:'vibes',rise:.002,fall:1.12,space:.68,echo:.17,filter:'pluck',partials:[]},
 {name:'Reef',cat:'drums',detail:'Hand percussion · frame drum, cajón and bongos',tint:'255,138,101',center:67,level:1.12,space:.34,echo:.072,
  rows:['Frame','Cajón','Log','Bongo','Clave','Clap','Tamb.','Shaker'],kit:[
  ['frame','frame',.57,.78,1,0],['cajon','cajon',.54,.97,1.17,-.06],
  ['log','wood',.42,.98,1.06,-.27],['bongo','bongoHi',.42,.96,1,.24],
  ['clave','clave',.27,.87,1.1,-.24],['clap','clap',.36,.87,1.03,.16],
  ['tamb','jingles',.19,.92,1,.26],['sand','shaker',.22,.95,1.1,-.28]]},
 {name:'Electro',cat:'drums',detail:'Original electronic drum kit',tint:'205,140,255',center:67,level:1.18,space:.18,echo:.04,rows:drumRows,electronic:true,kit:[
  ['kick','kick',.56,.92,1.08,0],['snare','snare',.54,.92,1.1,-.04],
  ['tom','tom',.44,.86,1.12,-.28],['conga','conga',.38,.88,1.15,.24],
  ['rim','rim',.36,.94,1.1,-.14],['clap','clap',.38,.95,1.08,.14],
  ['hat','hat',.28,.92,1.12,.28],['shaker','shaker',.28,.93,1.1,-.22]]},
 {name:'Wobble',cat:'bass',detail:'Pulsing low bass · two sweeps per beat',tint:'113,248,194',center:40,level:.26,electric:'wobble',rise:.005,fall:.21,space:.09,echo:0,partials:[]},
 {name:'Growl',cat:'bass',detail:'FM bass with a shifting vowel',tint:'250,97,165',center:41,level:.24,electric:'growl',rise:.005,fall:.23,space:.13,echo:.04,partials:[]},
 {name:'Laser',cat:'synth',detail:'Short sliding FM pluck',tint:'243,225,107',center:72,level:.145,electric:'laser',rise:.002,fall:.23,space:.43,echo:.18,filter:'pluck',partials:[]},
 {name:'Surge',cat:'synth',detail:'Wide detuned saw lead',tint:'141,165,255',center:62,level:.165,electric:'surge',rise:.012,fall:.34,space:.49,echo:.13,partials:[]},
 // Starwhale Pro voices (24..44)
 {name:'Rhodes',cat:'keys',pro:true,detail:'Warm vintage tine electric piano',tint:'255,212,138',center:63,level:.195,sample:'rhodes',rise:.002,fall:.62,space:.58,echo:.16,filter:'pluck',partials:[]},
 {name:'Celesta',cat:'keys',pro:true,detail:'Crystalline bell-keyboard chime',tint:'208,246,255',center:80,level:.165,sample:'celesta',rise:.002,fall:.72,space:.74,echo:.24,filter:'pluck',partials:[]},
 {name:'Steelpan',cat:'keys',pro:true,detail:'Resonant steel handpan drum',tint:'120,248,200',center:68,level:.185,sample:'steelpan',rise:.002,fall:.6,space:.56,echo:.18,filter:'pluck',partials:[]},
 {name:'Clavinet',cat:'keys',pro:true,detail:'Funky percussive string keyboard',tint:'255,180,104',center:60,level:.18,sample:'clav',rise:.002,fall:.34,space:.4,echo:.12,filter:'pluck',partials:[]},
 {name:'Cello',cat:'strings',pro:true,detail:'Expressive bowed low strings',tint:'186,142,255',center:50,level:.19,sample:'cello',rise:.05,fall:.48,glide:1.1,space:.76,echo:.15,partials:[]},
 {name:'Pizzicato',cat:'strings',pro:true,detail:'Short plucked orchestral strings',tint:'255,176,196',center:63,level:.21,sample:'pizz',rise:.002,fall:.4,space:.56,echo:.16,filter:'pluck',partials:[]},
 {name:'Koto',cat:'strings',pro:true,detail:'Silk-stringed zither pluck',tint:'255,198,148',center:66,level:.195,sample:'koto',rise:.002,fall:.56,space:.64,echo:.2,filter:'pluck',partials:[]},
 {name:'Sitar',cat:'strings',pro:true,detail:'Buzzing jawari drone strings',tint:'255,162,92',center:58,level:.19,sample:'sitar',rise:.002,fall:.62,glide:1.6,space:.66,echo:.22,filter:'pluck',partials:[]},
 {name:'Trumpet',cat:'winds',pro:true,detail:'Warm muted jazz horn',tint:'255,214,96',center:68,level:.17,sample:'trumpet',rise:.018,fall:.28,glide:.9,space:.66,echo:.18,partials:[]},
 {name:'Sax',cat:'winds',pro:true,detail:'Velvet smoky tenor saxophone',tint:'255,172,118',center:60,level:.18,sample:'sax',rise:.025,fall:.32,glide:1.2,space:.68,echo:.2,partials:[]},
 {name:'Panflute',cat:'winds',pro:true,detail:'Airy recorded vessel flute',tint:'168,248,214',center:74,level:.17,sample:'panflute',rise:.028,fall:.34,space:.78,echo:.24,partials:[]},
 {name:'Chiptune',cat:'synth',pro:true,detail:'8-bit retro arpeggiated pulse wave',tint:'132,255,158',center:72,level:.135,electric:'chip',rise:.002,fall:.18,space:.36,echo:.16,partials:[]},
 {name:'DreamPad',cat:'synth',pro:true,detail:'Shimmering singing crystal glass pad',tint:'190,152,255',center:76,level:.19,sample:'dreampad',rise:.14,fall:.88,space:.88,echo:.24,partials:[]},
 {name:'Pluck',cat:'synth',pro:true,detail:'Crisp trance & house poly synth',tint:'104,236,255',center:68,level:.15,electric:'pluck',rise:.002,fall:.28,space:.52,echo:.2,filter:'pluck',partials:[]},
 {name:'GlassBell',cat:'synth',pro:true,detail:'Resonant studio handchime bells',tint:'164,250,255',center:76,level:.175,sample:'glassbell',rise:.002,fall:.82,space:.78,echo:.25,filter:'pluck',partials:[]},
 {name:'Sub 808',cat:'bass',pro:true,detail:'Deep pitch-dropped boom bass',tint:'255,112,138',center:38,level:.27,electric:'sub808',rise:.004,fall:.36,space:.08,echo:0,partials:[]},
 {name:'Acid 303',cat:'bass',pro:true,detail:'Squeltchy resonant analog acid bass',tint:'198,255,96',center:42,level:.22,electric:'acid',rise:.003,fall:.24,space:.18,echo:.06,partials:[]},
 {name:'Reese',cat:'bass',pro:true,detail:'Detuned liquid drum-and-bass growl',tint:'152,148,255',center:40,level:.225,electric:'reese',rise:.012,fall:.32,space:.2,echo:.04,partials:[]},
 {name:'808 Kit',cat:'drums',pro:true,detail:'Authentic Roland TR-808 recordings · lower hat closed, upper hat open',tint:'255,126,148',center:67,level:1.15,space:.16,echo:.03,
  rows:['808 Kick','808 Snare','Low Tom','Cowbell','Rim','808 Clap','Hi-Hat','Maraca'],kit:[
  ['kick808','kick808',.64,.96,1.06,0],['snare808','snare808',.52,.94,1.08,-.04],
  ['tom808','tom808',.46,.84,1.14,-.24],['cowbell808','cowbell808',.34,.98,1.04,.22],
  ['rim808','rim808',.38,.95,1.08,-.14],['clap808','clap808',.42,.96,1.06,.16],
  ['hat808','open808',.25,1,.96,.26],['maraca808','maraca808',.26,.94,1.08,-.24]]},
 {name:'Lo-Fi Kit',cat:'drums',pro:true,detail:'Dusty vintage tape drums · lower hat closed, upper hat open',tint:'236,196,138',center:67,level:1.14,space:.24,echo:.05,
  rows:['Vinyl Kick','Dust Snare','Lo-Fi Tom','808 Sub','Rim','Vinyl Clap','Brush Hat','Cymbal'],kit:[
  ['kickLofi','kickLofi',.62,.94,1.05,0],['snareLofi','snareLofi',.5,.92,1.08,-.05],
  ['rimLofi','rimLofi',.38,.92,1.06,-.2],['foleyLofi','foleyLofi',.36,.95,1.08,.22],
  ['snapLofi','snapLofi',.34,.96,1.06,-.16],['clapLofi','clapLofi',.38,.94,1.06,.14],
  ['hatLofi','openLofi',.24,1,.96,.24],['crackleLofi','crackleLofi',.24,.92,1.08,-.26]]},
 {name:'Taiko',cat:'drums',pro:true,detail:'Recorded world & orchestral percussion ensemble',tint:'255,156,96',center:67,level:1.16,space:.38,echo:.07,
  rows:['Odaiko','Shime','Rim/Ka','Tsuzumi','Hyoshigi','Bell','Chappa','Wind'],kit:[
  ['odaiko','odaiko',.68,.88,1.04,0],['shime','shime',.54,.94,1.12,-.06],
  ['ka','ka',.4,.94,1.1,-.24],['tsuzumi','tsuzumi',.44,.9,1.16,.24],
  ['hyoshigi','hyoshigi',.34,.95,1.08,-.18],['rin','rin',.28,.96,1.05,.22],
  ['chappa','chappa',.28,.92,1.06,.28],['windPerc','windPerc',.26,.94,1.08,-.28]]},
 // Append only. Voice numbers are part of shared pod links.
 {name:'Clean Electric',cat:'guitars',sample:'bridge',amp:'clean',detail:'Bright bridge pickup · clean rhythm',tint:'113,235,225',center:59,level:.23,rise:.002,fall:.39,space:.37,echo:.12,filter:'pluck',partials:[]},
 {name:'Blues Crunch',cat:'guitars',sample:'bridge',amp:'blues',detail:'Warm mids · soft breakup',tint:'255,184,94',center:57,level:.162,rise:.003,fall:.32,space:.29,echo:.09,partials:[]},
 {name:'Heavy Rhythm',cat:'guitars',sample:'bridge',amp:'heavy',detail:'Tight high gain · palm mute',tint:'255,113,105',center:47,level:.265,rise:.002,fall:.105,space:.1,echo:0,partials:[]},
 {name:'Singing Lead',cat:'guitars',sample:'bridge',amp:'lead',detail:'Long sustain · delayed vibrato',tint:'205,157,255',center:67,level:.133,rise:.009,fall:.54,space:.46,echo:.24,partials:[]}
]
// How a calf with nothing on it starts out.
const plain={fx:0,amount:.5}
// Places around the mother. On a wide screen the second number is measured from her body.
// On a tall one it is a fraction of the open sky, above her (a) or below her (b).
const podPlaces={
 wide:[[.085,60],[.9,205],[.53,-165],[.7,315],[.28,-160],[.205,300],[.82,-145],[.14,-130],[.46,285],[.62,135]],
 tall:[[.15,.16,'b'],[.82,.12,'b'],[.6,.55,'a'],[.7,.78,'b'],[.26,.4,'a'],[.23,.84,'b'],[.84,.36,'a'],[.16,.66,'a'],[.48,.22,'b'],[.52,.9,'b']]
}
let pod=[],pen=[],calfSerial=0,lastTurn=null,lastPhrase=null,notice=null,hovered=null
// The whale can loop a shared melody, and the sky holds glowing Constellation Hooks.
const soloVoiceIds=[0,14,9,10,11,1,7,16,17,20,21,22,23,2,3,4,5,6,8,12,13,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,45,46,47,48]
const rhythmFeels=[{name:'1/16',label:'1/16 Pocket'},{name:'1/8',label:'1/8 Flow'},{name:'Trip',label:'Triplet Cascade'},{name:'1/32',label:'1/32 Runs'}]
const pinTint='236,158,255'
const hookSets=[
 {name:'Drift',hooks:[
  {label:'Low · Tide Anchor',tint:gold,stars:[
   [.10,.61,.00,'anchor'],[.17,.54,.21],[.24,.59,.00],[.30,.48,.42,'bloom'],[.35,.55,.21]
  ]},
  {label:'Mid · Silver Arch',tint:null,stars:[
   [.39,.44,.25,'anchor'],[.45,.36,.52],[.52,.30,.75,'bloom'],[.58,.38,.48],[.64,.28,.79,'comet'],[.68,.39,.42]
  ]},
  {label:'High · Starfall',tint:seafoam,stars:[
   [.71,.22,.82],[.77,.16,1.00,'comet'],[.83,.25,.68],[.88,.18,.95,'bloom'],[.92,.31,.55]
  ]}
 ]},
 {name:'Swell',hooks:[
  {label:'Low · Deep Current',tint:gold,stars:[
   [.09,.56,.20,'anchor'],[.15,.62,.00],[.22,.50,.40,'bloom'],[.29,.57,.18],[.34,.45,.45]
  ]},
  {label:'Mid · Rising Wing',tint:null,stars:[
   [.37,.47,.26,'anchor'],[.43,.40,.48],[.49,.32,.70],[.56,.27,.84,'bloom'],[.62,.35,.54],[.67,.29,.76,'comet']
  ]},
  {label:'High · Crown Mist',tint:seafoam,stars:[
   [.70,.33,.56],[.76,.24,.78,'bloom'],[.82,.16,1.00,'comet'],[.87,.26,.72],[.92,.19,.94]
  ]}
 ]},
 {name:'Pulse',hooks:[
  {label:'Low · Harbor Lantern',tint:gold,stars:[
   [.08,.59,.00,'anchor'],[.14,.49,.35],[.20,.58,.08],[.27,.46,.42,'bloom'],[.33,.54,.18]
  ]},
  {label:'Mid · Wave Crest',tint:null,stars:[
   [.36,.33,.66,'bloom'],[.42,.45,.32],[.48,.29,.76],[.55,.41,.44,'anchor'],[.61,.26,.82,'comet'],[.66,.38,.50]
  ]},
  {label:'High · Zenith Bells',tint:seafoam,stars:[
   [.69,.20,.90,'bloom'],[.75,.31,.60],[.81,.15,1.00,'comet'],[.86,.27,.68],[.91,.18,.94]
  ]}
 ]},
 {name:'Dream',hooks:[
  {label:'Low · Moon Cradle',tint:gold,stars:[
   [.11,.55,.22],[.17,.61,.00,'anchor'],[.23,.52,.38],[.29,.45,.46,'bloom'],[.34,.58,.14]
  ]},
  {label:'Mid · Veil Span',tint:null,stars:[
   [.38,.42,.36,'anchor'],[.45,.31,.72,'bloom'],[.52,.39,.48],[.59,.26,.82,'comet'],[.65,.34,.58]
  ]},
  {label:'High · Halo Drift',tint:seafoam,stars:[
   [.68,.27,.66],[.74,.19,.92,'bloom'],[.80,.29,.60],[.86,.16,1.00,'comet'],[.91,.24,.76],[.94,.34,.54]
  ]}
 ]},
 {name:'Cascade',hooks:[
  {label:'Low · Step Stone',tint:gold,stars:[
   [.09,.61,.00,'anchor'],[.17,.55,.20],[.25,.49,.40],[.33,.44,.60,'bloom']
  ]},
  {label:'Mid · River Run',tint:null,stars:[
   [.37,.44,.22,'anchor'],[.43,.36,.44],[.49,.28,.66,'bloom'],[.55,.38,.40],[.61,.30,.68,'comet'],[.67,.41,.36]
  ]},
  {label:'High · Meteor Shower',tint:seafoam,stars:[
   [.71,.16,1.00,'comet'],[.76,.22,.80],[.81,.28,.60],[.87,.20,.88,'bloom'],[.92,.33,.54]
  ]}
 ]},
 {name:'Orbit',hooks:[
  {label:'Low · Gravity Well',tint:gold,stars:[
   [.11,.55,.20],[.18,.46,.42,'bloom'],[.27,.53,.20],[.21,.62,.00,'anchor'],[.13,.49,.40]
  ]},
  {label:'Mid · Saturn Arc',tint:null,stars:[
   [.38,.38,.42,'anchor'],[.45,.28,.72],[.56,.26,.94,'bloom'],[.64,.35,.58,'comet'],[.57,.45,.32],[.45,.46,.54]
  ]},
  {label:'High · Comet Ring',tint:seafoam,stars:[
   [.72,.25,.66],[.79,.15,1.00,'comet'],[.89,.18,.80,'bloom'],[.92,.29,.56],[.81,.34,.36]
  ]}
 ]},
 {name:'Echoes',hooks:[
  {label:'Low · Twin Pulse',tint:gold,stars:[
   [.09,.60,.00,'anchor'],[.15,.49,.36],[.21,.58,.12],[.27,.46,.44,'bloom'],[.33,.56,.20]
  ]},
  {label:'Mid · Bridge Call',tint:null,stars:[
   [.37,.46,.28,'anchor'],[.43,.30,.72,'bloom'],[.49,.42,.44],[.56,.26,.82,'comet'],[.62,.39,.52],[.67,.31,.76]
  ]},
  {label:'High · Prism Peaks',tint:seafoam,stars:[
   [.70,.31,.56],[.76,.16,1.00,'bloom'],[.82,.27,.68],[.88,.15,.98,'comet'],[.93,.28,.62]
  ]}
 ]},
 {name:'Aurora',hooks:[
  {label:'Low · Trench Climb',tint:gold,stars:[
   [.09,.63,.00,'anchor'],[.16,.56,.20],[.21,.47,.42,'bloom'],[.28,.55,.20],[.34,.44,.46]
  ]},
  {label:'Mid · Polar Ribbon',tint:null,stars:[
   [.38,.48,.22,'anchor'],[.44,.38,.48],[.50,.25,.80,'bloom'],[.56,.35,.54],[.62,.24,.84,'comet'],[.68,.37,.50]
  ]},
  {label:'High · Skyline Spire',tint:seafoam,stars:[
   [.71,.33,.50],[.76,.22,.78,'bloom'],[.82,.14,1.00,'comet'],[.88,.24,.74],[.93,.18,.96]
  ]}
 ]}
]
let song=null,songSerial=0,loopOn=false,soloVoice=0,whaleHarm=false,soloOct=0,hookSet=0,soloSnap=true
let soloFeel=0,pinnedHook=null,orbitComet=null,lastTrace=[]
let shiftHeld=false,octUpKey=false,octDownKey=false
const hookPulses=new Map()
const livePlay={active:false,hover:false,x:.5,y:.5,hx:.5,hy:.5,pitch:7,hpitch:7,speed:0,wiggle:0,harm:false,hoverStar:null,glow:0,lift:0,tilt:0,energy:0,ringAt:-1e3,pointers:new Map()}
const effectiveHarm=()=>whaleHarm||shiftHeld
const effectiveOct=()=>clamp(soloOct+(octUpKey?1:0)-(octDownKey?1:0),-1,1)
const feelStep=(feel=soloFeel)=>feel===1?beat/2:feel===2?beat/3:feel===3?step/2:step
const currentBarIdx=(atTime=now())=>downbeat===null?0:max(0,floor((atTime-downbeat)/bar+1e-4))
function activeChordDegrees(barIdx=currentBarIdx()){
 const [n,show]=barAt(barIdx),{b}=groove(n,show),{scale:S,chords}=tuningAt(barIdx),key=chords[changes[b]]
 const pcs=new Set(key.map(m=>((m%12)+12)%12))
 const degs=[]
 for(let p=0;p<16;p++)if(pcs.has(((S[p]%12)+12)%12))degs.push(p)
 return degs.length?degs:[0,3,5,8,10,13,15]
}
function resolveSlotDegree(slot,barIdx=currentBarIdx()){
 const degs=activeChordDegrees(barIdx)
 return degs[clamp(Math.round(clamp(slot)*(degs.length-1)),0,degs.length-1)]
}
function nearestChordDegree(y,barIdx=currentBarIdx()){
 const target=degree(y),degs=activeChordDegrees(barIdx)
 let best=degs[0],dist=Infinity
 for(const d of degs){const k=abs(d-target);if(k<dist){dist=k;best=d}}
 return best
}
function harmonyDegree(deg,barIdx=currentBarIdx()){
 const degs=activeChordDegrees(barIdx)
 let idx=0,dist=Infinity
 degs.forEach((d,i)=>{const k=abs(d-deg);if(k<dist){dist=k;idx=i}})
 return idx+2<degs.length?degs[idx+2]:degs[max(0,idx-2)]
}
function chordNeighbors(deg,barIdx=currentBarIdx(),count=2,preferDown=false){
 const degs=activeChordDegrees(barIdx)
 let idx=0,dist=Infinity
 degs.forEach((d,i)=>{const k=abs(d-deg);if(k<dist){dist=k;idx=i}})
 const goDown=preferDown||idx>=degs.length-count
 const out=[]
 if(goDown){
  for(let i=idx-1;i>=0&&out.length<count;i--)out.push(degs[i])
  for(let i=idx+1;i<degs.length&&out.length<count;i++)out.push(degs[i])
 }else{
  for(let i=idx+1;i<degs.length&&out.length<count;i++)out.push(degs[i])
  for(let i=idx-1;i>=0&&out.length<count;i--)out.push(degs[i])
 }
 return out
}
function soloStarExtras(deg,barIdx,at,x,harm,kind){
 const extras=[]
 if(harm){
  const hDeg=harmonyDegree(deg,barIdx)
  if(hDeg!==deg)extras.push({pitch:hDeg,time:at,x:clamp(x+(x>.5?-.18:.18),.04,.96),y:rowY(hDeg)})
 }
 if(kind==='anchor'){
  const lowDeg=deg>=5?deg-5:harmonyDegree(deg,barIdx)
  if(lowDeg!==deg)extras.push({pitch:lowDeg,time:at,x:clamp(x-.08,.04,.96),y:rowY(lowDeg)})
 }else if(kind==='bloom'){
  chordNeighbors(deg,barIdx,2,deg>=12).forEach((d,i)=>{
   extras.push({pitch:d,time:at,x:clamp(x+(i?-.14:.14),.04,.96),y:rowY(d)})
  })
 }else if(kind==='comet'){
  const tailStep=soloFeel===1?beat/4:feelStep()
  chordNeighbors(deg,barIdx,2,deg>=11).forEach((d,i)=>{
   extras.push({pitch:d,time:at+tailStep*(i+1),x:clamp(x+(i?.12:.06),.04,.96),y:rowY(d)})
  })
 }
 return extras
}
function hookStarPos(setIdx,hIdx,sIdx,t=current){
 const stars=hookSets[setIdx].hooks[hIdx].stars,raw=stars[sIdx],kind=raw[3]??'normal'
 const wideU=smooth(.72,1.05,W/max(1,H))
 let bx=raw[0],by=raw[1]
 if(wideU<1){
  let xMin=Infinity,xMax=-Infinity,yMin=Infinity,yMax=-Infinity
  for(const s of stars){
   if(s[0]<xMin)xMin=s[0];if(s[0]>xMax)xMax=s[0]
   if(s[1]<yMin)yMin=s[1];if(s[1]>yMax)yMax=s[1]
  }
  const nx=xMax>xMin?(raw[0]-xMin)/(xMax-xMin):.5
  const ny=yMax>yMin?(raw[1]-yMin)/(yMax-yMin):.5
  const bands=[[.53,.65],[.33,.47],[.14,.27]],band=bands[hIdx]??bands[1]
  const px=mix(.11,.89,nx),py=mix(band[0],band[1],ny)
  bx=mix(px,raw[0],wideU);by=mix(py,raw[1],wideU)
 }
 if(reduced||paused)return [bx,by,raw[2],kind]
 const ph=t*.72+setIdx*1.9+hIdx*2.3+sIdx*1.35
 return [clamp(bx+.0042*sin(ph),.03,.97),clamp(by+.0042*cos(ph*.87),.06,.88),raw[2],kind]
}
function getActiveHooks(t=current,barIdx=currentBarIdx(t)){
 const set=hookSets[hookSet]
 const list=set.hooks.map((hook,hIdx)=>({
  label:hook.label,
  tint:hook.tint??podVoices[soloVoiceIds[soloVoice]].tint,
  stars:hook.stars.map((_,sIdx)=>{
   const [x,y,slot,kind]=hookStarPos(hookSet,hIdx,sIdx,t)
   return {uid:hookSet+':'+hIdx+':'+sIdx,hookIdx:hIdx,starIdx:sIdx,x,y,slot,kind,deg:resolveSlotDegree(slot,barIdx)}
  })
 }))
 if(pinnedHook?.stars?.length){
  list.push({
   label:'Pinned · Your Hook',tint:pinTint,pinned:true,
   stars:pinnedHook.stars.map(([rx,ry,slot,kind='normal'],sIdx)=>{
    const ph=t*.66+9.4+sIdx*1.4
    const x=reduced||paused?rx:clamp(rx+.0038*sin(ph),.03,.97)
    const y=reduced||paused?ry:clamp(ry+.0038*cos(ph*.89),.06,.88)
    return {uid:'pin:'+sIdx,hookIdx:list.length,starIdx:sIdx,x,y,slot,kind,deg:resolveSlotDegree(slot,barIdx)}
   })
  })
 }
 return list
}
function starRadiusNorm(radiusPx=42){
 const r=typeof getSurfRect==='function'?getSurfRect():surface.getBoundingClientRect(),w=max(1,r.width),h=max(1,r.height)
 return [radiusPx/w,radiusPx/h]
}
function findHookStar(x,y,t=current,radiusPx=42){
 const [rx,ry]=starRadiusNorm(radiusPx),hooks=getActiveHooks(t)
 let best=null,bestD=1
 for(const h of hooks){
  for(const st of h.stars){
   const d=hypot((x-st.x)/rx,(y-st.y)/ry)
   if(d<bestD){bestD=d;best={...st,tint:h.tint}}
  }
 }
 return best
}
function crossedHookStars(x0,y0,x1,y1,t=current,radiusPx=42){
 const [rx,ry]=starRadiusNorm(radiusPx),dx=(x1-x0)/rx,dy=(y1-y0)/ry,segLen2=dx*dx+dy*dy
 const hits=[]
 for(const h of getActiveHooks(t)){
  for(const st of h.stars){
   const px=(st.x-x0)/rx,py=(st.y-y0)/ry
   const u=segLen2>1e-8?clamp((px*dx+py*dy)/segLen2):0
   const d=hypot(px-u*dx,py-u*dy)
   if(d<=1)hits.push({u,star:{...st,tint:h.tint}})
  }
 }
 hits.sort((a,b)=>a.u-b.u)
 return hits.map(h=>h.star)
}
function pulseHookStar(uid,armedAt,fireAt,vel=1,tint=null,kind='normal'){
 if(!uid)return
 hookPulses.set(uid,{armedAt,fireAt,vel,tint,kind})
 if(hookPulses.size>64){
  for(const [k,v] of hookPulses)if(max(v.armedAt,v.fireAt)<armedAt-3)hookPulses.delete(k)
 }
}
const traceSig=pts=>(pts??[]).map(p=>p.x.toFixed(3)+','+p.y.toFixed(3)).join('|')
function thinPoints(points,maxCount=7,minDist=.055){
 if(!points?.length)return []
 const picked=[points[0]]
 for(let i=1;i<points.length-1;i++){
  const prev=picked.at(-1),cur=points[i]
  if(hypot(cur.x-prev.x,cur.y-prev.y)>=minDist)picked.push(cur)
 }
 if(points.length>1){
  const tail=points.at(-1)
  if(picked.length>1&&hypot(tail.x-picked.at(-1).x,tail.y-picked.at(-1).y)<minDist*.6)picked[picked.length-1]=tail
  else if(picked.at(-1)!==tail)picked.push(tail)
 }
 if(picked.length<=maxCount)return picked
 return Array.from({length:maxCount},(_,i)=>picked[Math.round(i*(picked.length-1)/(maxCount-1))])
}
function setSoloFeel(i){
 const n=rhythmFeels.length
 soloFeel=((i%n)+n)%n
 announce('Feel: '+rhythmFeels[soloFeel].label,3)
 change()
}
function pinLastTrace(){
 if(lastTrace.length<2){announce('Trace at least 2 stars first to pin a sky hook.',4);return false}
 const chosen=thinPoints(lastTrace,7,.055)
 const stars=chosen.map(p=>[+clamp(p.x,.04,.96).toFixed(4),+clamp(p.y,.08,.82).toFixed(4),+clamp(p.slot??clamp((p.deg??7)/15,0,1),0,1).toFixed(3),'normal'])
 stars[0][3]='anchor'
 if(stars.length>=3){
  let peakIdx=0
  stars.forEach((s,i)=>{if(s[2]>stars[peakIdx][2])peakIdx=i})
  stars[peakIdx][3]='bloom'
  if(stars.length>=4&&peakIdx!==stars.length-1)stars[stars.length-1][3]='comet'
 }
 pinnedHook={stars,sig:traceSig(lastTrace)}
 announce('Pinned your melody as a sky hook!',4)
 change()
 return true
}
function unpinHook(){
 if(!pinnedHook)return
 pinnedHook=null
 if(livePlay.hoverStar?.uid?.startsWith('pin:'))livePlay.hoverStar=null
 announce('Removed pinned sky hook.',3)
 change()
}
function togglePinHook(){
 if(pinnedHook&&(lastTrace.length<2||pinnedHook.sig===traceSig(lastTrace))){unpinHook();return false}
 return pinLastTrace()
}
function launchOrbit(points=lastTrace){
 if(!points||points.length<2){announce('Trace a hook first, then press C to launch an orbiting comet.',4);return false}
 startBeat()
 const chosen=thinPoints(points,8,.045)
 const stars=chosen.map((p,i)=>({
  x:p.x,y:p.y,slot:clamp(p.slot??clamp((p.deg??7)/15,0,1),0,1),kind:p.kind??'normal',
  uid:p.uid??('orb:'+i),tint:p.tint??podVoices[soloVoiceIds[soloVoice]].tint
 }))
 const snapOff=music?.part?.softSnap?.()??max(0,now()-(downbeat??now()))
 orbitComet={
  id:++calfSerial,sig:traceSig(points),voice:soloVoiceIds[soloVoice],tint:podVoices[soloVoiceIds[soloVoice]].tint,
  feel:soloFeel,oct:effectiveOct(),harm:effectiveHarm(),stars,
  startOff:snapOff,endOff:snapOff+bar*4,cursor:snapOff-.001,stepIdx:0,heard:[]
 }
 music?.part?.pump()
 announce('Orbiting comet launched (4 bars) · switch voices to solo over it!',5)
 change()
 return true
}
function stopOrbit(silent=false){
 if(!orbitComet)return
 orbitComet=null
 if(!silent)announce('Comet orbit cleared.',3)
 change()
}
function toggleOrbit(){
 if(orbitComet&&(lastTrace.length<2||orbitComet.sig===traceSig(lastTrace))){stopOrbit();return false}
 return launchOrbit(lastTrace)
}
const looping=()=>loopOn&&!!song
const staying=()=>pod.filter(c=>c.leaving===null)
const signature=s=>s.points.map(p=>p.x.toFixed(3)+','+p.y.toFixed(3)).join(' ')
function announce(text,seconds=6){notice={text,until:now()+seconds}}

// Short tunes come round twice in the cycle. A song someone wrote repeats exactly as written.
const periodOf=c=>c.custom?c.bars:c.bars===1?4:8
// Choose the emptiest stretch of the cycle that keeps step with the bar where the tune first returns.
function findHome(bars,align=null){
 const load=Array(8).fill(0)
 for(const c of staying()){
  const period=periodOf(c),span=c.custom?c.bars:2*c.bars
  for(let k=c.home;k<c.home+8;k+=period)for(let j=0;j<span;j++)load[(k+j)%8]+=j<c.bars?1:.5
 }
 const period=bars===1?4:8
 let best=0,cost=Infinity
 for(let h=0;h<period;h++){
  if(align===null?h%min(2*bars,4)!==0&&bars>1:(h-align+16)%(2*bars)!==0)continue
  let sum=h*.001
  for(let k=h;k<h+8;k+=period)for(let j=0;j<2*bars;j++)sum+=load[(k+j)%8]*(j<bars?1:.5)
  if(sum<cost){cost=sum;best=h}
 }
 return best
}
// Called as each bar of the groove is arranged, live or in the exported song.
function podBar(idx,cycleBar,live,sing,lead){
 const here=looping()&&(!live||idx>=song.from)
 if(here&&(cycleBar-song.home+16)%(2*song.bars)===0&&(live||idx+song.bars<=podSongBars)){
  lead(song)
  if(live)song.notes.forEach((n,i)=>song.heard.push({t:downbeat+idx*bar+stepTime(n.j),p:n.p,i}))
 }
 const dense=pod.filter(c=>c.leaving===null&&!c.hushed).length+(looping()?1:0)>3
 for(const c of pod){
  if(c.leaving!==null||(!live&&c.hushed))continue
  if(c.custom||edit?.calf===c){
   // Live, these are sung a moment at a time, so every edit is heard at once.
   if(!live&&cycleBar%c.bars===0&&c.phrase.length)sing(c,c.phrase,c.bars*16)
   continue
  }
  let part=null
  if(live&&c.debut===idx){part='phrase';c.busy=idx+c.bars}
  else if(!live||idx>=c.busy){
   const q=cycleBar-c.home+8,period=periodOf(c),pos=q%period,turn=floor(q/period)
   // While the whale loops this tune, the calf calls and the whale answers.
   if(here&&song.key===c.key)part=pos===0?'phrase':null
   // Up to three singers trade call and answer. A bigger pod takes turns and leaves more air.
   else if(pos===0)part=dense&&turn%2?'answer':'phrase'
   else if(pos===c.bars&&!dense)part='answer'
  }
  if(!part||(!live&&idx+c.bars>podSongBars))continue
  sing(c,c[part])
  if(live)for(const n of c[part])c.heard.push({t:downbeat+idx*bar+stepTime(n.j),p:n.p})
 }
}
function tally(){return staying().length}
function liveVoiceShift(voiceIdx){
 const V=podVoices[voiceIdx]
 if(!V||V.kit)return 0
 if(V.electric&&V.center<50)return -24
 if(V.amp==='heavy')return -12
 if(!V.sample&&!V.electric)return -12
 return 0
}
function tuneVoice(c,voice){
 const mean=c.phrase.length?c.phrase.reduce((a,n)=>a+tuning.scale[n.p],0)/c.phrase.length:67
 c.voice=voice;c.shift=12*clamp(Math.round((podVoices[voice].center-mean)/12),-4,3)
}
function pickVoice(mean=67){
 const taken=staying().map(c=>c.voice)
 let voice=0,cost=Infinity
 podVoices.forEach((v,i)=>{
  const ok=!v.kit&&(typeof canUseVoice!=='function'||canUseVoice(i))
  const k=abs(v.center-mean)+i*2
  if(ok&&!taken.includes(i)&&k<cost){cost=k;voice=i}
 })
 return voice
}
const nextFreePlace=()=>Array.from({length:podLimit()},(_,k)=>k).find(k=>!staying().some(c=>c.place===k))??-1

function addBlankCalf(){
 const id=++calfSerial,voice=pickVoice(67),pMax=podLimit(),hMax=penLimit()
 const c={
  id,key:'own '+id,phrase:[],answer:[],bars:2,home:0,voice,shift:0,
  octave:0,tone:.5,...plain,custom:true,focus:0,ex:0,ey:0,cursor:music?.part?.time??0,
  place:nextFreePlace(),born:now(),from:[.5,.86],hushed:false,quiet:0,leaving:null,heard:[],debut:-1,busy:0,x:0,y:0,size:.2
 }
 tuneVoice(c,voice)
 if(tally()<pMax){
  pod.push(c)
  openCalf(c)
  change()
 }else if(pen.length<hMax){
  pen.push({id,key:c.key,phrase:[],answer:[],bars:2,home:0,voice,shift:c.shift,octave:0,tone:.5,...plain,custom:true,hushed:false})
  announce(`Active pod is full (${pMax}/${pMax}). New calf placed in your holding pen.`,6)
  change()
 }else{
  announce('Pod and holding pen are full. Remove a calf to make room.',6)
 }
}
function addDrumCalf(){
 const id=++calfSerial,voice=podVoices.findIndex(v=>v.kit),pMax=podLimit(),hMax=penLimit()
 const c={
  id,key:'own '+id,phrase:[],answer:[],bars:1,home:0,voice,shift:0,
  octave:0,tone:.5,...plain,custom:true,focus:0,ex:0,ey:0,cursor:music?.part?.time??0,
  place:nextFreePlace(),born:now(),from:[.5,.86],hushed:false,quiet:0,leaving:null,heard:[],debut:-1,busy:0,x:0,y:0,size:.2
 }
 if(tally()<pMax){
  pod.push(c)
  openCalf(c)
  change()
 }else if(pen.length<hMax){
  pen.push({id,key:c.key,phrase:[],answer:[],bars:1,home:0,voice,shift:0,octave:0,tone:.5,...plain,custom:true,hushed:false})
  announce(`Active pod is full (${pMax}/${pMax}). Drum calf placed in your holding pen.`,6)
  change()
 }else{
  announce('Pod and holding pen are full. Remove a calf to make room.',6)
 }
}
function keepPhraseCalf(){
 const src=lastPhrase??(song?{key:song.key,memory:song.notes,keepsake:song.notes,spots:song.spots,bars:song.bars,cx:.5,cy:.4}:null)
 if(!src||!src.memory?.length)return
 const voice=src.voice!=null&&podVoices[src.voice]&&!podVoices[src.voice].kit&&(typeof canUseVoice!=='function'||canUseVoice(src.voice))?src.voice:(soloVoiceIds[soloVoice]??pickVoice(67))
 const lastJ=src.memory.reduce((m,n)=>max(m,n.j),0)
 const bars=src.bars??(lastJ<16?1:lastJ<32?2:4)
 const phrase=phrased(src.memory,bars*16,hasChords(src.memory),true)
 if(!phrase.length)return
 const answer=phrase.map(n=>({...n}))
 const shift=liveVoiceShift(voice),octave=clamp(src.octave??effectiveOct(),-1,1)
 const id=++calfSerial,pMax=podLimit(),hMax=penLimit()
 if(tally()<pMax){
  if(downbeat===null)startBeat()
  const c={
   id,key:'own '+id,phrase,answer,bars,home:0,voice,shift,
   octave,tone:.5,...plain,custom:true,focus:0,ex:0,ey:0,cursor:music?.part?.time??0,
   place:nextFreePlace(),born:now(),from:[src.cx??.5,src.cy??.4],hushed:false,quiet:0,leaving:null,heard:[],debut:-1,busy:0,x:0,y:0,size:.2
  }
  pod.push(c)
  if(!paused)music?.part?.pump()
  if(loopOn&&song&&lastPhrase&&song.key===lastPhrase.key)setLoop(false)
  announce('Calf added. Hold it or choose Edit in your pod.')
  refresh();change()
 }else if(pen.length<hMax){
  const p={id,key:'own '+id,phrase,answer,bars,home:0,voice,shift,octave,tone:.5,...plain,custom:true,hushed:false}
  pen.push(p)
  if(loopOn&&song&&lastPhrase&&song.key===lastPhrase.key)setLoop(false)
  announce(`Active pod is full (${pMax}/${pMax}). Melody saved to your holding pen.`,6)
  change()
 }else{
  announce('Pod and holding pen are full. Remove a calf to make room.',6)
 }
}
function parkCalf(c){
 if(!c||c.leaving!==null)return
 const hMax=penLimit()
 if(pen.length>=hMax){announce(`Holding pen is full (${hMax}/${hMax}). Remove one to make room.`,5);return}
 if(edit?.calf===c)closeCalf()
 const id=++calfSerial
 pen.push({
  id,key:c.custom?'own '+id:'kept '+id,custom:c.custom,bars:c.bars,voice:c.voice,shift:c.shift,octave:c.octave,tone:c.tone,
  fx:c.fx,amount:c.amount,hushed:false,home:c.home,
  phrase:c.phrase.map(n=>({...n})),answer:(c.answer??c.phrase).map(n=>({...n}))
 })
 c.leaving=now();c.hushed=true
 music?.part?.seatLevel(c)
 if(hovered===c)hovered=null
 if(paused){music?.part?.unseat(c);pod=pod.filter(q=>q!==c);render(now())}
 announce('Moved to your holding pen.',4)
 change()
}
function unparkCalf(id){
 const idx=pen.findIndex(p=>p.id===id)
 if(idx<0)return
 const pMax=podLimit()
 if(tally()>=pMax){announce(`Active pod is full (${pMax}/${pMax}). Move a calf to the pen first.`,5);return}
 const p=pen.splice(idx,1)[0],place=nextFreePlace()
 let next=Math.max(music?.part?.nextBar??0,downbeat===null?0:Math.ceil((now()-downbeat+.2)/bar))
 const home=p.custom?0:findHome(p.bars,barAt(next)[0]%8)
 if(!p.custom)while((barAt(next)[0]%8-home+16)%(2*p.bars))next++
 const c={
  ...p,place,home,born:now(),from:[.5,.86],hushed:false,quiet:0,leaving:null,focus:0,ex:0,ey:0,
  heard:[],debut:p.custom?-1:next,busy:0,cursor:music?.part?.time??0,x:0,y:0,size:.2
 }
 pod.push(c)
 if(downbeat!==null&&!paused&&c.phrase.length){
  music?.part?.chirp(c,c.phrase[0]);c.heard.push({t:now(),p:c.phrase[0].p})
 }
 announce('Brought back into the pod.',4)
 refresh();change()
}
function removePenCalf(id){
 const before=pen.length
 pen=pen.filter(p=>p.id!==id)
 if(pen.length!==before){announce('Removed from holding pen.',3);change()}
}
function setLoop(value){loopOn=!!value;tendLevels(now());change()}
function setSoloVoice(i){
 if(soloVoiceIds[i]==null||i===soloVoice)return
 soloVoice=i;change()
}
function setWhaleHarm(v){whaleHarm=!!v;livePlay.harm=effectiveHarm();change()}
function setHookSet(i){
 const n=hookSets.length
 hookSet=((i%n)+n)%n
 livePlay.hoverStar=null
 announce('Hooks: '+hookSets[hookSet].name,3)
 change()
}
function setSoloSnap(v){soloSnap=!!v;announce(soloSnap?'Soft beat snap on':'Free timing on',3);change()}
function setSoloOct(v){soloOct=clamp(v,-1,1);change()}
function setShift(v){
 const d=!!v;if(d===shiftHeld)return
 shiftHeld=d;livePlay.harm=effectiveHarm()
}
function setOctKey(dir,v){
 const d=!!v
 if(dir>0)octUpKey=d
 else if(dir<0)octDownKey=d
}
function triggerChord(pitchIdx,x,hookIdx=-1){
 startBeat()
 const tNow=now(),snapOff=music?.part?.softSnap?.()??max(0,tNow-(downbeat??tNow))
 const at=downbeat!==null?downbeat+snapOff:tNow,barIdx=currentBarIdx(at)
 const allDegs=activeChordDegrees(barIdx)
 let degs
 if(hookIdx>=0&&hookSets[hookSet].hooks[hookIdx]){
  const hook=getActiveHooks(at,barIdx)[hookIdx],seen=new Set()
  degs=[]
  for(const st of hook.stars){
   if(!seen.has(st.deg)){seen.add(st.deg);degs.push(st.deg)}
   if(degs.length>=4)break
  }
  const tint=hook.tint
  hook.stars.forEach((st,i)=>pulseHookStar(st.uid,tNow,at+i*.024,.88,tint))
 }else{
  let k=0,dist=Infinity
  allDegs.forEach((d,i)=>{const e=abs(d-pitchIdx);if(e<dist){dist=e;k=i}})
  const startIdx=clamp(k>=allDegs.length-2?allDegs.length-4:k-1,0,max(0,allDegs.length-4))
  degs=allDegs.slice(startIdx,startIdx+4)
 }
 music?.part?.soloChord(soloVoiceIds[soloVoice],degs,x,.92,effectiveOct(),music?.part?snapOff:undefined)
 livePlay.energy=min(1,livePlay.energy+.35)
 echoAt=at;echoNote=degs[0]??pitchIdx;songForce=1
 if(trails.length>=8)trails.shift()
 trails.push({id:index++,born:tNow,points:degs.map((p,i)=>({x:clamp(x-.04+i*.026,.04,.96),y:rowY(p),born:tNow,time:at+i*.024,pitch:p,v:.9})),answer:at,stop:at+.75})
}
function hush(c,value=!c.hushed,silently=false){
 if(c.leaving!==null)return
 c.hushed=value
 music?.part?.seatLevel(c)
 if(!value&&!silently&&!paused&&edit?.calf!==c){
  const t=now()
  if(c.phrase.length){music?.part?.chirp(c,c.phrase[0]);c.heard.push({t,p:c.phrase[0].p})}
 }
 if(paused||reduced)render(now())
 change()
}
function sendHome(c){
 if(!c||c.leaving!==null)return
 if(edit?.calf===c)closeCalf()
 c.leaving=now()
 music?.part?.farewell(c)
 if(hovered===c)hovered=null
 if(paused){pod=pod.filter(q=>q!==c);render(now())}
 change()
}
let podDuck=1,songLevel=null,songForce=1
function tendPod(t){
 for(const c of pod){
  while(c.heard.length&&c.heard[0].t<t-5)c.heard.shift()
  if(c.leaving!==null&&t>c.leaving+5)c.gone=true
 }
 if(pod.some(c=>c.gone)){
  for(const c of pod)if(c.gone)music?.part?.unseat(c)
  pod=pod.filter(c=>!c.gone);change()
 }
 tendLevels(t)
 if(notice&&t>=notice.until)notice=null
}

function tendLevels(t){
 // Make room gently while playing the whale live, and leave the stage during the composed duet.
 const show=demoBar!==null&&t>=downbeat+demoBar*bar-.1&&t<downbeat+(demoBar+18)*bar
 const lead=trails.some(s=>s!==draft&&(s.preview??s.born)<=t&&s.stop>t)
 const level=show?0:draft?.92:lead?.90:edit?.55:1
 if(level!==podDuck){podDuck=level;music?.part?.duck(level)}
 // The loop rests while the whale plays a preview.
 const own=!looping()||show||lead?0:draft?.82:edit?.45:1
 if(song&&own!==songLevel){songLevel=own;music?.part?.songLevel(song,own)}
 if(song){
  while(song.heard.length&&song.heard[0].t<t-4)song.heard.shift()
  if(own>0)for(const n of song.heard)if(!n.sung&&t>=n.t){n.sung=true;echoAt=n.t;echoNote=n.p;songForce=.5*own}
 }
}

// PICTURE
// The looping song stays faintly in the sky, and lights up as the whale sings it.
let songGlow=0
function drawSong(c,t){
 const free=looping()&&!edit&&songLevel>0&&t>song.since+2.6
 songGlow+=((free?draft?.2:1:0)-songGlow)*(reduced||paused?1:.06)
 if(!song||songGlow<.01)return
 const lit=song.spots.map((_,i)=>{const n=song.heard.findLast(n=>n.i===i&&n.t<=t);return n?exp(-(t-n.t)*2.6):0})
 c.save();c.globalCompositeOperation='lighter'
 let before=null
 song.spots.forEach(([fx,fy],i)=>{
  const p=screen(fx,fy),k=lit[i]
  c.globalAlpha=songGlow
  if(before)line(c,...before,...p,rgb(ice,.17+.55*k),1.4)
  c.globalAlpha=songGlow*(.34+.66*k)
  sparkle(c,...p,7+13*k,1)
  if(k>.05)ring(c,...p,14+46*(1-k),rgb(ice,.6*k),1.3)
  before=p
 })
 c.restore()
}
const calfLooks=[],calfLookOrder=[]
function calfLook(voice){
 const hit=calfLooks[voice]
 if(hit){
  const idx=calfLookOrder.indexOf(voice)
  if(idx>=0){calfLookOrder.splice(idx,1);calfLookOrder.push(voice)}
  return hit
 }
 const tint=podVoices[voice].tint,scale=isMobile?.44:.62
 const small=(part,s)=>{
  const k=s/part.s,c=paper(part.c.width*k,part.c.height*k)
  c.imageSmoothingQuality='high';c.drawImage(part.c,0,0,c.canvas.width,c.canvas.height)
  if(voice){
   c.globalCompositeOperation='color';c.fillStyle=rgb(tint,podVoices[voice].wash??.56);c.fillRect(0,0,c.canvas.width,c.canvas.height)
   c.globalCompositeOperation='destination-in';c.drawImage(part.c,0,0,c.canvas.width,c.canvas.height)
   const own=paper(c.canvas.width,c.canvas.height);own.drawImage(c.canvas,0,0)
   c.globalCompositeOperation='lighter';c.globalAlpha=.42;c.drawImage(own.canvas,0,0)
   dropCanvas(own.canvas)
  }
  return {...part,c:c.canvas,s}
 }
 calfLooks[voice]={body:small(body,scale),flipper:small(flipper,scale),spark:luminousDisc(tint)}
 calfLookOrder.push(voice)
 if(isMobile&&calfLookOrder.length>12){
  const busy=new Set([edit?.calf?.voice,...pod.map(q=>q.voice),...tracks.map(q=>q.voice)])
  const evictIdx=calfLookOrder.findIndex(v=>!busy.has(v))
  if(evictIdx>=0){
   const oldVoice=calfLookOrder.splice(evictIdx,1)[0],old=calfLooks[oldVoice]
   if(old){dropCanvas(old.body?.c);dropCanvas(old.flipper?.c);dropCanvas(old.spark)}
   calfLooks[oldVoice]=null
  }
 }
 return calfLooks[voice]
}
function swimCalf(c,look,size,phase){
 c.save();c.scale(size,size)
 const roll=sin(phase*.88+.4),lunge=cos(phase),{c:tex,s,ox,oy}=look.body,f=look.flipper
 const bend=x=>{
  const a=clamp((x-340)/635)
  return a*a*sin(phase-a*1.84)*56+a*12*lunge+max(x-975,0)*(.094*sin(phase-a*1.84)-.107*cos(phase-1.84))
 }
 const limb=(x,y,angle,sx,sy)=>{
  c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)
  c.drawImage(f.c,f.x0,f.y0,f.c.width/f.s,f.c.height/f.s);c.restore()
 }
 c.scale(1-.035*(1+sin(phase-.76)),1)
 limb(288,153,1.07+.16*roll,.473,.54+.082*lunge)
 for(let k=-ox;k<1228;){
  const edge=k<313?313:k>=975?1228:min(975,k+62),delta=edge-k,height=bend(k)
  c.save();c.transform(1,(bend(edge)-height)/delta,0,1,k,height)
  c.drawImage(tex,(k+ox)*s,0,min((delta+1)*s,tex.width-(k+ox)*s),tex.height,0,-oy,delta+1,tex.height/s);c.restore()
  k=edge
 }
 limb(371,124,-.005+.163*sin(phase-.88),.916+.056*roll,.846+.092*lunge)
 c.restore()
}
function podPlace(k){
 const u=smooth(1,1.35,W/H),[ax,av,zone]=podPlaces.tall[k],[bx,by]=podPlaces.wide[k]
 const z=clamp(min(W/1470,H/1040),.46,1.06),base=Y+H*.289+max(0,H-W)*.054
 const ay=zone==='a'?mix(Y+H*.115,base-110*z,av):mix(base+265*z,sea-62,av)
 return [X+W*mix(ax,bx,u),mix(ay,min(base+by*z,sea-62),u)]
}
function podCalf(c,q,t,time){
 const age=t-q.born
 if(age<-.14)return
 const look=calfLook(q.voice),tint=podVoices[q.voice].tint,spark=look.spark
 const glow=(x,y,r)=>{if(r>.1)c.drawImage(spark,x-r*2.6,y-r*2.6,r*5.2,r*5.2)}
 q.quiet+=((q.hushed?1:0)-q.quiet)*(reduced?1:.07)
 const awake=1-q.quiet,ph=time*(1.34-.5*q.quiet)+q.id*1.7
 const f=reduced?1:smooth(-.14,3.1,age),away=q.leaving===null?0:clamp((t-q.leaving)/4.6)
 const [x0,y0]=screen(...q.from),[x1,y1]=podPlace(q.place)
 const last=q.heard.findLast(n=>n.t<=t),pulse=last?exp(-(t-last.t)*4.2)*awake:0
 let x=mix(x0,x1+sin(time*.23+q.id*2)*W*.012,f)
 let y=mix(y0,y1+sin(time*.52+q.id)*13+q.quiet*15,f)-58*sin(PI*f)-pulse*7
 // Heading home, a calf gathers speed and climbs out of sight.
 x-=W*.42*away**2.2;y-=H*.34*away**1.8
 const size=clamp(W/1540,.5,1.15)*(.2+.011*(q.id%3))*(.21+f*.79)*(1-.42*away)*(1+pulse*.035)*(1+.22*q.focus)
 // While its song is being written, the calf swims through the stars as it sings them.
 q.focus+=((edit?.calf===q?1:0)-q.focus)*(reduced||paused?1:.09)
 let seen=1
 if(q.focus>.004){
  seen=studioSeat(q,t,size)
  x=mix(x,q.ex,q.focus);y=mix(y,q.ey,q.focus);seen=mix(1,seen,q.focus)
 }
 q.x=x;q.y=y;q.size=size
 // New calves may set out to the right, then turn to swim alongside their mother.
 const facing=mix(x1>x0?mix(-1,1,smooth(.62,1,f)):1,-1,smooth(.2,.8,q.focus))
 const alpha=smooth(-.14,.74,age)*(1-smooth(.55,1,away))*(1-.5*q.quiet)*seen
 c.save();c.globalAlpha=alpha
 halo(c,x,y,1080*size,tint,(.2+.34*pulse)*awake+.03,500*size)
 if(hovered===q||touch?.calf===q){
  c.globalCompositeOperation='lighter'
  c.beginPath();c.ellipse(x,y,690*size,330*size,0,0,TAU);c.strokeStyle=rgb(tint,.5);c.lineWidth=1.3;c.stroke()
  c.globalCompositeOperation='source-over'
 }
 // The tune streams out behind the singer, so every contour can be read as it passes.
 c.globalCompositeOperation='lighter'
 const mean=q.phrase.reduce((a,n)=>a+n.p,0)/(q.phrase.length||1)
 let prior=null
 for(const n of q.heard){
  const u=(t-n.t)/4.2
  if(u<0||u>1){prior=null;continue}
  const drift=reduced?0:u,nx=x+size*(120+1500*drift),ny=y-size*(190+(n.p-mean)*46)-drift*20*size
  const a=(1-u)**1.3*awake*(1-q.focus)
  if(prior){line(c,...prior,nx,ny,rgb(tint,.2*a),5);line(c,...prior,nx,ny,rgb(tint,.9*a),1.6)}
  c.globalAlpha=alpha*a;glow(nx,ny,4.4+9*exp(-(t-n.t)*4));c.globalAlpha=alpha
  prior=[nx,ny]
 }
 for(let i=0;i<46*awake;i++){
  const v=(i*.13879+time*.21)%1,px=x+size*(430+v*1150)*facing,py=y+sin(v*7.5-time*1.72+q.id)*9+sin(i*4.3)*(9+20*v)
  c.fillStyle=rgb(i%3?lemon:tint,(1-v)*.8);c.fillRect(px,py,1.8,1.8)
 }
 c.globalCompositeOperation='source-over'
 c.translate(x,y);c.scale(abs(facing)<.06?.06:facing,1);c.rotate(.05*cos(time*.6+q.id)+.06+.22*away*(facing>0?1:-1))
 c.save();c.translate(-size*535,-size*80);swimCalf(c,look,size,ph);c.restore()
 c.globalCompositeOperation='lighter'
 // Its melody is also written along its side.
 const N=q.phrase.length,points=q.phrase.map((n,i)=>[((i+1)/(N+1)*700-430)*size,((mean-n.p)*9-20)*size])
 points.forEach((p,i)=>{
  if(i)line(c,...points[i-1],...p,rgb(tint,.5*(.3+awake*.7)),.9)
  glow(...p,(2.1+(N<14?.9:0)+.8*sin(time*2.7+i)+pulse*2)*(.45+.55*awake))
 })
 c.restore()
}
function drawPod(c,t,time){for(const q of pod)if(q.focus<=.004&&edit?.calf!==q)podCalf(c,q,t,time)}
function drawHold(c){
 if(!touch||touch.began===null)return
 const u=clamp((performance.now()-touch.began-110)/(holdTime-110)),q=touch.calf
 if(u<=0)return
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 c.beginPath();c.ellipse(q.x,q.y,690*q.size,330*q.size,0,-PI/2,-PI/2+TAU*u)
 c.strokeStyle=rgb(lemon,.95);c.lineWidth=3;c.stroke();c.restore()
}
const toPage=q=>{
 const r=typeof getSurfRect==='function'?getSurfRect():surface.getBoundingClientRect()
 return [r.left+(q.x-X)/W*r.width,r.top+(q.y-Y)/H*r.height,q.size/W*r.width]
}
function calfAt(cx,cy){
 let best=null,near=1
 for(const q of staying()){
  if(current<q.born+.6)continue
  const [x,y,k]=toPage(q),d=hypot((cx-x)/max(30,620*k),(cy-y)/max(24,270*k))
  if(d<near){near=d;best=q}
 }
 return best
}
