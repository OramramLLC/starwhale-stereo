// PRO WORLDS
// Five painted worlds for Starwhale Pro, sharing the same horizon and canvas coordinates.

// 1. RAINY KYOTO (78 BPM · swung lo-fi twilight)
const kyotoSkyColors=grade([[-.55,5,7,26],[.02,16,17,46],[.38,40,28,68],[.68,78,44,86],[.9,144,80,96],[1.06,204,132,122]])
function* kyotoSky(S){
 rand=seed(4109)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0024+7,y*.0032,4),b=fract(x*.0045+a,y*.014+12,5),t=(y+62*a)/sea,p=kyotoSkyColors(t)
  const haze=smooth(.36,.95,t)*(.35+.65*max(0,b+.2))
  p[0]+=haze*46;p[1]+=haze*24;p[2]+=haze*34
  return p
 })
 yield* starfield(S,c,6500,470,[lemon,'255,214,226',ice],.6)
 const moon=yield* moonFace()
 halo(c,x0,y0,r*3.1,'255,196,154',.35);halo(c,x0,y0,r*1.5,'255,226,184',.5)
 drawMoon(c,moon,light,'255,210,168','#ffe0b8')
 dial(c,light,'255,224,180',.72)
 return c.canvas
}
function* kyotoShore(S){
 rand=seed(4117)
 const c=shorePaper(),ink='#0c0e24'
 S.lanterns=[];S.rainDrops=[]
 yield* ridge(c,{height:x=>52+130*smooth(.1,1.1,abs(x-750)/900)+90*fract(x/180,14,5),tall:240,fill:['#372b54','#201a3c','#13112c'],strokes:2200,light:'230,170,180',lightest:.09,dark:'8,6,22',darkest:.18})
 yield* ridge(c,{height:x=>22+160*smooth(.36,1.2,abs(x-760)/840)+64*fract(x/95,22,5),tall:220,fill:['#1a1736','#100e26'],strokes:2000,light:'255,180,150',lightest:.07,dark:'5,4,16',darkest:.22,deep:48})
 // Tiered pagoda silhouette on the left headland
 const px=286,py=sea-24
 mark(c,`M${px-34} ${py+26} L${px-28} ${py-20} H${px+28} L${px+34} ${py+26}Z`,ink)
 for(let tier=0;tier<4;tier++){
  const w=56-tier*8,ty=py-20-tier*30,roofW=w*1.42
  c.fillStyle=ink;c.fillRect(px-w/2,ty-24,w,26)
  mark(c,`M${px-roofW/2} ${ty+2} Q${px-w*.4} ${ty-10} ${px} ${ty-14} Q${px+w*.4} ${ty-10} ${px+roofW/2} ${ty+2} L${px+w*.52} ${ty+6} H${px-w*.52}Z`,'#161430','rgba(255,190,120,.35)',1)
  if(tier<3){
   c.fillStyle='#ffcf86';c.fillRect(px-5,ty-17,10,7)
   S.lanterns.push([px,ty-14,18,gold])
  }
 }
 line(c,px,py-144,px,py-176,ink,2.4);dot(c,px,py-178,2.6,'#ffdb98')
 // Arched wooden bridge & warm hanging paper lanterns on the right
 const bx=1120,bw=210,by=sea-16
 mark(c,`M${bx-bw/2} ${sea+4} Q${bx} ${by-54} ${bx+bw/2} ${sea+4} L${bx+bw/2} ${sea+10} Q${bx} ${by-34} ${bx-bw/2} ${sea+10}Z`,ink,'rgba(255,188,120,.35)',1.2)
 for(let i=-3;i<=3;i++){
  const lx=bx+i*30,ly=by-34*(1-(i/3.6)**2)-10
  line(c,lx,ly+10,lx,ly-10,ink,2)
  if(i%2===0){
   halo(c,lx,ly-15,24,'255,146,84',.68)
   c.fillStyle='#ffbe6b';c.beginPath();c.ellipse(lx,ly-15,4.6,6.8,0,0,TAU);c.fill()
   S.lanterns.push([lx,ly-15,26,'255,154,92'])
   S.distant.push([lx,sea-6])
  }
 }
 // Bamboo silhouettes framing the shore
 for(const x0 of [left+50,left+95,left+140,1410,1455,1510,1570]){
  let y=sea+4,lean=x0<760?.06:-.06
  for(let k=0;k<9;k++){
   const nx=x0+lean*k*26+sin(k)*3,ny=y-28
   line(c,x0+lean*max(0,k-1)*26,y,nx,ny,ink,4.2-k*.28)
   if(k>2)for(const d of [-1,1])line(c,nx,ny,nx+d*R(14,28),ny+R(4,12),ink,1.3)
   y=ny
  }
  yield
 }
 // Warm tea-house lanterns along the waterfront
 for(const [lx,ly] of [[410,sea-24],[452,sea-22],[892,sea-20],[930,sea-24],[1270,sea-26]]){
  c.fillStyle=ink;c.fillRect(lx-14,ly-14,28,20)
  halo(c,lx,ly-4,26,gold,.62);dot(c,lx,ly-4,3.4,'#ffe4a6')
  S.lanterns.push([lx,ly-4,22,gold]);S.distant.push([lx,sea-4])
 }
 S.rain=Array.from({length:140},()=>[rand(),rand(),R(14,28),R(.5,1.2)])
 return c.canvas
}
function kyotoRain(c,S,t,a){
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,len,z] of S.rain){
  const x=X+W*(((u-t*.06*z)%1+1)%1),y=Y+H*((v+t*.46*z)%1)
  line(c,x,y,x-len*.22,y+len,rgb('196,220,255',a*(.14+.14*z)),.9*z)
 }
 c.restore()
}
function kyotoBeat(c,S,hit,a){
 for(const [x,y,r,tint] of S.lanterns)if(x>X-60&&x<X+W+60)halo(c,x,y,r*1.8,tint,.68*hit*a,r)
}

