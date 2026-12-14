'use strict'
function nightSea(surface, options={}){
const PI = Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,floor,min,max,pow,exp,atan2,hypot}=Math
const isMobile=typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||(typeof globalThis!=='undefined'&&globalThis.screen&&min(globalThis.screen.width||9999,globalThis.screen.height||9999)<=820))
const paintScale=isMobile?.55:1
const dropCanvas=cv=>{if(cv){cv.width=0;cv.height=0}}
const mix=(a,b,t)=>a+(b-a)*t, clamp=(n,a=0,b=1)=>Number.isFinite(n)?min(b,max(a,n)):n===Infinity?b:a
function smooth(a,b,v){
 if(!Number.isFinite(v))return v===Infinity?1:0
 if(!Number.isFinite(a)||!Number.isFinite(b)||a===b)return v<a?0:1
 let x=clamp((v-a)/(b-a));return x*x*(3-2*x)
}
function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
let rand=seed(37567)
const R=(a=0,b=1)=>a+(b-a)*rand(), pick=a=>a[floor(a.length*rand())]
const paper=(w,h)=>{let c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c.getContext('2d')}
function stops(g,a){a.forEach((c,i)=>Array.isArray(c)?g.addColorStop(...c):g.addColorStop(i/(a.length-1),c));return g}
const linear=(c,x,y,X,Y,...colors)=>stops(c.createLinearGradient(Number.isFinite(x)?x:0,Number.isFinite(y)?y:0,Number.isFinite(X)?X:0,Number.isFinite(Y)?Y:0),colors)
const rgb=(c,a)=>'rgba('+c+','+clamp(a)+')'
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
const haloSprites=new Map()
function haloSprite(color){
 let cv=haloSprites.get(color)
 if(cv)return cv
 const size=96,r=size/2,g=paper(size,size)
 g.fillStyle=stops(g.createRadialGradient(r,r,0,r,r,r),[rgb(color,1),[.2,rgb(color,.59)],[.48,rgb(color,.23)],rgb(color,0)])
 g.fillRect(0,0,size,size)
 cv=g.canvas
 haloSprites.set(color,cv)
 if(haloSprites.size>40){const old=haloSprites.keys().next().value;dropCanvas(haloSprites.get(old));haloSprites.delete(old)}
 return cv
}
function halo(c,x,y,r,color,a,ry=r){
 if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(r)||r<=.1||!Number.isFinite(ry)||ry<=.1||!Number.isFinite(a)||a<=.001)return
 const prev=c.globalAlpha
 c.globalAlpha=prev*clamp(a)
 c.drawImage(haloSprite(color),x-r,y-ry,r*2,ry*2)
 c.globalAlpha=prev
}
function stroke(c,p,color,w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
function mark(c,p,f,s,w=1){if(typeof p==='string')p=new Path2D(p);if(f){c.fillStyle=f;c.fill(p)}if(s)stroke(c,p,s,w);return p}
function line(c,x,y,X,Y,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function ring(c,x,y,r,color,width=1){c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
const lemonGold='#ffe2a1'
const gold='255,190,90', lemon='255,234,174',ice='109,236,255',skyBlue='57,171,247',seafoam='104,255,212'
function star(c,x,y,r,k=lemon,ratio=1.4){
 halo(c,x,y,r*2.6,k,.29)
 c.fillStyle=rgb(k,.99);c.beginPath();c.moveTo(x,y-r*ratio)
 c.quadraticCurveTo(x+r*.05,y-r*.08,x+r,y);c.quadraticCurveTo(x+r*.05,y+r*.08,x,y+r*ratio)
 c.quadraticCurveTo(x-r*.05,y+r*.08,x-r,y);c.quadraticCurveTo(x-r*.05,y-r*.08,x,y-r*ratio);c.fill()
 dot(c,x,y,r*.167,'#fffde4')
}
const randomGrid=Float32Array.from({length:512*512},()=>rand())
function noise(x,y){
 let i=floor(x),j=floor(y),u=x-i,v=y-j,n=(i+(j<<9))&262143
 u*=u*(3-2*u);v*=v*(3-2*v)
 return mix(mix(randomGrid[n],randomGrid[n+1&262143],u),mix(randomGrid[n+512&262143],randomGrid[n+513&262143],u),v)
}
function fract(x,y,n=6){
 let t=0,m=.55
 for(let i=0;i<n;i++){t+=(noise(x,y)-.5)*m;m*=.55;let a=x*1.74+y*1.08+30.1;y=y*1.74-x*1.08;x=a}
 return t
}
// The light in the sky, wherever the pod is. It glides when the place changes.
const sea=747
let mx=496,my=315,mr=191
const left=-480,top=-380,sw=2560,sh=sea-top+3
const ctx=surface.getContext('2d',{alpha:false})
const isLight=options.light===true
const shimmers=[]
// Painters are generators, so a new place can be painted a little at a time between frames.
let moonArt=null
function* moonFace(){
 if(moonArt)return moonArt
 const n0=isMobile?280:550,half=n0/2
 let moon=paper(n0,n0),mp=moon.createImageData(n0,n0),md=mp.data,n=0
 for(let j=0;j<n0;j++){
  if(j%9===8)yield
  for(let i=0;i<n0;i++){
   let x=i/half-1,y=j/half-1,r=sqrt(x*x+y*y)
   if(r>1){n+=4;continue}
   let m=fract(x*4,y*4,7),f=fract(x*8+2*m,y*7+m,6)
   let q=clamp(.32+y*.27+x*.22+(m+f*.66)*.63+(rand()-.5)*.089)
   let cr=clamp((.63*q+.55*smooth(.46,.60,q)+max(0,f)*.34)*.83)
   md[n++]=255-20*cr;md[n++]=250-cr*85;md[n++]=211-118*cr;md[n++]=255
  }
 }
 moon.putImageData(mp,0,0)
 return moonArt=moon.canvas
}
// Fine rays mark the twelve positions of the beat light. The longer leaves
// form a compass rose, with the old clock ring left clear for the moving star.
function sunburst(c,[x,y,r],color,alpha){
 c.save();c.translate(x,y);c.globalAlpha*=alpha
 const g=linear(c,0,-r,0,-r-130,rgb(color,.94),rgb(color,.18),rgb(color,0))
 for(let j=0;j<96;j++){
  const len=j%8===0?129:j%4===0?85:j%2===0?67:39
  const b=j%4===0?4:1.4
  mark(c,`M0 ${-r-5} l${-b} -29 L0 ${-r-len} L${b} ${-r-34} Z`,g)
  if(j%8===0){
   const v=-r-74
   mark(c,`M0 ${v-23} l6 23 -6 12 -6 -12Z`,null,rgb(color,.78),1.2)
   dot(c,0,v,3,rgb(color,.95));dot(c,0,v-32,2,rgb(color,.88))
   star(c,0,-r-48,j%24?5:10,color)
  }
  c.rotate(TAU/96)
 }
 c.restore()
}
// Swept banks of cloud, like the curled tips of the waves on the whale.
function cloudBank(c,x,y,k,h,colors,edge,alpha){
 c.save();c.translate(x,y);c.scale(k,h);c.globalAlpha*=alpha
 const hair='M-110 5 Q5 -81 120 -62 C200 -49 205 -163 313 -136 C373 -121 346 -57 443 -73 C527 -88 537 -2 629 -20 Q673 -30 743 4'
 const bank=mark(c,hair+' Q818 24 944 8 C693 84 98 84 -138 52Z',
  linear(c,0,-141,0,68,colors[0],colors[1],colors[2]),null)
 c.save();c.clip(bank)
 for(let i=0;i<22;i++){
  c.translate(0,3+i*.22)
  mark(c,hair,null,rgb(edge,i%5===0?.37:.14),i%5===0?1.45:.65)
 }
 c.restore()
 mark(c,hair,null,rgb(edge,.88),2)
 mark(c,'M25 -60 Q79 -85 130 -74 C193 -63 204 -179 311 -147 M400 -80 C512 -115 535 -4 607 -30 M534 17 C668 -39 752 56 928 8 M494 32 Q597 7 662 21',null,rgb(edge,.67),1.3)
 for(const [a,b,r] of [[285,-93,34],[452,-41,22],[166,-22,17]]){
  scrollTip(c,a,b,r,0,rgb(edge,.85),1.8)
  mark(c,`M${a-r*1.17} ${b} q${r} ${-r*2.42} ${r*2.45} 0`,null,rgb(edge,.36),.9)
 }
 c.restore()
}
function* heavens(S){
 const [mx,my,mr]=S.place.light
 rand=seed(5414)
 const dusk=grade([[-.55,5,9,32],[-.04,10,20,55],[.29,16,48,91],[.51,39,81,124],
  [.64,114,99,147],[.76,235,118,113],[.88,255,180,91],[1.03,255,237,155]])
 const c=yield* skyField(.59,(x,y)=>{
  const a=fract(x*.003+30,y*.003),b=fract(x*.006+a*2,y*.008+a*2),e=fract(x*.0053,y*.033+b*.7,4)
  const path=y-570+sin((x+160)*.003)*84+(x-30)*.31+214*a+52*b
  const milky=exp(-path*path/34000)*max(0,.84+1.5*a)*max(0,.68+b*1.9)
  const veil=pow(max(0,.53+a*1.6+b*1.5),2.3)*(.22+milky)
  const t=(y-76*((x-690)/930)**2+49*b+38*a+22*e)/sea
  const p=dusk(t),mist=(milky*.6+veil*.3)*(1-smooth(.37,.79,t))
  p[0]+=mist*22+e*9;p[1]+=mist*83+e*12;p[2]+=mist*95+e*15
  if(isLight)for(let i=0;i<3;i++)p[i]*=1.06
  return p
 })
 yield* starfield(S,c,12500,590,[ice,lemon,lemon,'219,231,255'],.82)
 halo(c,1070,180,500,'12,156,162',.15,330)
 halo(c,595,592,729,'255,140,76',.31,238)
 for(let i=0;i<165;i++){
  const y=R(455,704),x=R(left,1800),l=R(30,350)
  if(noise(x*.008,y*.09)<.5)continue
  c.fillStyle=linear(c,x,y,x+l,y,rgb(gold,0),rgb('255,192,141',R(.09,.46)),rgb(gold,0))
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.64,y-R(1,8),x+l,y+R(-5,2));c.fill()
 }
 halo(c,mx,my,585,'255,149,99',.42)
 halo(c,mx,my,mr*1.57,'255,190,96',.61)
 sunburst(c,S.place.light,lemon,.88)
 dial(c,S.place.light,lemon,1)
 for(const off of [7,15,77,118])ring(c,mx,my,mr+off,rgb(lemon,off>70?.22:.82),off===7?2:1)
 const moon=yield* moonFace()
 c.drawImage(moon,mx-mr,my-mr,mr*2,mr*2)
 ring(c,mx,my,mr,'#fff4cb',2.8)
 c.globalCompositeOperation='lighter'
 for(let i=0;i<1450;i++){
  const a=R(0,TAU),p=mr+R(8,121)*R(.1,2)
  c.fillStyle=rgb(lemon,R(.09,.64));c.fillRect(mx+cos(a)*p,my+sin(a)*p,R(.5,2.1),R(.5,1.9))
 }
 c.globalCompositeOperation='source-over'
 yield
 const blue=['#5d74a4','#52588c','rgba(81,53,106,0)'],plum=['#cc7193','#a25278','rgba(144,63,93,0)']
 cloudBank(c,-245,439,.76,1.06,blue,'255,199,151',.75)
 cloudBank(c,1790,395,-.95,.89,blue,'255,184,132',.73)
 cloudBank(c,1621,542,-.71,.69,plum,'255,197,120',.84)
 cloudBank(c,-91,511,.88,.48,plum,'255,220,148',.81)
 cloudBank(c,1850,234,-.77,.63,blue,'99,201,211',.45)
 return c.canvas
}
function* scenery(S){
 const c=shorePaper()
 rand=seed(198)
 // Cut the lit and shaded faces of the high peaks separately. Run the
 // hatching downhill on each face and let the valley fill with sunset.
 for(const [x,y,w] of [[413,656,255],[815,674,217],[1296,487,298],[1023,597,201],[1137,523,235],[222,544,235]]){
  yield
  const peak=new Path2D()
  peak.moveTo(x-w,sea+3)
  const incline=.65+.23*sin(x*.37)
  const crest=d=>{
   const slope=incline+.17*Math.sign(d)*cos(y*.19)
   const z=y+abs(d)*slope+smooth(0,36,abs(d))*(fract((x+d)/65,y)*79+fract(d/23,y)*17)
   return mix(z,max(sea+12,z),smooth(.57,1,abs(d)/w))
  }
  for(let d=-w;d<=w;d++)peak.lineTo(x+d,crest(d))
  peak.lineTo(x+w,sea+3);peak.closePath()
  c.save();c.clip(peak)
  mark(c,peak,linear(c,0,y,0,sea,'#634679','#c16a88','#ffb274'))
  const side=x<600?-1:1
  c.translate(x,y);c.scale(side,1)
  const face=new Path2D()
  face.moveTo(0,-4)
  for(let j=0;j<=255;j+=3)face.lineTo(-j*.25+fract(x+j/72,y)*min(j,97)+R(-3,3),j)
  face.lineTo(422,265);face.lineTo(422,-6)
  mark(c,face,linear(c,0,0,0,256,'#363a70','#754674','#e38179'))
  for(let i=0;i<400;i++){
   const d=R(-w,w),h=crest(side*d)-y+R(0,112),l=R(15,132)
   const xx=(d<0?-.74:.63)*l+R(-12,12)
   line(c,d,h,d+xx,h+l,rgb(i%3?'255,187,113':'29,24,72',R(.04,.19)),R(.35,1.7))
  }
  for(let i=0;i<340;i++){
   const d=R(-w,w),h=crest(side*d)-y,l=R(5,103)
   const xx=d<0?-l*.79:l*.72
   const p=new Path2D()
   p.moveTo(d,h);p.lineTo(d+xx,h+l);p.lineTo(d+xx*.33+R(-6,6),h+l*.42)
   mark(c,p,rgb(i%2?'58,28,75':'255,193,121',R(.06,.28)))
  }
  for(let j=0;j<160;j++){
   const d=R(-102,68),h=crest(side*d)-y,l=R(6,70)*clamp(1-abs(d)/112)
   const p=new Path2D()
   p.moveTo(d,h-3);p.lineTo(d+(d>0?.62:-.95)*l,h+l);p.lineTo(d+R(-7,4),h+4)
   mark(c,p,rgb(d<0?'255,221,144':'255,136,112',R(.29,.95)))
  }
  c.restore()
  stroke(c,peak,'#ffc285',1.25)
 }
 halo(c,656,701,598,'255,161,87',.84,111)
 const ranges=[
  ['#633765','#de7173',154,45],['#363566','#986181',190,18],
  ['#1b315b','#46577a',227,2],['#092144','#16506a',260,-23],['#05162e','#0b2c43',308,-47]]
 for(const [i,[co,hi,h,base]] of ranges.entries()){
  yield
  const hts=yield* ridge(c,{tall:h*.84,fill:[co,hi],strokes:1300,deep:28,long:95,light:'255,168,100',dark:'6,17,54',
   height:x=>{
    const edge=abs(x-710)/800
    return base+h*(.77+fract(x/245,60+i*7,4)*.68)*smooth(.04+i*.128,1.12,edge)+fract(x/105,25+i,5)*32+sin(x/64+i*2)*11
   }})
  if(i>=2){
   for(let x=left;x<left+sw;x+=R(1.7,4.5)){
    const y=hts[floor(x-left)]
    if(y>=sea-1)continue
    const H=R(.15,1)*(i-1)**2*8*min(1,(sea-y)/67),dx=R(-.105,.105)*H
    const p=new Path2D()
    for(let j=0;j<13;j++){
     const v=j/12,b=y+3-H*(1-v),a=x+dx*(1-v),l=H*(.02+.145*v)*R(.48,1.28)
     p.moveTo(a,b-.22*H);p.lineTo(a-l,b);p.lineTo(a,b-l*.33);p.lineTo(a+l,b+l*.2)
    }
    mark(c,p,co)
   }
  }
  if(i===3){
   // Lanterns in the fishing villages along the shore.
   for(const [x0,n] of [[291,15],[411,9],[1066,8],[1247,22],[1576,12]]){
    for(let j=0;j<n;j++){
     const x=x0+R(-63,63),y=sea-R(0,12)*(1-abs(x-x0)/70),k=R(.39,.91)
     c.save();c.translate(x,y);c.scale(k,k)
     mark(c,'M-9 5 V-9 L-12 -9 L-4 -17 H4 L11 -9 H8 V5Z','#0c2441')
     line(c,-11,-9,-4,-17,'#f89258',1.4)
     for(let f=-5;f<=5;f+=5)if(rand()>.23){
      halo(c,f,-5,11,gold,.62);c.fillStyle='#ffe087';c.fillRect(f,-7,2,4)
      S.distant.push([x+k*f,y-k*5])
     }
     c.restore()
    }
   }
   // A watch light on a wooded point.
   const bx=1343,by=hts[bx-left]+8
   c.save();c.translate(bx,by)
   mark(c,'M-89 54 L-55 23 L-31 16 L-20 4 L4 3 L29 -3 L59 20 L80 65Z',linear(c,0,2,0,59,'#0a223e','rgba(11,39,65,0)'))
   mark(c,'M0 -76 L-286 -60 L-283 -15 Z',linear(c,0,-76,-283,-34,rgb(lemon,.27),rgb(gold,0)))
   mark(c,'M-14 5 L-8 -68 H8 L14 5Z','#122343','#13213a')
   mark(c,'M-14 5 L-8 -68 H1 L-4 5Z',linear(c,0,-68,0,12,'#ffbf77','#9c5662','#162949'))
   mark(c,'M-14 -64 V-68 H-9 V-84 H-13 L0 -94 L13 -84 H9 V-68 H14 V-64Z','#071631')
   line(c,0,-101,0,-92,'#071631',1.7)
   c.fillStyle=lemonGold;c.fillRect(-7,-82,14,12);c.fillRect(-5,-50,3,7)
   halo(c,0,-76,69,gold,.72);halo(c,0,-76,113,lemon,.64,5)
   star(c,0,-76,9,lemon)
   c.restore()
  }
 }
 return c.canvas
}
