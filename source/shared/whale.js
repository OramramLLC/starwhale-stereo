const hideShape='M2 3 C5 -9 31 -12 44 -14 Q55 -20 75 -20 Q98 -27 117 -25 Q150 -31 183 -29 C225 -31 269 -38 299 -48 Q318 -54 343 -51 C440 -63 561 -42 670 -7 C710 5 743 7 761 0 Q778 -7 799 -1 Q806 1 796 7 C784 14 788 21 801 24 C866 42 929 23 960 -13 L976 -35 L1006 -13 C974 48 941 81 868 104 C799 127 737 145 666 177 C569 219 447 239 317 218 C167 197 74 140 22 63 Q-2 33 2 3 Z'
const throatShape='M3 11 C30 11 63 36 105 58 C161 88 212 103 270 103 C306 110 309 140 341 147 C389 157 432 171 479 181 Q526 186 611 201 L580 259 L137 242 L-5 80 Z'
const flukeShape='M918 16 Q981 -12 955 -60 C933 -102 886 -132 884 -190 Q892 -182 913 -169 C946 -152 975 -158 1008 -126 Q1022 -110 1029 -89 Q1039 -107 1063 -118 C1114 -140 1161 -117 1215 -156 C1206 -128 1180 -93 1148 -78 C1116 -61 1086 -57 1057 -42 C1018 -23 1008 -9 980 25 L944 59'
const finShape='M-20 2 C-17 -23 42 -32 72 -16 C111 5 126 33 163 50 C213 75 232 112 268 145 C300 178 324 201 362 223 Q371 232 349 231 Q314 231 281 221 Q254 212 224 194 Q216 192 213 186 Q197 183 187 173 Q165 166 162 158 Q142 153 139 144 Q122 141 117 131 Q99 126 96 118 Q78 114 74 104 Q55 98 54 90 Q37 82 36 74 Q24 71 22 61 Q11 56 11 48 Q-3 38 -5 29 Q-17 21 -20 2Z'
// A brush that tapers into foam. The vanishing lines and curled tips recur on
// the skin, the clouds and the lake. The paths are painted into cached artwork.
function scrollTip(c,x,y,r,angle,col,width=1.6){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/20,r/20)
 mark(c,'M-45 13 C-14 16 -24 -20 1 -20 C28 -20 27 17 4 17 C-13 17 -17 -7 0 -9 C13 -10 14 6 5 7 C-1 8 -4 3 -1 0',null,col,width*20/r)
 dot(c,-1,0,2.2,col);c.restore()
}
function gild(c,shape,w=1.6){
 const p=new Path2D(shape)
 stroke(c,p,'rgba(3,16,44,.68)',w+2.3)
 stroke(c,p,'#efb967',w)
 c.save();c.translate(0,-.55);stroke(c,p,'#fff1b4',w*.46);c.restore()
}
function inlay(c){
 // Three curling breakers rise from the ventral edge. Leave the band above
 // them open for the moving notes. Negative space separates the crests.
 mark(c,'M295 172 C436 125 478 255 589 151 C653 91 683 136 763 114 C807 107 861 92 936 59 Q883 115 790 163 L492 270 L302 218Z',
      linear(c,492,105,525,211,'#0c415c','#0a7f8f','#65d4c4','#145579'))
 for(const [x,y,k,a] of [[718,125,.73,-.33],[598,162,1,-.17],[454,173,.74,.08]]){
  c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
  mark(c,'M-183 25 C-100 40 -49 -32 -3 -30 Q19 -29 29 -11 C15 -18 8 -13 6 -7 Q18 -9 21 2 Q8 -5 0 5 C-6 38 102 -4 145 -22 C46 70 -78 66 -183 25Z',
   linear(c,0,-30,0,52,'#c5f9db','#3abec0','#12517d','#091e48'))
  for(let i=0;i<6;i++){
   const p=new Path2D();p.moveTo(-163+i*4,25+i*2)
   p.bezierCurveTo(-89,39+i*4,-48+i*6,-38+i*6,2,-26+i*3)
   stroke(c,p,rgb(ice,.32),1.3)
  }
  mark(c,'M-105 24 C-46 18 -8 -42 21 -18 C-9 -29 -37 21 -105 24Z','#eaffce')
  gild(c,'M-177 26 C-90 36 -55 -32 -3 -30 Q19 -29 29 -11 C15 -18 8 -13 6 -7 Q18 -9 21 2 Q8 -5 0 5 C-8 36 89 3 145 -22',1.75)
  scrollTip(c,-32,14,12,-.11,lemonGold,1.6)
  for(let i=0;i<11;i++)dot(c,30+i*4,-15-sin(i*.26)*7,2.1-i*.14,lemonGold)
  c.restore()
 }
 gild(c,'M500 197 C625 237 728 111 914 70 M510 200 C615 237 753 128 831 108')
 // The crown and the sweep back from the eye.
 mark(c,'M5 2 Q46 -22 144 -24 C237 -28 296 -60 442 -57 Q345 -56 280 -32 Q147 22 5 2Z',
  linear(c,45,-5,210,24,'#fed781','#3ca8a2','#115778'))
 gild(c,'M9 4 C194 16 242 -40 387 -47 M55 9 C192 25 239 -27 356 -35 M118 22 Q177 28 242 -2',1.8)
 for(let j=0;j<24;j++){
  const x=52+j*8,y=14+11*sin(j*.112)-j*.66
  dot(c,x,y,j%4===0?2.3:1,lemonGold)
 }
 mark(c,'M155 67 C232 79 233 29 294 32 C343 35 352 97 421 69 Q456 55 487 81 C444 63 415 134 348 110 Q302 87 279 88 Q207 88 155 67Z',
      linear(c,244,33,266,119,'#13768c','#0e355b','#081d42'))
 gild(c,'M161 68 C237 79 228 29 294 32 C342 35 348 96 421 69 Q455 56 479 76 M201 71 C247 68 243 40 292 41 C334 41 350 104 403 81',1.8)
 scrollTip(c,303,61,16,.33,lemonGold,1.9)
 scrollTip(c,422,94,19,.04,lemonGold,1.7)
 gild(c,'M293 108 C339 82 358 148 402 117 M305 110 C337 101 370 158 454 128 C492 113 516 120 553 137',1.6)
 for(let i=0;i<14;i++)dot(c,221+4*i,70-14*sin(i*.115),i%3?1.2:2.3,'#82e0ce')
 // A little compass above the eye.
 for(const [x,y,r] of [[168,0,7],[267,4,14],[367,-24,6]]){
  c.save();c.translate(x,y);c.rotate(-.22)
  ring(c,0,0,r,'#ffc878',1.35)
  mark(c,`M0 ${-r*1.7} L${r*.42} 0 L0 ${r*1.7} L${-r*.42} 0Z`,lemonGold)
  dot(c,0,0,r*.23,'#155f78');c.restore()
 }
}
// The body is parameterized from dorsal line to belly. All its markings share the swimming skeleton.
function skin(){
 rand=seed(718)
 const s=isMobile?1.05:1.62,ox=12,oy=78
 const c=paper(1036*s,334*s);c.scale(s,s);c.translate(ox,oy)
 const path=new Path2D(hideShape);mark(c,path,'#122634')
 const w=c.canvas.width,h=c.canvas.height,pic=c.getImageData(0,0,w,h),d=pic.data
 let dorsal=[],belly=[]
 for(let x=0;x<w;x++){
  let lo=h,hi=0
  for(let y=0;y<h;y++)if(d[4*(y*w+x)+3]){lo=min(y,lo);hi=max(y,hi)}
  if(lo>hi) continue
  dorsal[x]=lo/s-oy;belly[x]=hi/s-oy
  for(let y=lo;y<=hi;y++){
   let i=(y*w+x)*4,u=(y-lo)/max(1,hi-lo),X=x/s-ox,Y=y/s-oy
   let a=fract(X*.013,Y*.021,5), b=fract(X*.027+a*1.8,Y*.034,4)
   let ridge=exp(-u*17),foam=exp(-(1-u)*13)
   const light=clamp(1-u*2.6+b*.24),velvet=.5+.5*sin(X*.012+2+u*3)
   const tide=exp(-(((u-.22-a*.24-.055*cos(X*.024))/.12)**2))
   const m=(a*.42+b*.35+rand()*.28-.14)*(.52+light)
   const warm=exp(-((X-151)**2/90000+u*u*63))
   d[i]=7+velvet*10+light*6+ridge*76+foam*34+warm*146+tide*4+m*26
   d[i+1]=22+velvet*12+light*81+ridge*99+foam*96+warm*62+tide*29+m*54
   d[i+2]=53+velvet*25+light*56+ridge*40+foam*107+warm*9+tide*31+m*67
  }
 }
 c.putImageData(pic,0,0)
 function surfaceY(x,v){let i=floor((x+ox)*s);return mix(dorsal[i],belly[i],v)}
 c.save();c.clip(path)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<132;i++){
  let x=R(0,950),span=R(35,410),v=rand(),a=R(.01,.04),p=new Path2D()
  for(let j=0;j<60;j++){
   let X=x+span*j/60
   if(X>960)break
   p.lineTo(X,surfaceY(X,v+.085*sin(X*.008+v*7)+a*cos(X/52+i)))
  }
  stroke(c,p,rgb(pick([ice,skyBlue,lemon]),R(.027,.142)),R(.3,1.5))
 }
 // Sparse flecks of metal in dark lacquer, concentrated on the edges.
 for(let i=0;i<5700;i++){
  const x=R(0,963),u=i%4?rand()**3:rand(),y=surfaceY(x,u)
  const r=(.36+rand()**9*1.67)*R(.4,1.25)
  c.fillStyle=rgb(pick([ice,lemon,gold]),R(.13,.7));c.fillRect(x,y,r,r*.82)
 }
 c.globalCompositeOperation='source-over'
 inlay(c)
 for(let i=0;i<112;i++){
  const x=R(50,948),y=surfaceY(x,rand())
  if(i%8===0)star(c,x,y,R(2,5.7),lemon)
  else dot(c,x,y,R(.44,1.57),rgb(lemon,.86))
 }
 c.restore()
 // The long rorqual throat pleats
 c.save();c.clip(path)
 let throat=mark(c,throatShape,linear(c,56,57,42,207,'#d68449','#ffc170','#ffecb3','#94d5bf'))
 c.clip(throat)
 halo(c,43,104,219,'253,197,120',.7);halo(c,449,143,188,'0,19,43',.93)
 c.lineCap='round'
 for(let j=0;j<15;j++){
  const v=j/14,x=v*184+1,y=5+v*89
  const p=new Path2D()
  p.moveTo(x,y)
  p.bezierCurveTo(71+v*184,180-v*31,281+v*78,266-v*58-v*v*44,638+v*48,185-v*11)
  stroke(c,p,rgb('5,26,54',.84),4.1-j*.096)
  c.save();c.translate(.2,2.8);stroke(c,p,rgb('240,255,213',.89),1.32);c.restore()
 }
 for(let i=0;i<7300;i++){
  let x=R(0,585),y=R(25,224)
  c.fillStyle=rgb(pick([lemon,ice,'3,28,57']),R(.15,.59));c.fillRect(x,y,R(.55,1.74),R(.5,1.6))
 }
 halo(c,375,115,117,'0,14,35',.9);c.restore()
 let lip='M4 10 C61 15 142 104 265 103'
 mark(c,lip,null,'#06132a',6)
 mark(c,'M6 13 C62 18 144 109 256 106',null,'#ffc985',1.73)
 mark(c,'M4 7 C65 9 149 102 260 100',null,rgb(ice,.72),1.5)
 mark(c,'M47 26 C132 57 144 81 210 85',null,rgb(ice,.38),1.2)
 for(let j=0;j<140;j++){
  let x=R(9,210),y=surfaceY(x,R(.026,.1)),r=R(.44,2.17)
  dot(c,x,y,r,rgb('25,32,51',.89));dot(c,x-.3,y-r*.5,r*.68,rgb(pick([lemon,ice]),.7))
 }
 stroke(c,path,linear(c,0,-31,0,219,'#fff3b3','#ffe2a9','#71c8df','#c2fcff'),1.79)
 c.globalCompositeOperation='destination-out'
 c.fillStyle=linear(c,931,12,965,-17,'rgba(0,0,0,0)','#000')
 c.fillRect(896,-70,148,143)
 c.globalCompositeOperation='source-over'
 // Eye and folds of the cheek
 for(let j=0;j<6;j++){
  let p=new Path2D();p.moveTo(209+j*6,87-j*2);p.quadraticCurveTo(261,67-j,289+j*8,90)
  stroke(c,p,rgb(ice,.32-j*.035),1.1)
 }
 mark(c,'M251 107 Q266 74 303 100 Q280 132 251 107Z','#08152b',rgb(ice,.5),1.5)
 halo(c,278,100,42,gold,.54)
 mark(c,'M255 102 Q275 86 300 100 Q277 114 255 102Z','#ffdb82','#100f17',2)
 dot(c,276,100,7.8,'#ffb140');dot(c,276,100,5,'#130e19');dot(c,274,97,2.44,'#fffde7')
 mark(c,'M239 105 Q278 137 320 99 M263 89 Q286 78 309 100',null,rgb(lemon,.69),1.17)
 return {c:c.canvas,s,ox,oy}
}
function feather(tail=false){
 rand=seed(tail?543:779)
 let s=isMobile?1.05:1.6,x0=tail?863:-42,y0=tail?-203:-43
 let c=paper(425*s,300*s)
 c.scale(s,s);c.translate(-x0,-y0)
 let path=new Path2D(tail?flukeShape:finShape)
 let g=tail?linear(c,937,-174,985,0,'#ffe29f','#54c7b7','#116581','#0a254d','#135777'):linear(c,111,165,193,39,'#ffdc8c','#29b7b1','#0b436a','#081639','#12476a','#8fecd5')
 mark(c,path,g);c.save();c.clip(path)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<43;i++){
  let t=rand(),p=new Path2D(),q=R(0,1)
  if(tail){
   p.moveTo(952+t*33,21-q*24)
   if(i%2)p.bezierCurveTo(979+t*73,-85,944,-97-t*60,882,-190+q*15)
   else p.bezierCurveTo(1006+t*49,-79-t*4,1105,-57-t*103,1226,-155-q*29)
  }else{
   p.moveTo(-20,t*49-20);p.bezierCurveTo(97,18+t*132,188,33+137*t,362,227+q*9)
  }
  stroke(c,p,rgb(i%4===0?lemon:ice,R(.035,.31)),R(.28,1.7))
 }
 for(let i=0;i<1750;i++){
  let x=tail?R(873,1218):R(-24,360),y=tail?R(-184,0):x*.65+R(-71,62)
  let r=R(.45,1.56)+rand()**8*1.9
  c.fillStyle=rgb(pick([ice,lemon,gold,skyBlue]),R(.06,.68));c.fillRect(x,y,r,r)
  if(i%99===1)star(c,x,y,R(1,5.55),lemon)
 }
 c.globalCompositeOperation='source-over'
 if(tail){
  gild(c,'M973 20 C988 -69 900 -93 887 -184 C920 -120 997 -175 1020 -65 C1018 -5 1156 -71 1212 -151 M983 6 C992 -73 939 -71 908 -141 C936 -113 997 -139 1005 -87 M991 10 C1036 -117 1125 -78 1188 -132 Q1161 -98 1115 -91',2.3)
  scrollTip(c,978,-104,17,1.36,lemonGold,2)
  scrollTip(c,1081,-87,15,-.44,lemonGold,2)
  mark(c,'M1014 -10 Q1072 -62 1162 -88 Q1104 -53 1014 -10Z','#ffcf82')
  star(c,1041,-59,11,lemon)
 }else{
  gild(c,'M5 17 C136 164 221 104 358 223 C233 143 195 260 5 21 M23 0 C106 -2 148 122 252 140 M37 12 C119 45 111 118 211 132 M88 105 Q160 188 243 177',2.35)
  scrollTip(c,110,83,20,.92,lemonGold,2.1)
  scrollTip(c,194,157,15,.25,lemonGold,1.9)
  mark(c,'M32 64 Q170 191 293 203 Q168 197 32 64Z','#b4f1cd')
  for(let i=0;i<17;i++)dot(c,132+i*8,107+i*3.5+4*sin(i*.32),i%4===0?2.6:1.25,lemonGold)
  star(c,150,133,10,lemon);star(c,238,168,7,ice)
 }
 c.restore()
 stroke(c,path,tail?'#ffe09c':linear(c,0,0,207,194,'#154667','#82e5d5','#ffe4ab'),2.6)
 if(!tail){
  halo(c,0,9,52,'10,28,52',.92)
  for(let i=0;i<13;i++)mark(c,'M-18 '+(i*4-15)+' Q34 '+(-23+i*6)+' 75 '+(-12+i*7.4),null,rgb(ice,.19),1.1)
 }
 if(tail){
  // Clear a socket for the caudal peduncle
  c.globalCompositeOperation='destination-out'
  c.fillStyle=linear(c,979,-32,937,24,'rgba(0,0,0,0)','#000')
  c.fillRect(870,-83,161,181)
 }
 return {c:c.canvas,x0,y0,s}
}
const flipper=feather()
function skeleton(){
 let body=skin(),tail=feather(true),ox=12,oy=203,s=body.s,c=paper(1246*s,437*s)
 c.scale(s,s);c.translate(ox,oy)
 for(let part of [tail,body]){c.drawImage(part.c,part.x0??-part.ox,part.y0??-part.oy,part.c.width/part.s,part.c.height/part.s);dropCanvas(part.c)}
 return {c:c.canvas,s,ox,oy}
}
const body=skeleton()
function fin(c,x,y,angle,sx,sy){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)
 c.drawImage(flipper.c,flipper.x0,flipper.y0,flipper.c.width/flipper.s,flipper.c.height/flipper.s);c.restore()
}
function swim(c,x,y,size,angle,phase,voice=0,small=false){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 let roll=sin(phase*.88+.4),lunge=cos(phase)
 let bend=x=>{
  let a=clamp((x-340)/635),b=sin(phase-a*1.84)
  return a*a*b*56+a*12*lunge+max(x-975,0)*(.094*b-.107*cos(phase-1.84))
 }
 let yaw=1-.035*(1+sin(phase-.76))
 c.scale(yaw,1)
 if(!small)flukeCurrent(c,bend,phase,voice)
 c.save();c.globalAlpha*=.81
 fin(c,288,153,1.07+.16*roll,.473,.54+.082*lunge)
 c.restore()
 const {c:tex,s,ox,oy}=body
 let k=-ox
 while(k<1228){
  let edge=k<313?313:k>=975?1228:min(975,k+(small?62:19)),delta=edge-k,height=bend(k)
  c.save();c.transform(1,(bend(edge)-height)/delta,0,1,k,height)
  c.drawImage(tex,(k+ox)*s,0,(delta+.69)*s,tex.height,0,-oy,delta+.69,tex.height/s);c.restore()
  k=edge
 }
 fin(c,371,124,-.005+.163*sin(phase-.88),.916+.056*roll,.846+.092*lunge)
 c.globalCompositeOperation='lighter'
 halo(c,276,100,16+voice*37,gold,.1+voice*.32)
 if(!small)singingMarks(c,bend,phase,voice)
 c.restore()
}