// 2. NEON COAST (118 BPM · synthwave twilight highway)
const coastSkyColors=grade([[-.55,4,3,26],[0,14,7,54],[.34,54,14,98],[.62,138,28,118],[.84,232,68,112],[1.06,255,148,108]])
function* coastSky(S){
 rand=seed(8421)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0024+13,y*.0031,4),t=(y+40*a)/sea,p=coastSkyColors(t)
  const glow=exp(-((x-x0)**2/320000+(y-y0)**2/120000))
  p[0]+=glow*88;p[1]+=glow*24;p[2]+=glow*48
  return p
 })
 yield* starfield(S,c,11000,450,['109,236,255','255,120,220',lemon],.9)
 // Striped synthwave sun
 halo(c,x0,y0,r*3.1,'255,92,168',.42);halo(c,x0,y0,r*1.6,'255,180,108',.55)
 c.save();c.beginPath();c.arc(x0,y0,r,0,TAU);c.clip()
 c.fillStyle=linear(c,0,y0-r,0,y0+r,'#fff4a8',[.42,'#ff9452'],[.78,'#ff388c'],'#9c1878');c.fillRect(x0-r,y0-r,r*2,r*2)
 for(let k=0;k<7;k++){
  const sy=y0+r*(.06+k*.135),sh=3+k*2.4
  c.fillStyle='#1c093a';c.fillRect(x0-r,sy,r*2,sh)
 }
 c.restore()
 dial(c,light,'255,156,220',.82)
 return c.canvas
}
function* coastShore(S){
 rand=seed(8433)
 const c=shorePaper(),ink='#0a0622'
 S.neonLights=[]
 yield* ridge(c,{height:x=>28+140*smooth(.22,1.15,abs(x-760)/840)+52*fract(x/140,11,5),tall:200,fill:['#260e47','#12072c'],strokes:2400,light:'255,95,202',lightest:.16,dark:'8,3,26',darkest:.22,deep:40})
 // Glowing highway ribbon along the coast
 c.fillStyle='#130933';c.fillRect(left,sea-14,sw,18)
 line(c,left,sea-12,left+sw,sea-12,rgb('95,244,255',.8),2.2)
 line(c,left,sea-6,left+sw,sea-6,rgb('255,95,202',.6),1.5)
 for(let x=left+20;x<left+sw;x+=48){
  const tint=x%96<48?'109,236,255':'255,95,202'
  halo(c,x,sea-18,18,tint,.72);dot(c,x,sea-18,2,'#fff8e6')
  S.neonLights.push([x,sea-18,tint]);S.distant.push([x,sea-6])
 }
 for(const [x,y,h,l] of [[150,sea-12,175,-.16],[220,sea-12,215,.14],[1290,sea-12,205,-.14],[1360,sea-12,165,.2]]){
  palm(c,x,y,h,l,ink,'255,110,200');yield
 }
 return c.canvas
}
function coastBeat(c,S,hit,a){
 const [x0,y0,r]=S.place.light
 halo(c,x0,y0,r*1.8,'255,105,190',.5*hit*a)
 for(const [x,y,tint] of S.neonLights)if(x>X-40&&x<X+W+40)halo(c,x,y,34,tint,.55*hit*a)
}

