const hideShape='M2 3 C5 -9 31 -12 44 -14 Q55 -20 75 -20 Q98 -27 117 -25 Q150 -31 183 -29 C225 -31 269 -38 299 -48 Q318 -54 343 -51 C440 -63 561 -42 670 -7 C710 5 743 7 761 0 Q778 -7 799 -1 Q806 1 796 7 C784 14 788 21 801 24 C866 42 929 23 960 -13 L976 -35 L1006 -13 C974 48 941 81 868 104 C799 127 737 145 666 177 C569 219 447 239 317 218 C167 197 74 140 22 63 Q-2 33 2 3 Z'
const throatShape='M3 11 C30 11 63 36 105 58 C161 88 212 103 270 103 C306 110 309 140 341 147 C389 157 432 171 479 181 Q526 186 611 201 L580 259 L137 242 L-5 80 Z'
const flukeShape='M918 16 Q981 -12 955 -60 C933 -102 886 -132 884 -190 Q892 -182 913 -169 C946 -152 975 -158 1008 -126 Q1022 -110 1029 -89 Q1039 -107 1063 -118 C1114 -140 1161 -117 1215 -156 C1206 -128 1180 -93 1148 -78 C1116 -61 1086 -57 1057 -42 C1018 -23 1008 -9 980 25 L944 59'
const finShape='M-20 2 C-17 -23 42 -32 72 -16 C111 5 126 33 163 50 C213 75 232 112 268 145 C300 178 324 201 362 223 Q371 232 349 231 Q314 231 281 221 Q254 212 224 194 Q216 192 213 186 Q197 183 187 173 Q165 166 162 158 Q142 153 139 144 Q122 141 117 131 Q99 126 96 118 Q78 114 74 104 Q55 98 54 90 Q37 82 36 74 Q24 71 22 61 Q11 56 11 48 Q-3 38 -5 29 Q-17 21 -20 2Z'
// The body is parameterized from dorsal line to belly. All its markings share the swimming skeleton.
function skin(){
 rand=seed(718)
 const s=1.62,ox=12,oy=78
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
   let ridge=exp(-u*14),foam=exp(-(1-u)*14)
   let sky=pow(max(0,1-u*1.5),2),sheen=exp(-(((u-.21-b*.071)/.082)**2))
   let bloom=exp(-(((u-.47-a*.34-sin(X/66)*.12)/.21)**2))*smooth(170,570,X)
   let warm=exp(-((X-201)**2/93000+u*u*38)),m=(a*.67+b*.33)*(.75+sky)+rand()*.14
   let flank=exp(-((X-322)**2/11900+(Y-135)**2/6400))
   d[i]=5+sky*12+ridge*47+foam*46+warm*118+bloom*14+sheen*6+m*18
   d[i+1]=16+sky*50+ridge*89+foam*113+warm*68+bloom*55+sheen*16+m*61-flank*9
   d[i+2]=42+sky*70+ridge*65+foam*116+warm*11+bloom*81+sheen*18+m*85-flank*14
  }
 }
 c.putImageData(pic,0,0)
 function surfaceY(x,v){let i=floor((x+ox)*s);return mix(dorsal[i],belly[i],v)}
 c.save();c.clip(path)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<260;i++){
  let x=R(0,950),span=R(35,410),v=rand(),a=R(.01,.04),p=new Path2D()
  for(let j=0;j<60;j++){
   let X=x+span*j/60
   if(X>960)break
   p.lineTo(X,surfaceY(X,v+.085*sin(X*.008+v*7)+a*cos(X/52+i)))
  }
  stroke(c,p,rgb(pick([ice,skyBlue,lemon]),R(.027,.142)),R(.3,1.5))
 }
 // Cloud of dust following the lateral line
 for(let i=0;i<18200;i++){
  let x=R(0,963),v=rand(),f=R(-1,1)*rand()
  if(i%3===0)v=.42+.21*sin(x*.0103)+.31*f
  let y=surfaceY(x,v),cl=pick([ice,lemon,skyBlue,gold,ice]),br=rand()**7
  if(i%6===1&&x<360)y=surfaceY(x,R(.008,.14))
  let r=(.4+br*1.72)*R(.4,1.1)
  if(i%31===0)halo(c,x,y,8,cl,.22)
  c.fillStyle=rgb(cl,R(.095,.84));c.fillRect(x,y,r,r*.89)
 }
 for(let i=0;i<20;i++){
  let x=R(0,480),y=R(-30,136)
  mark(c,'M'+x+' '+y+'q-10 2 -2 -6t10 6',null,rgb(ice,.21),.9)
 }
 // The itinerant constellation
 let map=[[55,9],[97,27],[158,16],[226,46],[254,29],[314,55],[391,18],[456,29],[492,66],[572,77],[616,52],[683,60],[718,91],[776,69],[812,78],[904,57],[945,42]]
 map.forEach(([x,y],i)=>{
  if(i>0)line(c,...map[i-1],x,y,rgb(lemon,.53),.9)
  if([3,6,9,12,15].includes(i)){
   let dx=R(13,32),dy=i%2?-33:35
   line(c,x,y,x+dx,y+dy,rgb(lemon,.46),.9);star(c,x+dx,y+dy,3,gold)
  }
  star(c,x,y,[2,6,9,13].includes(i)?10:R(2,5),i%4===1?ice:lemon)
  if(i===6||i===13){ring(c,x,y,16,rgb(gold,.7),.93);ring(c,x,y,20,rgb(gold,.34),.64)}
 })
 for(let i=0;i<280;i++){
  let x=R(12,952),y=surfaceY(x,rand()),cl=pick([ice,gold,lemon])
  if(i%7===0)star(c,x,y,R(1.3,4.2),cl)
  else{halo(c,x,y,6,cl,.25);dot(c,x,y,R(.52,1.74),rgb(cl,.94))}
 }
 c.restore()
 // The long rorqual throat pleats
 c.save();c.clip(path)
 let throat=mark(c,throatShape,linear(c,56,57,42,207,'#183854','#406477','#7bbac2','#cbf3dd'))
 c.clip(throat)
 halo(c,43,104,219,'253,197,120',.7);halo(c,449,143,188,'0,19,43',.93)
 c.lineCap='round'
 for(let j=0;j<23;j++){
  const v=j/22,x=v*184+1,y=5+v*89
  const p=new Path2D()
  p.moveTo(x,y)
  p.bezierCurveTo(71+v*184,180-v*31,281+v*78,266-v*58-v*v*44,638+v*48,185-v*11)
  stroke(c,p,rgb('5,20,46',.75),5.1-j*.06)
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
 let s=1.6,x0=tail?863:-42,y0=tail?-203:-43
 let c=paper(425*s,300*s)
 c.scale(s,s);c.translate(-x0,-y0)
 let path=new Path2D(tail?flukeShape:finShape)
 let g=tail?linear(c,937,-174,985,0,'#98e4e7','#21618b','#092343','#081733','#235375'):linear(c,111,165,193,39,'#d1f5e0','#5697ac','#102948','#08162e','#1f537b','#a2e2e8')
 mark(c,path,g);c.save();c.clip(path)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<99;i++){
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
 for(let i=0;i<4800;i++){
  let x=tail?R(873,1218):R(-24,360),y=tail?R(-184,0):x*.65+R(-71,62)
  let r=R(.45,1.56)+rand()**8*1.9
  c.fillStyle=rgb(pick([ice,lemon,gold,skyBlue]),R(.06,.68));c.fillRect(x,y,r,r)
  if(i%99===1)star(c,x,y,R(1,5.55),lemon)
 }
 c.restore()
 stroke(c,path,tail?'#91dce0':linear(c,0,0,207,194,'#0d2744','#81dbe3','#ffe4ab'),2.2)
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
 for(let part of [tail,body])c.drawImage(part.c,part.x0??-part.ox,part.y0??-part.oy,part.c.width/part.s,part.c.height/part.s)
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
 halo(c,276,100,16+voice*48,gold,.18+voice*.67)
 star(c,391,18,8+voice*10,lemon);star(c,776,69+bend(776),6+voice*10,ice)
 if(!small){
  let d=(current-echoAt)
  if(d>0&&d<1.52){
   for(let i=0;i<35;i++){
    let X=274+d*760-i*7
    if(X<267||X>1050)continue
    let Y=68+cos((X-265)*.016)*28+bend(X)-max(0,X-827)*.55
    let q=(1-i/35)*clamp((1020-X)/150)
    sparkle(c,X,Y,12*q,0)
    sparkle(c,X,Y+21*sin(i*4.6),6*q,1)
   }
  }
  for(let j=0;j<18;j++){
   let X=44+(j*163)%887,Y=30+44*sin(X/158)+j%3*12+bend(X)
   let p=max(0,sin(phase*2.3-j*13.77))**8
   if(p>.12)star(c,X,Y,6*p,lemon)
  }
 }
 c.restore()
}
