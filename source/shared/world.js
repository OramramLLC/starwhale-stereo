'use strict'
function nightSea(surface, options={}){
const PI = Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,floor,min,max,pow,exp,atan2,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t, clamp=(n,a=0,b=1)=>min(b,max(a,n))
function smooth(a,b,v){let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
function seed(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
let rand=seed(37567)
const R=(a=0,b=1)=>a+(b-a)*rand(), pick=a=>a[floor(a.length*rand())]
const paper=(w,h)=>{let c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c.getContext('2d')}
function stops(g,a){a.forEach((c,i)=>Array.isArray(c)?g.addColorStop(...c):g.addColorStop(i/(a.length-1),c));return g}
const linear=(c,x,y,X,Y,...colors)=>stops(c.createLinearGradient(x,y,X,Y),colors)
const rgb=(c,a)=>'rgba('+c+','+clamp(a)+')'
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function halo(c,x,y,r,color,a,ry=r){
 c.save();c.translate(x,y);c.scale(1,ry/r)
 let g=stops(c.createRadialGradient(0,0,0,0,0,r),[rgb(color,a),[.2,rgb(color,a*.59)],[.48,rgb(color,a*.23)],rgb(color,0)])
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function stroke(c,p,color,w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
function mark(c,p,f,s,w=1){if(typeof p==='string')p=new Path2D(p);if(f){c.fillStyle=f;c.fill(p)}if(s)stroke(c,p,s,w);return p}
function line(c,x,y,X,Y,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function ring(c,x,y,r,color,width=1){c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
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
 let moon=paper(550,550),mp=moon.createImageData(550,550),md=mp.data,n=0
 for(let j=0;j<550;j++){
  if(j%9===8)yield
  for(let i=0;i<550;i++){
   let x=i/275-1,y=j/275-1,r=sqrt(x*x+y*y)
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
function* heavens(S){
 const {stars}=S,[mx,my,mr]=S.place.light
 rand=seed(5414)
 let c=paper(sw,sh),small=paper(sw*.59,sh*.59),w=small.canvas.width,h=small.canvas.height
 const px=small.createImageData(w,h),d=px.data
 let idx=0
 for(let j=0;j<h;j++){
  if(j%4===3)yield
  const y=j*sh/h+top
  for(let i=0;i<w;i++){
   const x=i*sw/w+left,rad=(x-690)/1120
   const a=fract(x*.003+30,y*.003),b=fract(x*.007+a*2,y*.009+a*2),e=fract(x*.0053,y*.033+b*.7,5)
   const t=(y-68*rad*rad+86*b+32*a)/sea
   const dawn=smooth(.39,1.04,t),band=smooth(.72,.98,t), blue=smooth(-.25,.91,t)
   const path=y-540+sin((x+160)*.003)*84+(x-30)*.31+238*a+52*b
   const milky=exp(-path*path/35500)*(.93+1.8*a)*(.7+b*1.9)
   const veil=pow(max(.0, .53+a*1.6+b*1.5),2.3)*(.27+milky)
   const cloud=max(0,e*1.8+a*.6+b*.8+.36)*smooth(.5,.82,t)
   const radiance=exp(-((x-531)*(x-531)/251000+(y-654)*(y-654)/64600))
   const mottle=(rand()-.5)*5+e*3
   const warm=band*(.38+.6*radiance)+radiance*.7+cloud*.26
   const surf=blue*.85+veil*.17+milky*.48+cloud*.3
   const dusk=isLight?1.06:1
   d[idx++]=(4+surf*9+dawn*26+warm*146+veil*26+milky*8+mottle)*dusk
   d[idx++]=(9+surf*56+dawn*50+warm*58+veil*27+milky*14+mottle)*dusk
   d[idx++]=(30+surf*78+dawn*31+warm*12+veil*36+milky*24+mottle)*dusk
   d[idx++]=255
  }
 }
 small.putImageData(px,0,0);c.drawImage(small.canvas,0,0,sw,sh);c.translate(-left,-top)
 c.globalCompositeOperation='lighter'
 halo(c,1170,460,625,'0,117,140',.34,388)
 halo(c,523,572,710,'255,115,64',.12,263)
 for(let i=0;i<21800;i++){
  if(i%900===899)yield
  const x=R(left,left+sw),y=i<10900?R(top,sea):540-sin((x+160)*.003)*84-(x-30)*.31+R(-1,1)*R(18,410)
  if(y>650||y<top)continue
  const z=rand()**8,r=.35+z*1.5,a=R(.12,.77)*(1-smooth(410,655,y))*(.63+z)
  let cl=pick([ice,lemon,lemon,'219,231,255','179,222,255'])
  if(i%170===0){stars.push([x,y,R(1.9,6),cl,R(0,TAU)]);continue}
  if(z>.68&&rand()<.42){halo(c,x,y,r*4,cl,a*.42);dot(c,x,y,r*.54,rgb(cl,a))}
  else {c.fillStyle=rgb(cl,a);c.fillRect(x,y,r,r)}
 }
 for(let i=0;i<78;i++){
  let x=R(left,left+sw), y=R(552,742),l=R(16,165)
  halo(c,x,y,l,'255,154,93',R(.014,.077),R(1.3,10))
 }
 // A thin band of sunlit cirrus
 for(let i=0;i<350;i++){
  let y=R(532,724),x=R(left,1700),l=R(30,320)
  if(noise(x*.008,y*.09)<.53)continue
  c.fillStyle=linear(c,x,y,x+l,y,rgb(gold,0),rgb('255,181,132',R(.04,.17)),rgb(gold,0))
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.64,y-R(1,6),x+l,y+R(-4,2));c.fill()
 }
 c.globalCompositeOperation='source-over'
 halo(c,mx,my,620,'255,182,116',.38)
 halo(c,mx,my,mr*1.56,'255,211,137',.48)
 // Engraved brass limb
 c.save();c.translate(mx,my)
 for(let rr of [mr+15,mr+23,mr+48,mr+115])ring(c,0,0,rr,rgb(lemon,rr>mr+34?.23:.54),rr===mr+15?1.25:.82)
 for(let i=0;i<180;i++){
  let a=TAU*i/180,r=mr+23,l=i%15===0?25:i%5===0?10:3
  line(c,r*cos(a),r*sin(a),(r+l)*cos(a),(r+l)*sin(a),rgb(lemon,i%5===0?.75:.44),1)
  if(i%15===0){dot(c,(r+25)*cos(a),(r+25)*sin(a),2.4,'#ffdd91');ring(c,(r+25)*cos(a),(r+25)*sin(a),5,rgb(lemon,.6))}
 }
 star(c,0,-mr-48,13,lemon)
 c.restore()
 const moon=yield* moonFace()
 c.drawImage(moon,mx-mr,my-mr,mr*2,mr*2)
 ring(c,mx,my,mr,'#fff4cb',2.8)
 c.globalCompositeOperation='lighter'
 halo(c,mx-mr*.63,my-mr*.67,154,gold,.34)
 // Dust on the ecliptic
 for(let i=0;i<3600;i++){
  let a=R(0,TAU),p=mr+R(8,100)*R(.1,2)
  c.fillStyle=rgb(lemon,R(.08,.56));c.fillRect(mx+cos(a)*p,my+sin(a)*p,R(.4,1.8),R(.4,1.8))
 }
 c.globalCompositeOperation='source-over'
 return c.canvas
}
function* scenery(S){
 const {distant}=S
 rand=seed(198)
 const c=paper(sw,sh);c.translate(-left,-top)
 function pine(x,y,h,col){
  let dx=R(-.12,.12)*h
  line(c,x,y,x+dx,y-h,col,max(.35,h*.023))
  c.fillStyle=col;c.beginPath()
  for(let i=0;i<11;i++){
   let q=i/13,l=h*(.018+q*.161)*R(.68,1.28),a=x+dx*(1-q),b=y-h*(1-q)
   c.moveTo(a,b-h*.11);c.lineTo(a-l,b+l*.47);c.lineTo(a,b+l*.26);c.lineTo(a+l*R(.64,1.13),b+l*.64)
  }
  c.fill()
 }
 let ranges=[
  ['#504f77','#cc8f85',108,43,55,98],
  ['#254b68','#718397',131,52,29,40],
  ['#103854','#375b72',178,65,12,33],
  ['#092540','#1e435f',239,56,-8,75],
  ['#07162c','#0c253c',306,68,-45,91]]
 for(const [i,[co,hi,H,rough,base,s]] of ranges.entries()){
  yield
  let path=new Path2D();path.moveTo(left,sea+6)
  let hts=[]
  for(let x=left;x<=left+sw;x+=1){
   if(x%220===0)yield
   let ed=abs(x-748)/800
   let height=base+H*(.58+fract(x/202,s,5))*smooth(.16+i*.102,1.04,ed)+rough*fract(x/80,s+4,6)+R(0,i>2?4:1)
   if(i===0)height+=sin(x/72)*11+27*exp(-(((x-981)/150)**2))
   let y=sea-height
   hts.push(y);path.lineTo(x,y)
   if(i>=2&&rand()>.57&&height>4)pine(x,y+4,R(3,(i-1)**2*5)*(.35+.65*min(1,ed)),co)
  }
  path.lineTo(left+sw,sea+6);path.closePath()
  c.save();c.clip(path)
  c.fillStyle=linear(c,0,sea-H*.56,0,sea,co,hi);c.fillRect(left,sea-500,sw,506)
  for(let j=0;j<3900;j++){
   if(j%400===399)yield
   let x=floor(R(left,left+sw)),y=hts[x-left]+R(0,24),l=R(4,78),dr=x<570?-1:1
   let p=new Path2D();p.moveTo(x,y);p.lineTo(x+dr*l,y+l*.92);p.lineTo(x+dr*l*.32,y+l*.52)
   mark(c,p,rgb(j%2?'10,10,46':lemon,R(.006,.065)))
  }
  if(i===0)halo(c,571,699,488,'255,174,107',.62,156)
  c.restore()
  if(i===3){
   for(let j=0;j<14;j++){
    let x=pick([R(-100,341),R(1193,1695)]),y=R(718,744)
    for(let u=0;u<18;u++){
     let ax=x+R(-35,35),ay=y+R(-4,5)
     if(hts[floor(ax-left)]>ay-7)continue
     halo(c,ax,ay,7,gold,.34);dot(c,ax,ay,R(.45,1.7),rgb(lemon,.9))
     distant.push([ax,ay])
    }
   }
  }
 }
 return c.canvas
}