// 3. AMBER OASIS (106 BPM · warm desert moonrise)
const oasisSkyColors=grade([[-.55,8,9,32],[.02,24,18,58],[.38,76,34,76],[.66,158,64,74],[.88,236,132,78],[1.06,255,194,114]])
function* oasisSky(S){
 rand=seed(5519)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0022+5,y*.0028,4),t=(y+54*a)/sea,p=oasisSkyColors(t)
  const warm=exp(-((x-x0)**2/280000+(y-y0)**2/140000))
  p[0]+=warm*62;p[1]+=warm*36;p[2]+=warm*14
  return p
 })
 yield* starfield(S,c,14000,520,[lemon,'255,204,132',ice],.88)
 const moon=yield* moonFace()
 drawMoon(c,moon,light,'255,186,104','#ffd398')
 dial(c,light,'255,216,150',.78)
 return c.canvas
}
function* oasisShore(S){
 rand=seed(5531)
 const c=shorePaper(),ink='#231026'
 S.campLights=[]
 yield* ridge(c,{height:x=>34+100*smooth(.08,1,abs(x-730)/880)+42*sin(x/140),tall:160,fill:['#984c58','#622c46'],strokes:2200,light:'255,196,130',lightest:.18,dark:'40,14,34',darkest:.16})
 yield* ridge(c,{height:x=>18+124*smooth(.32,1.18,abs(x-800)/820)+36*sin(x/95+1.2),tall:190,fill:['#5a273e','#2f132c'],strokes:2400,light:'255,168,108',lightest:.15,dark:'20,8,24',darkest:.22,deep:44})
 // Carved desert sandstone arch
 const ax=1080,aw=180,ah=136
 const arch=new Path2D(`M${ax-aw/2} ${sea+4} Q${ax-aw*.46} ${sea-ah*.95} ${ax} ${sea-ah} Q${ax+aw*.46} ${sea-ah*.95} ${ax+aw/2} ${sea+4} L${ax+aw*.26} ${sea+4} Q${ax+aw*.22} ${sea-ah*.62} ${ax} ${sea-ah*.64} Q${ax-aw*.22} ${sea-ah*.62} ${ax-aw*.26} ${sea+4}Z`)
 mark(c,arch,linear(c,0,sea-ah,0,sea,'#7e3a46','#38172e'),rgb('255,190,120',.45),1.4)
 // Oasis palms & desert camp lanterns
 for(const [x,y,h,l] of [[310,sea-14,160,-.2],[360,sea-14,200,.14],[410,sea-12,138,.28],[1270,sea-14,185,-.15],[1330,sea-12,145,.2]]){
  palm(c,x,y,h,l,ink,'255,176,104');yield
 }
 for(const [lx,ly] of [[342,sea-16],[380,sea-14],[422,sea-15],[970,sea-12],[1184,sea-14]]){
  halo(c,lx,ly,26,gold,.7);dot(c,lx,ly,2.8,'#ffebb4')
  S.campLights.push([lx,ly,26,gold]);S.distant.push([lx,sea-4])
 }
 S.dust=Array.from({length:75},()=>[rand(),rand(),R(.7,2.1),R(0,TAU)])
 return c.canvas
}
function oasisAir(c,S,t,a){
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,r,p] of S.dust){
  const x=X+W*((u+t*.014)%1),y=Y+H*(.45+.45*v)+12*sin(t*.8+p)
  dot(c,x,y,r,rgb('255,214,148',a*(.22+.2*sin(t*1.5+p))))
 }
 c.restore()
}
function oasisBeat(c,S,hit,a){
 for(const [x,y,r,tint] of S.campLights)if(x>X-60&&x<X+W+60)halo(c,x,y,r*1.9,tint,.66*hit*a)
}

