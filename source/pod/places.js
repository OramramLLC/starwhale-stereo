// PLACES
// Every place shares one horizon, so the whale, her calves and the boat are at home in all of them.
// A place has a light that keeps the beat, a painted sky and shore, its own water, and some life.
const lakeWater={base:[11,51,84],mirror:.86,glow:[255,178,93],foam:[109,236,255],shade:[[0,11,42,67,.16],[.14,9,45,77,.43],[.45,4,25,53,.54],[1,2,10,28,.96]]}
const places=[
 {name:'Mountain lake',bpm:100,swing:.017,grooveName:'Lake groove',style:'lake',light:[496,315,191],sky:heavens,shore:scenery,birds:true,meteors:true,water:lakeWater},
 {name:'Polar ice',bpm:84,swing:.008,grooveName:'Arctic drift',style:'polar',light:[560,236,92],sky:paintPolarSky,shore:paintPolarShore,meteors:true,curtains:.4,front:floes,air:snowfall,
  water:{base:[16,76,104],mirror:.84,glow:[214,240,255],foam:[190,255,250],shade:[[0,20,80,104,.08],[.14,12,70,100,.34],[.45,6,40,74,.5],[1,2,14,36,.95]]}},
 {name:'Lagoon',bpm:112,swing:.014,grooveName:'Island pulse',style:'lagoon',light:[590,612,140],sky:paintLagoonSky,shore:paintLagoonShore,birds:true,shoreLife:plume,front:dolphins,
  beat:(c,S,hit,a)=>halo(c,1048,sea-236,120,'255,110,50',.75*hit*a,64),
  water:{base:[96,40,92],mirror:.88,glow:[255,206,120],foam:[255,186,170],shade:[[0,120,50,90,.06],[.14,90,34,88,.26],[.45,52,18,74,.48],[1,14,6,36,.94]]}},
 {name:'Harbor city',bpm:92,swing:.026,grooveName:'Midnight swing',style:'harbor',light:[548,262,108],sky:paintCitySky,shore:paintCityShore,shoreLife:cityLife,beat:cityBeat,
  water:{base:[18,20,60],mirror:.9,glow:[255,186,120],foam:[170,190,255],shade:[[0,20,22,60,.08],[.14,14,16,56,.3],[.45,8,10,42,.5],[1,3,5,22,.94]]}},
 {name:'The deep',bpm:76,swing:.006,grooveName:'Abyssal tide',style:'deep',light:[560,150,96],sky:paintDeepSky,shore:paintDeepShore,veiled:true,hush:.3,behind:godRays,shoreLife:reefLife,ground:seabed,vessel:submersible,
  front:(c,S,t,a)=>{jellies(c,S,t,a);bubbles(c,S,t,a)},beat:(c,S,hit,a,t)=>jellies(c,S,reduced?0:t,a,hit),water:lakeWater},
 {name:'Ringed world',bpm:122,swing:.005,grooveName:'Orbital pulse',style:'ringed',light:[548,248,150],sky:paintRingedSky,shore:paintRingedShore,veiled:true,meteors:true,shoreLife:rocks,
  beat:(c,S,hit,a)=>{for(const [x,y,r,tint] of S.glow)if(x>X-140&&x<X+W+140)halo(c,x,y,r*1.3,tint,.6*hit*a,r*.8)},
  water:{base:[18,74,78],mirror:.86,glow:[255,206,140],foam:[150,255,226],shade:[[0,26,84,84,.08],[.14,18,66,74,.32],[.45,10,38,56,.5],[1,4,12,30,.95]]}},
 {name:'Bass rift',bpm:140,swing:.002,grooveName:'Fault line',style:'fault',light:[540,262,151],sky:riftSky,shore:riftShore,beat:riftBeat,meteors:true,veiled:true,
  water:{base:[42,20,86],mirror:.94,glow:[136,255,212],foam:[212,148,255],shade:[[0,67,19,94,.11],[.14,55,17,94,.27],[.45,22,14,60,.53],[1,5,5,28,.96]]}},
 {name:'Rainy Kyoto',bpm:78,swing:.024,grooveName:'Lantern drift',style:'kyoto',pro:true,light:[516,250,118],sky:kyotoSky,shore:kyotoShore,air:kyotoRain,beat:kyotoBeat,veiled:true,
  water:{base:[20,22,52],mirror:.88,glow:[255,186,120],foam:[255,176,136],shade:[[0,28,24,62,.1],[.14,20,18,52,.34],[.45,10,10,36,.55],[1,4,4,18,.95]]}},
 {name:'Neon Coast',bpm:118,swing:.004,grooveName:'Sunset drive',style:'coast',pro:true,light:[550,355,168],sky:coastSky,shore:coastShore,beat:coastBeat,meteors:true,veiled:true,
  water:{base:[34,12,68],mirror:.92,glow:[255,120,188],foam:[110,242,255],shade:[[0,58,14,90,.1],[.14,44,12,78,.32],[.45,20,8,52,.54],[1,6,4,24,.95]]}},
 {name:'Amber Oasis',bpm:106,swing:.015,grooveName:'Dune caravan',style:'oasis',pro:true,light:[530,240,128],sky:oasisSky,shore:oasisShore,air:oasisAir,beat:oasisBeat,meteors:true,
  water:{base:[58,28,46],mirror:.86,glow:[255,196,112],foam:[255,214,148],shade:[[0,84,38,56,.1],[.14,64,28,48,.32],[.45,34,16,34,.54],[1,10,6,18,.95]]}},
 {name:'Ion Nebula',bpm:170,swing:.001,grooveName:'Hyper stream',style:'nebula',pro:true,light:[548,256,134],sky:nebulaSky,shore:nebulaShore,front:nebulaFront,beat:nebulaBeat,meteors:true,veiled:true,
  water:{base:[12,42,68],mirror:.91,glow:[104,255,212],foam:[164,236,255],shade:[[0,18,64,96,.1],[.14,14,48,80,.32],[.45,8,26,52,.54],[1,3,8,24,.96]]}},
 {name:'Firefly Pond',bpm:96,swing:.012,grooveName:'Willow waltz',style:'firefly',pro:true,light:[512,270,146],sky:fireflySky,shore:fireflyShore,front:fireflyFront,beat:fireflyBeat,
  water:{base:[14,44,58],mirror:.88,glow:[255,224,142],foam:[214,255,148],shade:[[0,20,58,72,.1],[.14,14,44,62,.32],[.45,8,24,42,.54],[1,3,8,20,.95]]}}
]
// The place on screen, the one arriving over it, and the one still being painted.
let here=null,coming=null,crossAt=0,painting=null,wanted=0,water=lakeWater
const painted=new Map(),crossTime=1900
const blend=()=>coming?clamp((performance.now()-crossAt)/crossTime):0
const nearest=()=>coming&&blend()>.5?coming:here
function* paintScene(i){
 const S={i,place:places[i],stars:[],distant:[]}
 sunX=S.place.light[0]
 S.sky=yield* S.place.sky(S)
 S.shore=yield* S.place.shore(S)
 S.vessel=S.place.vessel?.()
 return S
}
function freeScene(S){
 if(!S)return
 dropCanvas(S.sky);dropCanvas(S.shore);dropCanvas(S.floor)
 if(S.vessel&&S.vessel!==ship)dropCanvas(S.vessel)
 if(S.stone)for(const st of S.stone)dropCanvas(st)
}
function arrive(S){
 const prev=here
 here=S;coming=null;[mx,my,mr]=S.place.light;water=S.place.water
 if(isMobile&&prev&&prev!==S){painted.delete(prev.i);freeScene(prev)}
}
function enter(S){
 // Hold 1 painted place on mobile (3 on desktop) and release evicted canvas GPU buffers at once.
 const maxPainted=isMobile?1:3
 painted.delete(S.i);painted.set(S.i,S)
 for(const [i,old] of painted)if(painted.size>maxPainted&&old!==here&&old!==coming&&old!==S){
  freeScene(old)
  painted.delete(i)
 }
 if(!here){arrive(S);return}
 if(S===(coming??here))return
 if(paused||reduced){arrive(S);render(now());return}
 if(coming){
  // Turning back halfway runs the same crossing in reverse, so the picture never jumps.
  const u=blend()
  if(S===here){here=coming;coming=S;crossAt=performance.now()-crossTime*(1-u);return}
  if(u>.5)here=coming
 }
 coming=S;crossAt=performance.now()
}
function tendCrossing(){
 if(!coming)return
 const u=blend()
 if(u>=1){arrive(coming);return}
 const k=smooth(0,1,u),a=here.place,b=coming.place,v=(p,q)=>p.map((n,i)=>mix(n,q[i],k))
 ;[mx,my,mr]=v(a.light,b.light)
 water={base:v(a.water.base,b.water.base),mirror:mix(a.water.mirror,b.water.mirror,k),glow:v(a.water.glow,b.water.glow),foam:v(a.water.foam,b.water.foam),shade:a.water.shade.map((s,i)=>v(s,b.water.shade[i]))}
}
function setPlace(i,opts={}){
 if(!places[i]||i===wanted)return
 if(opts.fresh)clearPod()
 if(!opts.keepTempo){customBpm=null;customSwing=null}
 wanted=i;painting=null
 applyWorldGroove(i,true,opts)
 if(painted.has(i))enter(painted.get(i))
 else if(here)painting=paintScene(i)
 change()
}
// A short spell of paint per frame, so the music never waits for the scenery.
// Where frames come slowly each spell is longer, or a slow device would wait many seconds.
let lastSpell=0
function tendPainting(){
 const began=performance.now(),spell=clamp((began-lastSpell)*.45,7,36)
 lastSpell=began
 if(!painting)return
 while(performance.now()-began<spell){
  const {done,value}=painting.next()
  if(done){painting=null;enter(value);change();return}
 }
}
// Opens where the link, or the saved pod, says it should, so no other place is painted first.
function openFirst(){
 const first=(options.first??[]).map(w=>typeof w==='string'?readCode(findCode(w)??w)?.world:w).find(w=>places[w?.place])
 if(first){
  wanted=first.place;configureBacking(first.groove,first.backing)
  if(first.bpm!=null)customBpm=clamp(Math.round(first.bpm*2)/2,60,180)
  if(first.swing!=null)customSwing=clamp(first.swing)
  if(moods[first.mood])setKey(first.root,first.mood)
 }
 applyWorldGroove(wanted,false)
 const run=paintScene(wanted)
 let r;do r=run.next();while(!r.done)
 enter(r.value)
}
// Draws one layer of the picture for the place on screen, then for the one arriving over it.
function layers(draw){
 if(!coming){draw(here,1);return}
 const k=smooth(0,1,blend())
 draw(here,1-k);draw(coming,k)
}
function drawSky(c,t){
 layers((S,a)=>{
  c.globalAlpha=coming&&S===here?1:a;c.drawImage(S.sky,left,top,sw,sh)
  c.globalCompositeOperation='lighter';c.globalAlpha=a
  const [lx,ly,lr]=S.place.light
  for(const [x,y,r,k,p] of S.stars){
   if(x<X||x>X+W||y<Y||hypot(lx-x,ly-y)<lr)continue
   sparkle(c,x,y,r*(.74+.37*sin(t*1.63+p)),k===ice?1:0)
  }
  if(S.place.meteors)for(let i=0;i<3;i++){
   const q=(t*.095+.13+i*.33)%1,x=340+((i*757+floor(t*.095+i*.33+.13)*421)%1300)-q*1110,y=24+((i*121)%403)+q*520
   if(q>.3)continue
   c.globalAlpha=sin(PI*q/.3)*a
   line(c,x,y,x+168,y-79,linear(c,x,y,x+168,y-79,rgb(lemon,.93),rgb(ice,0)),1.4);sparkle(c,x,y,7,0)
  }
  if(S.place.curtains)for(let j=0;j<3;j++){
   c.globalAlpha=S.place.curtains*a*(.62+.38*sin(t*.23+j*2.2))
   c.drawImage(ribbons[j===1?1:0],X-(.42+cos(t*.1+j*5.2)*.16)*W,Y+H*(-.3+.15*j+sin(t*.17+j)*.04),W*1.89,H*.6)
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  S.place.behind?.(c,S,t,a)
 })
}
function drawShore(c,t){
 layers((S,a)=>{
  c.globalAlpha=a
  if(S.place.birds)ravens(c,t)
  c.drawImage(S.shore,left,top,sw,sh);c.globalAlpha=1
  S.place.shoreLife?.(c,S,t,a)
 })
}
function drawWater(c,t){
 let bed=null,dry=0
 layers((S,a)=>{if(S.place.ground){bed=S;dry=a}})
 if(dry<1)seaSurface(c,t)
 if(dry>0)bed.place.ground(c,bed,t,dry)
}
function drawBoat(c,t,a){
 // A boat and a submarine trade places at the middle of the crossing.
 const changing=coming&&!!here.vessel!==!!coming.vessel
 sailing(c,t,a,nearest().vessel,changing?abs(1-2*blend()):1)
}
function drawFront(c,t){layers((S,a)=>{S.place.front?.(c,S,t,a);S.place.air?.(c,S,t,a)})}
function resetScenes(){
 for(const [,s] of painted)freeScene(s)
 painted.clear();here=null;coming=null;painting=null
 if(moonArt){dropCanvas(moonArt);moonArt=null}
 openFirst()
}
function beatPlace(c,hit,t){
 if(hit<.02)return
 const S=nearest()
 c.save();c.globalAlpha=1;S.place.beat?.(c,S,hit,coming?abs(1-2*blend()):1,reduced?0:t);c.restore()
}
