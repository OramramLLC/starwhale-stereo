// Variation scores. Percussion and chord attacks are counted in sixteenths.
// Bass notes are [onset, semitones, duration]. The top line follows the
// current chord by degree so a change of key never leaves the band behind.
// Variants 0 & 1 map to grooveChoice 1 & 2 (core). Variants 2 & 3 map to grooveChoice 4 & 5 (Pro).
const variants={
 lake:[
  {name:'Skipping stones',kick:[0,3,7,10],back:[4,12],drum:'rim',high:'shaker',ticks:[0,2,5,6,8,10,13,14],
   bass:[[0,0,3],[5,7,2],[7,12,1],[10,0,4]],keys:'piano',chords:[0,6,11],lead:'marimba',line:[[2,2],[5,4],[9,1],[12,3],[14,2]]},
  {name:'Still water',kick:[0,10],back:[8],drum:'loose',high:'sand',ticks:[2,6,10,14],
   bass:[[0,0,8],[10,7,4]],keys:'silk',chords:[0],lead:'harp',line:[[0,1],[3,3],[6,4],[9,5],[13,2]]},
  {name:'Canoe drift',kick:[0,6,12],back:[8],drum:'rim',high:'shaker',ticks:[0,3,6,9,12,15],
   bass:[[0,0,5],[6,7,3],[12,12,3]],keys:'rhodes',chords:[0,6,12],lead:'cello',line:[[2,2],[6,4],[10,3],[14,1]]},
  {name:'Moonlit ripples',kick:[0,4,10],back:[4,12],drum:'snare',high:'tip',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,3],[4,7,3],[10,12,2],[13,7,2]],keys:'dreampad',chords:[0,8],lead:'celesta',line:[[1,3],[4,5],[7,4],[11,2],[14,3]]}
 ],
 polar:[
  {name:'Snowfall',kick:[0,6,12],back:[8],drum:'rim',high:'tip',ticks:[0,4,6,10,12,14],
   bass:[[0,0,5],[6,12,3],[12,0,3]],keys:'key',chords:[0,7,12],lead:'vibes',line:[[2,3],[6,5],[11,4],[14,2]]},
  {name:'Ice bloom',kick:[0],back:[4,12],drum:'sand',high:'shaker',ticks:[3,7,11,15],
   bass:[[0,0,12]],keys:'silk',chords:[0],lead:'piano',line:[[0,1],[4,2],[7,3],[8,4],[11,5],[14,4]]},
  {name:'Glacier glass',kick:[0,8],back:[8],drum:'rin',high:'chappa',ticks:[2,6,10,14],
   bass:[[0,0,8],[8,7,6]],keys:'celesta',chords:[0,8],lead:'glassbell',line:[[0,2],[4,4],[8,5],[12,3]]},
  {name:'Northern pulse',kick:[0,4,8,12],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,3],[4,7,2],[8,0,3],[12,12,2]],keys:'dreampad',chords:[0,6,12],lead:'panflute',line:[[2,3],[6,5],[10,4],[14,2]]}
 ],
 lagoon:[
  {name:'Reef dance',kick:[0,3,6,10,14],back:[4,12],drum:'cajon',high:'tamb',ticks:[2,6,9,10,14],
   bass:[[0,0,2],[3,7,2],[6,0,3],[10,12,1],[12,7,2],[14,0,1]],keys:'key',chords:[2,6,10,14],lead:'marimba',line:[[0,2],[3,3],[7,4],[9,1],[11,3],[14,2]],hand:true},
  {name:'Hammock',kick:[0,7,10],back:[3,8,13],drum:'clave',high:'shaker',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,5],[7,7,3],[10,0,5]],keys:'piano',chords:[0,3,6,10,13],lead:'harp',line:[[2,3],[8,2],[12,4]]},
  {name:'Calypso tide',kick:[0,6,10,14],back:[4,12],drum:'bongoHi',high:'maraca808',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,3],[4,7,2],[6,12,2],[10,0,3],[14,7,2]],keys:'clav',chords:[2,6,10,14],lead:'steelpan',line:[[0,2],[3,4],[6,3],[10,5],[13,2]],hand:true},
  {name:'Sunlit bay',kick:[0,3,10],back:[4,12],drum:'cajon',high:'jingles',ticks:[2,4,6,10,12,14],
   bass:[[0,0,4],[6,7,3],[10,12,4]],keys:'rhodes',chords:[0,6,10],lead:'guitar',line:[[1,1],[5,3],[9,4],[13,2]]}
 ],
 harbor:[
  {name:'Night train',kick:[0,3,9,11],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,3,4,6,8,10,11,12,14,15],
   bass:[[0,0,2],[3,12,2],[6,7,2],[9,0,2],[11,7,1],[14,12,1]],keys:'piano',chords:[0,5,7,11,14],lead:'vibes',line:[[3,3],[6,4],[10,1],[15,3]]},
  {name:'After hours',kick:[0,5,10],back:[8],drum:'clap',high:'loose',ticks:[2,6,10,14],
   bass:[[0,0,4],[5,7,2],[10,0,5]],keys:'key',chords:[0,6,9],lead:'piano',line:[[2,4],[7,2],[11,3],[14,1]]},
  {name:'Velvet brass',kick:[0,6,10],back:[4,12],drum:'rim',high:'hatLofi',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,3],[4,7,2],[6,12,3],[10,0,3],[13,7,2]],keys:'rhodes',chords:[0,5,10,14],lead:'trumpet',line:[[2,3],[7,5],[11,4],[14,2]]},
  {name:'Blue saxophone',kick:[0,7,10],back:[4,12],drum:'snareLofi',high:'loose',ticks:[0,3,6,8,11,14],
   bass:[[0,0,4],[6,7,2],[10,0,4]],keys:'rhodes',chords:[0,6,11],lead:'sax',line:[[1,2],[5,4],[9,3],[13,5]]}
 ],
 deep:[
  {name:'Trench',kick:[0,7,11],back:[8,14],drum:'floor',high:'sand',ticks:[3,6,10,15],
   bass:[[0,0,6],[7,0,2],[11,7,4]],keys:'silk',chords:[0],lead:'marimba',line:[[2,0],[5,2],[9,3],[13,1]]},
  {name:'Weightless',kick:[],back:[],drum:'rim',high:'loose',ticks:[],
   bass:[[0,0,13]],keys:'silk',chords:[0],lead:'vibes',line:[[0,1],[5,4],[9,2],[14,5]]},
  {name:'Sunken cello',kick:[0,10],back:[8],drum:'odaiko',high:'windPerc',ticks:[4,12],kickDrum:'odaiko',
   bass:[[0,0,8],[10,7,5]],keys:'dreampad',chords:[0,8],lead:'cello',line:[[0,1],[4,2],[9,4],[13,2]]},
  {name:'Sonar bloom',kick:[0,6,12],back:[8],drum:'rin',high:'sand',ticks:[2,6,10,14],
   bass:[[0,0,6],[8,12,4],[12,7,3]],keys:'silk',chords:[0],lead:'glassbell',line:[[2,3],[6,5],[11,2],[14,4]]}
 ],
 ringed:[
  {name:'Meteor run',kick:[0,3,6,10,13],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,8,10,12,14,15],
   bass:[[0,0,2],[3,0,1],[6,12,2],[9,7,2],[13,0,2]],keys:'surge',chords:[2,6,10,14],lead:'laser',line:[[1,1],[3,3],[5,4],[7,2],[9,3],[11,5],[13,4],[15,2]]},
  {name:'Solar sail',kick:[0,4,8,12],back:[4,12],drum:'clap',high:'open',ticks:[2,6,10,14],
   bass:[[2,0,2],[6,0,2],[10,7,2],[14,12,2]],keys:'silk',chords:[0],lead:'vibes',line:[[0,2],[3,3],[6,4],[9,5],[12,4],[15,3]]},
  {name:'Ringrunner',kick:[0,4,8,12],back:[4,12],drum:'clap808',high:'hat808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,2],[2,12,1],[4,0,2],[6,7,2],[8,0,2],[10,12,1],[12,7,2],[14,0,1]],keys:'pluck',chords:[2,6,10,14],lead:'chip',line:[[0,2],[2,4],[4,3],[6,5],[8,4],[10,2],[12,3],[14,5]]},
  {name:'Acid orbit',kick:[0,4,8,12],back:[4,12],drum:'snare808',high:'open808',ticks:[2,6,10,14],kickDrum:'kick808',
   bass:[[0,0,2],[3,12,1],[6,7,2],[8,0,2],[11,7,1],[14,12,2]],keys:'dreampad',chords:[0,8],lead:'pluck',line:[[1,3],[5,4],[9,5],[13,2]],sub:'acid'}
 ],
 fault:[
  {name:'Voltage',kick:[0,3,6,10,14],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,7,8,10,12,14,15],
   bass:[[0,0,3],[3,12,1],[6,0,2],[9,7,1],[10,0,2],[14,12,2]],keys:'surge',chords:[2,7,11,15],lead:'laser',line:[[5,4],[9,3],[13,5]],sub:'growl'},
  {name:'Undertow',kick:[0,7,11],back:[8],drum:'shot',high:'shaker',ticks:[0,3,6,8,11,14],
   bass:[[0,0,6],[7,7,1],[10,0,5]],keys:'key',chords:[0,6,10],lead:'vibes',line:[[2,3],[6,4],[11,2],[14,1]],sub:'wobble'},
  {name:'808 Subzero',kick:[0,3,10],back:[8],drum:'clap808',high:'hat808',ticks:[0,2,4,6,8,9.5,11,12,14,15],kickDrum:'kick808',
   bass:[[0,0,6],[6,12,2],[10,7,4],[14,0,2]],keys:'pluck',chords:[0,8],lead:'glassbell',line:[[2,4],[6,5],[12,3]],sub:'sub808'},
  {name:'Reese surge',kick:[0,6,10],back:[4,12],drum:'snare808',high:'open808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,5],[6,7,3],[10,0,5]],keys:'surge',chords:[0,8],lead:'laser',line:[[3,3],[7,5],[13,4]],sub:'reese'}
 ],
 kyoto:[
  {name:'Teahouse vinyl',kick:[0,7,10],back:[4,12],drum:'snareLofi',high:'hatLofi',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kickLofi',
   bass:[[0,0,5],[7,7,3],[10,0,4]],keys:'rhodes',chords:[0,6,11],lead:'koto',line:[[2,3],[6,4],[10,2],[14,5]]},
  {name:'Paper parasol',kick:[0,6,10],back:[8],drum:'rimLofi',high:'crackleLofi',ticks:[2,6,10,14],kickDrum:'kickLofi',
   bass:[[0,0,6],[6,12,3],[10,7,4]],keys:'piano',chords:[0,8],lead:'panflute',line:[[0,2],[4,3],[8,5],[12,4]]},
  {name:'Bamboo mist',kick:[0,10],back:[8],drum:'tsuzumi',high:'rin',ticks:[0,8],kickDrum:'odaiko',
   bass:[[0,0,9],[10,7,4]],keys:'dreampad',chords:[0],lead:'koto',line:[[1,1],[5,3],[9,4],[13,2]]},
  {name:'Temple steps',kick:[0,4,10],back:[4,12],drum:'shime',high:'hyoshigi',ticks:[0,3,6,8,11,14],kickDrum:'odaiko',
   bass:[[0,0,4],[4,7,3],[10,0,4]],keys:'rhodes',chords:[0,6,12],lead:'sax',line:[[2,4],[7,2],[11,3],[14,5]]}
 ],
 coast:[
  {name:'Arcade palms',kick:[0,4,8,12],back:[4,12],drum:'snare808',high:'hat808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,2],[2,0,2],[4,7,2],[6,0,2],[8,12,2],[10,0,2],[12,7,2],[14,12,2]],keys:'surge',chords:[0,6,12],lead:'pluck',line:[[0,2],[3,4],[6,3],[10,5],[13,4]]},
  {name:'Starlight 808',kick:[0,3,8,11],back:[4,12],drum:'clap808',high:'open808',ticks:[2,6,10,14],kickDrum:'kick808',
   bass:[[0,0,3],[3,12,2],[8,7,3],[11,0,4]],keys:'dreampad',chords:[0,8],lead:'chip',line:[[2,3],[5,5],[9,4],[13,2]]},
  {name:'Coastal funk',kick:[0,4,8,12],back:[4,12],drum:'clave',high:'maraca808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,2],[3,7,2],[6,12,2],[8,0,2],[11,7,2],[14,0,2]],keys:'clav',chords:[2,6,10,14],lead:'trumpet',line:[[1,2],[5,4],[9,3],[13,5]]},
  {name:'Midnight acid',kick:[0,4,8,12],back:[4,12],drum:'rim808',high:'hat808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,2],[2,12,2],[4,0,2],[6,7,2],[8,0,2],[10,12,2],[12,7,2],[14,0,2]],keys:'synth',chords:[0,8],lead:'laser',line:[[0,3],[4,5],[8,4],[12,2]],sub:'acid'}
 ],
 oasis:[
  {name:'Mirage pluck',kick:[0,6,10,14],back:[4,12],drum:'cajon',high:'tamb',ticks:[0,2,4,6,8,10,12,14],kickDrum:'frame',
   bass:[[0,0,4],[6,7,3],[10,0,4]],keys:'harp',chords:[0,6,10],lead:'sitar',line:[[0,2],[3,4],[7,3],[11,5],[14,2]],hand:true},
  {name:'Dune wind',kick:[0,7,11],back:[8],drum:'log',high:'sand',ticks:[2,6,10,14],kickDrum:'frame',
   bass:[[0,0,6],[7,7,3],[11,0,4]],keys:'dreampad',chords:[0,8],lead:'panflute',line:[[2,3],[6,5],[10,4],[14,1]]},
  {name:'Saffron embers',kick:[0,3,6,10,13],back:[4,12],drum:'bongoHi',high:'shaker',ticks:[0,2,4,6,8,10,12,14],kickDrum:'cajon',
   bass:[[0,0,3],[3,7,2],[6,0,3],[10,12,2],[13,7,2]],keys:'guitar',chords:[0,6,11],lead:'kalimba',line:[[1,2],[5,4],[9,3],[13,5]]},
  {name:'Star nomad',kick:[0,4,8,12],back:[4,12],drum:'clap',high:'jingles',ticks:[2,6,10,14],kickDrum:'frame',
   bass:[[0,0,4],[4,12,2],[8,7,3],[12,0,3]],keys:'rhodes',chords:[0,8],lead:'sitar',line:[[0,1],[4,3],[8,5],[12,4]]}
 ],
 nebula:[
  {name:'Starlight amen',kick:[0,2,10],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,8,10,12,14,15],
   bass:[[0,0,5],[6,7,3],[10,0,5]],keys:'dreampad',chords:[0,8],lead:'glassbell',line:[[0,2],[4,4],[8,5],[12,3]],sub:'reese'},
  {name:'Gravity well',kick:[0,10],back:[4,12],drum:'clap',high:'open808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
   bass:[[0,0,6],[6,12,3],[10,7,5]],keys:'celesta',chords:[0,6,12],lead:'pluck',line:[[2,3],[6,5],[10,4],[14,2]],sub:'sub808'},
  {name:'Ion sprint',kick:[0,2,10,11],back:[4,12],drum:'snare808',high:'hat808',ticks:[0,1,2,4,6,8,9,10,12,14],kickDrum:'kick808',
   bass:[[0,0,4],[4,7,3],[10,12,4]],keys:'surge',chords:[0,8],lead:'chip',line:[[0,3],[3,5],[7,4],[11,2],[14,5]],sub:'reese'},
  {name:'Void crystal',kick:[0,8],back:[4,12],drum:'rim808',high:'hat',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,7],[8,7,6]],keys:'dreampad',chords:[0],lead:'cello',line:[[0,1],[4,3],[8,4],[12,5]]}
 ],
 firefly:[
  {name:'Cattail breeze',kick:[0,6,10],back:[8],drum:'rimLofi',high:'hatLofi',ticks:[0,3,6,9,12,15],kickDrum:'kickLofi',
   bass:[[0,0,6],[6,7,3],[10,0,5]],keys:'harp',chords:[0,6,11],lead:'cello',line:[[1,2],[5,4],[9,3],[13,5]]},
  {name:'Lantern moth',kick:[0,8],back:[8],drum:'snapLofi',high:'sand',ticks:[2,6,10,14],
   bass:[[0,0,8],[8,7,6]],keys:'rhodes',chords:[0,8],lead:'pizz',line:[[0,1],[3,3],[6,4],[9,2],[12,5]]},
  {name:'Summer twilight',kick:[0,4,10],back:[4,12],drum:'clapLofi',high:'shaker',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kickLofi',
   bass:[[0,0,4],[4,7,3],[10,12,4]],keys:'piano',chords:[0,6,10],lead:'celesta',line:[[2,3],[6,5],[10,4],[14,2]]},
  {name:'Pond shimmer',kick:[0,6,12],back:[8],drum:'foleyLofi',high:'loose',ticks:[2,6,10,14],
   bass:[[0,0,6],[6,12,4],[12,7,3]],keys:'dreampad',chords:[0,8],lead:'panflute',line:[[0,2],[4,4],[8,3],[12,5]]}
 ]
}
// Leave space on the backbeat. Change the length and subdivision of each
// response across four bars, then leave the last half beat to the drums.
const dropPhrases=[
 [[0,0,5.4,'wobble',2],[6,12,1.3,'growl',4],[9,0,1.5,'growl',2],[11,0,4.3,'growl',3]],
 [[0,0,3.2,'growl',1],[4,0,1.2,'wobble',4],[6,7,1.3,'wobble',4],[10,0,5.3,'wobble',1]],
 [[0,0,5.4,'wobble',3],[6,12,1.4,'laser',2],[8.5,0,1.4,'growl',3],[11,0,4.3,'growl',2]],
 [[0,0,3.5,'growl',2],[5,0,2.2,'growl',4],[9,7,1.2,'wobble',2],[11,0,2,'wobble',2]]
]
const faultDrop={kick:[0,6,11],back:[8],drum:'snare',high:'hat',ticks:[0,2,4,6,8,10,12,14,15],
 keys:'surge',chords:[0,8],lead:'laser',line:[[5,3],[7,4],[14,5]],sub:'wobble'}