// 4. ION NEBULA (170 BPM · liquid cosmic pulsar)
const nebulaSkyColors=grade([[-.55,3,6,24],[.02,8,20,56],[.36,16,52,88],[.66,34,92,108],[.88,88,128,136],[1.06,162,188,214]])
function* nebulaSky(S){
 rand=seed(9901)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0028+19,y*.0035,5),b=fract(x*.006+a*2,y*.007+11,5),t=(y+74*a)/sea,p=nebulaSkyColors(t)
  const ribbon=exp(-((y-300+140*sin(x*.003)+90*a)**2)/54000)*max(0,.6+1.6*b)
  p[0]+=ribbon*56;p[1]+=ribbon*132;p[2]+=ribbon*148
  return p
 })
 yield* starfield(S,c,18000,640,[seafoam,ice,'224,180,255',lemon])
 halo(c,x0,y0,r*3.6,seafoam,.42);halo(c,x0,y0,r*1.5,ice,.72)
 c.save();c.translate(x0,y0)
 // Tilted pulsar rings
 for(const [tilt,rx,ry,tint] of [[-.42,r*2.15,r*.42,ice],[.28,r*1.75,r*.34,seafoam]]){
  c.save();c.rotate(tilt);ring(c,0,0,rx,rgb(tint,.14),1)
  c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.strokeStyle=rgb(tint,.78);c.lineWidth=2.1;c.stroke();c.restore()
 }
 const g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#b8fff4');g.addColorStop(.75,'#3ec6da');g.addColorStop(1,'rgba(32,120,160,0)')
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
 c.restore()
 dial(c,light,seafoam,.85)
 return c.canvas
}
function* nebulaShore(S){
 rand=seed(9917)
 const c=shorePaper()
 S.spires=[];S.monoliths=[[1050,320,0],[390,380,2.1],[1290,410,4.2]]
 yield* ridge(c,{height:x=>34+150*smooth(.28,1.2,abs(x-760)/840)+90*abs(fract(x/120,17,5)),tall:250,fill:['#1d2e56','#111538','#090a22'],strokes:2800,light:seafoam,lightest:.16,dark:'4,6,22',darkest:.26})
 // Crystal spires along the horizon
 for(let x=left+20;x<left+sw;x+=R(28,62)){
  if(abs(x-760)<170&&rand()<.6)continue
  const h=R(42,165)*(1+.4*smooth(.3,1.1,abs(x-760)/800)),tint=rand()<.5?seafoam:'180,140,255'
  crystal(c,x,sea+3,h,R(-.25,.25),tint)
  S.spires.push([x,sea-h*.7,tint]);S.distant.push([x,sea-6])
  if(rand()<.25)yield
 }
 return c.canvas
}
function nebulaFront(c,S,t,a){
 c.save();c.globalCompositeOperation='lighter'
 for(const [x,y,p] of S.monoliths){
  const yy=y+16*sin(t*.9+p)
  halo(c,x,yy,70,seafoam,.22*a);ring(c,x,yy,18,rgb(ice,.65*a),1.4);dot(c,x,yy,3.5,'#eafffb')
 }
 c.restore()
}
function nebulaBeat(c,S,hit,a){
 const [x,y,r]=S.place.light
 c.save();c.globalCompositeOperation='lighter'
 ring(c,x,y,r+20+52*(1-hit),rgb(seafoam,.72*hit*a),2.4)
 for(const [sx,sy,tint] of S.spires)if(sx>X-60&&sx<X+W+60)halo(c,sx,sy,38,tint,.48*hit*a)
 c.restore()
}

