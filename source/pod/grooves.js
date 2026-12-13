// Variation scores. Percussion and chord attacks are counted in sixteenths.
// Bass notes are [onset, semitones, duration]. The top line follows the
// current chord by degree so a change of key never leaves the band behind.
const variants={
 lake:[
  {name:'Skipping stones',kick:[0,3,7,10],back:[4,12],drum:'rim',high:'shaker',ticks:[0,2,5,6,8,10,13,14],
   bass:[[0,0,3],[5,7,2],[7,12,1],[10,0,4]],keys:'piano',chords:[0,6,11],lead:'marimba',line:[[2,2],[5,4],[9,1],[12,3],[14,2]]},
  {name:'Still water',kick:[0,10],back:[8],drum:'loose',high:'sand',ticks:[2,6,10,14],
   bass:[[0,0,8],[10,7,4]],keys:'silk',chords:[0],lead:'harp',line:[[0,1],[3,3],[6,4],[9,5],[13,2]]}],
 polar:[
  {name:'Snowfall',kick:[0,6,12],back:[8],drum:'rim',high:'tip',ticks:[0,4,6,10,12,14],
   bass:[[0,0,5],[6,12,3],[12,0,3]],keys:'key',chords:[0,7,12],lead:'vibes',line:[[2,3],[6,5],[11,4],[14,2]]},
  {name:'Ice bloom',kick:[0],back:[4,12],drum:'sand',high:'shaker',ticks:[3,7,11,15],
   bass:[[0,0,12]],keys:'silk',chords:[0],lead:'piano',line:[[0,1],[4,2],[7,3],[8,4],[11,5],[14,4]]}],
 lagoon:[
  {name:'Reef dance',kick:[0,3,6,10,14],back:[4,12],drum:'cajon',high:'tamb',ticks:[2,6,9,10,14],
   bass:[[0,0,2],[3,7,2],[6,0,3],[10,12,1],[12,7,2],[14,0,1]],keys:'key',chords:[2,6,10,14],lead:'marimba',line:[[0,2],[3,3],[7,4],[9,1],[11,3],[14,2]],hand:true},
  {name:'Hammock',kick:[0,7,10],back:[3,8,13],drum:'clave',high:'shaker',ticks:[0,2,4,6,8,10,12,14],
   bass:[[0,0,5],[7,7,3],[10,0,5]],keys:'piano',chords:[0,3,6,10,13],lead:'harp',line:[[2,3],[8,2],[12,4]]}],
 harbor:[
  {name:'Night train',kick:[0,3,9,11],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,3,4,6,8,10,11,12,14,15],
   bass:[[0,0,2],[3,12,2],[6,7,2],[9,0,2],[11,7,1],[14,12,1]],keys:'piano',chords:[0,5,7,11,14],lead:'vibes',line:[[3,3],[6,4],[10,1],[15,3]]},
  {name:'After hours',kick:[0,5,10],back:[8],drum:'clap',high:'loose',ticks:[2,6,10,14],
   bass:[[0,0,4],[5,7,2],[10,0,5]],keys:'key',chords:[0,6,9],lead:'piano',line:[[2,4],[7,2],[11,3],[14,1]]}],
 deep:[
  {name:'Trench',kick:[0,7,11],back:[8,14],drum:'floor',high:'sand',ticks:[3,6,10,15],
   bass:[[0,0,6],[7,0,2],[11,7,4]],keys:'silk',chords:[0],lead:'marimba',line:[[2,0],[5,2],[9,3],[13,1]]},
  {name:'Weightless',kick:[],back:[],drum:'rim',high:'loose',ticks:[],
   bass:[[0,0,13]],keys:'silk',chords:[0],lead:'vibes',line:[[0,1],[5,4],[9,2],[14,5]]}],
 ringed:[
  {name:'Meteor run',kick:[0,3,6,10,13],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,8,10,12,14,15],
   bass:[[0,0,2],[3,0,1],[6,12,2],[9,7,2],[13,0,2]],keys:'surge',chords:[2,6,10,14],lead:'laser',line:[[1,1],[3,3],[5,4],[7,2],[9,3],[11,5],[13,4],[15,2]]},
  {name:'Solar sail',kick:[0,4,8,12],back:[4,12],drum:'clap',high:'open',ticks:[2,6,10,14],
   bass:[[2,0,2],[6,0,2],[10,7,2],[14,12,2]],keys:'silk',chords:[0],lead:'vibes',line:[[0,2],[3,3],[6,4],[9,5],[12,4],[15,3]]}],
 fault:[
  {name:'Voltage',kick:[0,3,6,10,14],back:[4,12],drum:'snare',high:'hat',ticks:[0,2,4,6,7,8,10,12,14,15],
   bass:[[0,0,3],[3,12,1],[6,0,2],[9,7,1],[10,0,2],[14,12,2]],keys:'surge',chords:[2,7,11,15],lead:'laser',line:[[5,4],[9,3],[13,5]],sub:'growl'},
  {name:'Undertow',kick:[0,7,11],back:[8],drum:'shot',high:'shaker',ticks:[0,3,6,8,11,14],
   bass:[[0,0,6],[7,7,1],[10,0,5]],keys:'key',chords:[0,6,10],lead:'vibes',line:[[2,3],[6,4],[11,2],[14,1]],sub:'wobble'}]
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
function variation(style){
 if(grooveChoice===ownMix)return null
 return variants[style][grooveChoice-1]??(style==='fault'?faultDrop:null)
}
function scoreVariation(g,n,sw,key,sound,force){
 const [root,...notes]=key,odd=n%2,turn=n%4===3
 const play=(name,j,m,vol,length,pan,space=.19,echo=0,speed)=>{
  const ref={bass:35,key:64,silk:59,harp:69,marimba:62}[name]??60
  const sub=name==='growl'||name==='wobble',punch=sub&&g.kick.includes(j)
  sound(name,sw(j)+.007,vol*force,2**((m-ref)/12),pan,space,step*length,sub?.07:.14,echo,name==='silk'?.19:punch?.057:.004,speed)
 }
 for(const j of g.back){
  sound(g.drum,sw(j)+.006,(g.sub?.44:g.drum==='sand'||g.drum==='loose'?.084:.2)*force,odd?.97:1,-.05,.24)
  if(g.sub)sound('clap',sw(j)+.015,.19,.93,.2,.34)
 }
 for(const j of g.ticks)sound(g.high,sw(j),(j%4===2?.066:.042)*force,1+.035*sin(j+n),j%4===2?.31:-.27,.13)
 if(g.hand)for(const j of [1,5,7,11,14])sound(j%3?'bongo':'bongoHi',sw(j),.14,.98,.28,.23)
 if(turn&&g.back.length)for(const j of [13.5,14.5,15,15.5])sound(g.sub?'ghost':'tip',sw(j),g.sub?.112:.05,1+(j-14)*.046,.14,.19)
 const phrase=g===faultDrop?dropPhrases[n%4]:g.bass
 for(const [j,p,d,voice,speed] of phrase){
  play(voice??g.sub??'bass',j,root+p,g.sub?.29:.24,d,0,.04,0,speed)
 }
 for(const j of g.chords)for(const k of [1,2,4]){
  const pad=g.keys==='silk'
  play(g.keys,j,notes[k],pad?.05:.078,pad?14:g.sub?1.2:2.5,(k-2.6)*.21,pad?.52:.26)
 }
 for(const [j,k] of g.line){
  if(g.sub&&!odd&&j>8)continue
  play(g.lead,j,notes[turn?(k+1)%6:k]+(odd?12:0),g.sub?.069:.095,g.ticks.length?1.6:5,.48*sin(j+1),.43,.15)
 }
}