const coreGrooves={
 fault:faultDrop,
 kyoto:{kick:[0,7,10],back:[4,12],drum:'snareLofi',high:'hatLofi',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kickLofi',
  bass:[[0,0,5],[7,7,3],[10,0,4]],keys:'rhodes',chords:[0,6,10],lead:'koto',line:[[1,2],[4,4],[8,3],[12,5]],
  perc:[['crackleLofi',[0,4,8,12],.055,.3]]},
 coast:{kick:[0,4,8,12],back:[4,12],drum:'snare808',high:'hat808',ticks:[0,2,4,6,8,10,12,14],kickDrum:'kick808',
  bass:[[0,0,2],[2,0,2],[4,7,2],[6,0,2],[8,12,2],[10,0,2],[12,7,2],[14,12,2]],keys:'surge',chords:[2,6,10,14],lead:'pluck',line:[[0,2],[3,3],[6,5],[10,4],[13,2]]},
 oasis:{kick:[0,6,10,14],back:[4,12],drum:'cajon',high:'shaker',ticks:[0,2,4,6,8,10,12,14],kickDrum:'frame',
  bass:[[0,0,4],[6,7,3],[10,0,4]],keys:'guitar',chords:[0,6,10],lead:'sitar',line:[[2,3],[6,4],[10,2],[14,5]],hand:true},
 nebula:{kick:[0,2,10],back:[4,12],drum:'snare808',high:'hat808',ticks:[0,2,4,6,8,10,12,14,15],kickDrum:'kick808',
  bass:[[0,0,5],[6,7,3],[10,0,5]],keys:'dreampad',chords:[0,8],lead:'glassbell',line:[[1,2],[5,4],[9,5],[13,3]],sub:'reese'},
 firefly:{kick:[0,6,10],back:[8],drum:'rimLofi',high:'sand',ticks:[2,6,10,14],kickDrum:'kickLofi',
  bass:[[0,0,6],[6,7,3],[10,0,5]],keys:'harp',chords:[0,6,11],lead:'cello',line:[[0,1],[4,3],[8,4],[12,2]]}
}
const variantSlot={1:0,2:1,4:2,5:3}
function variation(style){
 if(grooveChoice===ownMix)return null
 const idx=variantSlot[grooveChoice]
 if(idx!=null)return variants[style]?.[idx]??null
 return coreGrooves[style]??null
}
const voiceRef={
 bass:35,key:64,silk:59,harp:69,marimba:62,glass:76,guitar:57,kalimba:69,synth:69,
 horn:57,organ:60,flute:76,choir:64,piano:60,vibes:60,
 rhodes:60,celesta:76,steelpan:69,clav:60,cello:48,pizz:60,koto:64,sitar:62,
 trumpet:65,sax:58,panflute:72,dreampad:60,glassbell:76
}
function scoreVariation(g,n,sw,key,sound,force){
 const [root,...notes]=key,odd=n%2,turn=n%4===3
 const play=(name,j,m,vol,length,pan,space=.19,echo=0,speed)=>{
  const ref=voiceRef[name]??60
  const sub=electricBassKinds.has(name),punch=sub&&g.kick.includes(j)
  sound(name,sw(j)+.007,vol*force,2**((m-ref)/12),pan,space,step*length,sub?.07:.14,echo,name==='silk'||name==='dreampad'?.19:punch?.057:.004,speed)
 }
 for(const j of g.back){
  sound(g.drum,sw(j)+.006,(g.sub?.44:g.drum==='sand'||g.drum==='loose'?.084:.2)*force,odd?.97:1,-.05,.24)
  if(g.sub)sound('clap',sw(j)+.015,.19,.93,.2,.34)
 }
 for(const j of g.ticks)sound(g.high,sw(j),(j%4===2?.066:.042)*force,1+.035*sin(j+n),j%4===2?.31:-.27,.13)
 if(g.hand)for(const j of [1,5,7,11,14])sound(j%3?'bongo':'bongoHi',sw(j),.14,.98,.28,.23)
 if(g.perc)for(const [d,steps,vol=.1,pan=0,rate=1] of g.perc)for(const j of steps)sound(d,sw(j),vol*force,rate,pan,.2)
 if(turn&&g.back.length)for(const j of [13.5,14.5,15,15.5])sound(g.sub?'ghost':'tip',sw(j),g.sub?.112:.05,1+(j-14)*.046,.14,.19)
 const phrase=g===faultDrop?dropPhrases[n%4]:g.bass
 for(const [j,p,d,voice,speed] of phrase){
  play(voice??g.sub??'bass',j,root+p,g.sub?.29:.24,d,0,.04,0,speed)
 }
 for(const j of g.chords)for(const k of [1,2,4]){
  const pad=g.keys==='silk'||g.keys==='dreampad'
  play(g.keys,j,notes[k],pad?.05:.078,pad?14:g.sub?1.2:2.5,(k-2.6)*.21,pad?.52:.26)
 }
 for(const [j,k] of g.line){
  if(g.sub&&!odd&&j>8)continue
  play(g.lead,j,notes[turn?(k+1)%6:k]+(odd?12:0),g.sub?.069:.095,g.ticks.length?1.6:5,.48*sin(j+1),.43,.15)
 }
}