// 5. FIREFLY POND (96 BPM · midsummer willow reeds & fireflies)
const fireflySkyColors=grade([[-.55,4,10,30],[.02,8,24,56],[.38,16,52,84],[.7,42,88,104],[.92,108,136,118],[1.06,184,186,140]])
function* fireflySky(S){
 rand=seed(3107)
 const light=S.place.light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0024+4,y*.0032,4),b=fract(x*.0048+a,y*.011+9,5),t=(y+58*a)/sea,p=fireflySkyColors(t)
  const mist=smooth(.45,1,t)*(.3+.7*max(0,b))
  p[0]+=mist*34;p[1]+=mist*46;p[2]+=mist*30
  return p
 })
 yield* starfield(S,c,10000,520,[lemon,ice,'210,255,214'],.78)
 const moon=yield* moonFace()
 drawMoon(c,moon,light,'255,224,142','#ffeaaf')
 dial(c,light,'255,236,176',.78)
 return c.canvas
}
function* fireflyShore(S){
 rand=seed(3119)
 const c=shorePaper(),ink='#0c1a24'
 yield* ridge(c,{height:x=>22+96*smooth(.24,1.15,abs(x-760)/840)+44*fract(x/140,8,5),tall:170,fill:['#1e444e','#102935'],strokes:2200,light:'180,236,190',lightest:.12,dark:'6,18,28',darkest:.2})
 // Weeping willow branches framing the sides
 for(const [wx,wy,dir] of [[95,sea-190,1],[1445,sea-205,-1]]){
  line(c,wx-dir*40,sea+4,wx,wy,ink,14)
  for(let i=0;i<18;i++){
   const bx=wx+dir*(i*16-70),len=R(110,210)
   c.beginPath();c.moveTo(wx,wy);c.quadraticCurveTo(bx,wy+14,bx+sin(i)*12,wy+len)
   c.strokeStyle=rgb('14,34,42',.78);c.lineWidth=1.8;c.stroke()
  }
  yield
 }
 // Cattail reeds along the bank
 S.reeds=[]
 for(let x=left+20;x<left+sw;x+=R(14,32)){
  if(abs(x-760)<260&&rand()<.72)continue
  const h=R(30,86),lean=R(-10,10)
  line(c,x,sea+4,x+lean,sea-h,'#132a2c',1.7)
  if(rand()<.42){
   line(c,x+lean*.7,sea-h*.7,x+lean*.9,sea-h*.92,'#2c3b2a',4.2)
   S.reeds.push([x+lean,sea-h])
  }
 }
 // 45 drifting fireflies over the pond and banks
 S.flies=Array.from({length:45},()=>[R(.05,.95),R(.44,.86),R(0,TAU),R(.7,1.6),R(1.6,3.4)])
 return c.canvas
}
function fireflyFront(c,S,t,a){
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,p,spd,r] of S.flies){
  const x=X+W*u+26*sin(t*.42*spd+p),y=Y+H*v+16*cos(t*.55*spd+p*1.3)
  const glow=.35+.65*max(0,sin(t*1.8*spd+p))**2
  halo(c,x,y,r*10,'214,255,120',.42*glow*a)
  dot(c,x,y,r*.75,rgb('255,250,180',.92*glow*a))
 }
 c.restore()
}
function fireflyBeat(c,S,hit,a,t){
 c.save();c.globalCompositeOperation='lighter'
 for(const [u,v,p,spd] of S.flies.slice(0,18)){
  const x=X+W*u+26*sin(t*.42*spd+p),y=Y+H*v+16*cos(t*.55*spd+p*1.3)
  if(x>X&&x<X+W)halo(c,x,y,34,'214,255,120',.4*hit*a)
 }
 c.restore()
}

// Fast 240x160 procedural thumbnail painter for worlds without static JPEGs (places 7..11).
const thumbThemes={
 kyoto:{sky:['#0b0d24','#2c1f4a','#98566a'],sun:[84,54,22,'#ffe0b8','255,190,130'],shore:['#181534','#0c0d22'],water:['#151738','#06091b'],accent:'255,164,96',dots:[[42,102],[170,96],[186,98]]},
 coast:{sky:['#0a0526','#4e1268','#ea4476'],sun:[86,74,28,'#fff0a8','255,95,180'],shore:['#1b0836','#0a051d'],water:['#220b42','#08051a'],accent:'109,236,255',dots:[[30,104],[90,104],[150,104],[210,104]]},
 oasis:{sky:['#0d0e28','#5c264a','#ea844e'],sun:[84,52,24,'#ffd698','255,180,102'],shore:['#642b40','#2c1124'],water:['#341932','#0b081a'],accent:'255,204,116',dots:[[56,102],[184,102]]},
 nebula:{sky:['#040920','#143c5e','#5e8698'],sun:[88,54,24,'#c6fff6','104,255,212'],shore:['#18284e','#090c24'],water:['#0d2642','#04081a'],accent:'104,255,212',dots:[[46,96],[172,94],[202,88]]},
 firefly:{sky:['#061026','#143854','#567c72'],sun:[82,58,25,'#ffeaaf','255,220,132'],shore:['#14333e','#0a1a24'],water:['#0b2636','#040c18'],accent:'214,255,120',dots:[[44,86],[72,94],[154,82],[192,90],[126,76]]}
}
function drawPlaceThumb(canvas,placeIdx){
 if(!canvas)return
 const p=places[placeIdx]
 if(!p)return
 const w=canvas.width||240,h=canvas.height||160,c=canvas.getContext('2d')
 const th=thumbThemes[p.style]??{sky:['#050e24','#1d416a','#c8767e'],sun:[82,56,24,'#fff4cc','255,200,120'],shore:['#142848','#08142a'],water:['#0b3054','#041024'],accent:'255,210,130',dots:[]}
 const hor=Math.round(h*.68)
 const skyG=c.createLinearGradient(0,0,0,hor)
 skyG.addColorStop(0,th.sky[0]);skyG.addColorStop(.55,th.sky[1]);skyG.addColorStop(1,th.sky[2])
 c.fillStyle=skyG;c.fillRect(0,0,w,hor)
 const [sx,sy,sr,sunCol,glow]=th.sun
 halo(c,sx,sy,sr*2.3,glow,.5)
 c.fillStyle=sunCol;c.beginPath();c.arc(sx,sy,sr,0,TAU);c.fill()
 if(p.style==='coast'){
  c.fillStyle=th.sky[1];for(let k=0;k<5;k++)c.fillRect(sx-sr,sy+2+k*4.4,sr*2,1.6+k*.3)
 }
 if(p.style==='nebula'){
  c.save();c.translate(sx,sy);c.rotate(-.38);c.strokeStyle='rgba(109,236,255,.78)';c.lineWidth=1.8
  c.beginPath();c.ellipse(0,0,sr*1.85,sr*.36,0,0,TAU);c.stroke();c.restore()
 }
 // Distant hills
 c.fillStyle=th.shore[0];c.beginPath();c.moveTo(0,hor)
 for(let x=0;x<=w;x+=8)c.lineTo(x,hor-10-16*Math.pow(Math.abs(x-w*.5)/(w*.5),1.4)-5*Math.sin(x*.06+placeIdx))
 c.lineTo(w,hor);c.closePath();c.fill()
 c.fillStyle=th.shore[1];c.beginPath();c.moveTo(0,hor)
 for(let x=0;x<=w;x+=8)c.lineTo(x,hor-4-14*Math.pow(Math.abs(x-w*.46)/(w*.54),1.7)-3*Math.cos(x*.09+placeIdx))
 c.lineTo(w,hor);c.closePath();c.fill()
 // Water
 const watG=c.createLinearGradient(0,hor,0,h)
 watG.addColorStop(0,th.water[0]);watG.addColorStop(1,th.water[1])
 c.fillStyle=watG;c.fillRect(0,hor,w,h-hor)
 halo(c,sx,hor+4,sr*2.2,glow,.45,14)
 for(const [dx,dy] of th.dots){halo(c,dx,dy,10,th.accent,.75);dot(c,dx,dy,1.5,'#fffbe2')}
 for(let y=hor+4;y<h-4;y+=4){
  const u=(y-hor)/(h-hor),rw=(18-u*8)+6*Math.sin(y)
  c.fillStyle=rgb(th.accent,.24*(1-u));c.fillRect(sx-rw*.5+Math.sin(y*.7)*4,y,rw,1.2)
 }
}
