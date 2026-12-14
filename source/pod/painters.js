// PAINTERS
// Everything here is drawn once per place, in generator steps, so a new place can be painted
// a few milliseconds at a time while the music plays on. The moving details follow each painter.
let sunX=496
const grade=stops=>{
 const out=[0,0,0]
 return t=>{
  let i=1
  while(i<stops.length-1&&t>stops[i][0])i++
  const a=stops[i-1],b=stops[i],u=smooth(0,1,(t-a[0])/(b[0]-a[0]))
  for(let k=0;k<3;k++)out[k]=mix(a[k+1],b[k+1],u)
  return out
 }
}
function* skyField(scale,colour){
 const c=paper(sw*paintScale,sh*paintScale),small=paper(sw*scale*paintScale,sh*scale*paintScale),w=small.canvas.width,h=small.canvas.height
 const px=small.createImageData(w,h),d=px.data
 let n=0
 for(let j=0;j<h;j++){
  if(j%3===2)yield
  const y=j*sh/h+top
  for(let i=0;i<w;i++){
   const p=colour(i*sw/w+left,y),grit=(rand()-.5)*4.5
   d[n++]=p[0]+grit;d[n++]=p[1]+grit;d[n++]=p[2]+grit;d[n++]=255
  }
 }
 small.putImageData(px,0,0)
 c.imageSmoothingQuality='high';c.drawImage(small.canvas,0,0,c.canvas.width,c.canvas.height);dropCanvas(small.canvas)
 c.scale(paintScale,paintScale);c.translate(-left,-top)
 return c
}
function* starfield(S,c,count,floorY,tints,strength=1){
 c.globalCompositeOperation='lighter'
 for(let i=0;i<count;i++){
  if(i%900===899)yield
  const x=R(left,left+sw),y=R(top,floorY),z=rand()**8,r=.35+z*1.5,a=R(.12,.8)*strength*(1-smooth(floorY-260,floorY,y))*(.63+z),cl=pick(tints)
  if(i%150===0){if(a>.1)S.stars.push([x,y,R(1.9,5.6),cl,R(0,TAU)]);continue}
  if(z>.68&&rand()<.45){halo(c,x,y,r*4,cl,a*.42);dot(c,x,y,r*.54,rgb(cl,a))}
  else{c.fillStyle=rgb(cl,a);c.fillRect(x,y,r,r)}
 }
 c.globalCompositeOperation='source-over'
}
function drawMoon(c,moon,[x,y,r],glow,tint=null){
 halo(c,x,y,r*3.4,glow,.34);halo(c,x,y,r*1.6,glow,.42)
 c.drawImage(moon,x-r,y-r,r*2,r*2)
 if(tint){c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.globalCompositeOperation='multiply';c.fillStyle=tint;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
 ring(c,x,y,r,rgb('255,250,228',.85),2)
}
// Fine marks around the light. They are the clock face the beat travels on.
function dial(c,[x,y,r],tint,a){
 ring(c,x,y,r+23,rgb(tint,.5*a),.9);ring(c,x,y,r+48,rgb(tint,.26*a),.8)
 for(let i=0;i<120;i++){
  const q=TAU*i/120,l=i%10===0?20:i%5===0?9:3
  line(c,x+(r+23)*cos(q),y+(r+23)*sin(q),x+(r+23+l)*cos(q),y+(r+23+l)*sin(q),rgb(tint,(i%5===0?.62:.32)*a),1)
  if(i%10===0)dot(c,x+(r+48)*cos(q),y+(r+48)*sin(q),1.9,rgb(tint,.85*a))
 }
}
// A line of hills. Strokes fall down the slopes, light ones and dark ones, away from the light.
function* ridge(c,o){
 const path=new Path2D(),hts=[]
 path.moveTo(left,sea+6)
 for(let x=left;x<=left+sw;x++){
  if(x%260===0)yield
  const y=sea-max(0,o.height(x));hts.push(y);path.lineTo(x,y)
 }
 path.lineTo(left+sw,sea+6);path.closePath()
 c.save();c.clip(path)
 c.fillStyle=linear(c,0,sea-o.tall,0,sea,...o.fill);c.fillRect(left,top,sw,sh+6)
 for(let j=0;j<o.strokes;j++){
  if(j%400===399)yield
  const x=floor(R(left,left+sw)),y=hts[x-left]+R(-1,o.deep??30),l=R(4,o.long??70),dr=x<sunX?-1:1,p=new Path2D()
  p.moveTo(x,y);p.lineTo(x+dr*l,y+l*.92);p.lineTo(x+dr*l*.3,y+l*.5)
  mark(c,p,j%2?rgb(o.dark,R(.02,o.darkest??.1)):rgb(o.light,R(.015,o.lightest??.1)))
 }
 c.restore()
 return hts
}
const shorePaper=()=>{const c=paper(sw*paintScale,sh*paintScale);c.scale(paintScale,paintScale);c.translate(-left,-top);return c}

// POLAR ICE
const polarSky=grade([[-.55,3,7,28],[0,5,18,50],[.34,8,48,82],[.62,20,96,122],[.82,76,158,168],[.95,166,204,204],[1.06,240,208,198]])
function* paintPolarSky(S){
 rand=seed(9114)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.003+30,y*.003,4),e=fract(x*.0042+a,y*.031+9,5),q=(x-690)/1120
  const t=(y-50*q*q+100*a)/sea,p=polarSky(t),cloud=max(0,e*1.9+a*.5+.12)*smooth(.35,.85,t)
  p[0]+=cloud*64;p[1]+=cloud*52;p[2]+=cloud*50
  return p
 })
 yield* starfield(S,c,15000,600,[ice,'219,231,255','190,255,236',lemon])
 // Curtains that never quite leave this sky
 c.globalCompositeOperation='lighter'
 for(const [n,x,y,w,h,a] of [[0,left-60,-250,1700,620,.5],[0,480,-330,1800,700,.42],[1,left,-300,2300,560,.24],[0,140,20,1900,420,.2]]){c.globalAlpha=a;c.drawImage(ribbons[n],x,y,w,h);yield}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'
 // Ice crystals in the air draw a wide ring and two false moons.
 for(let k=0;k<14;k++)ring(c,x0,y0,r*2.9+k*1.6,rgb(k<5?'255,214,196':'206,244,255',.085*(1-k/14)),2)
 for(const s of [-1,1]){halo(c,x0+s*r*3,y0,44,'226,246,255',.5,30);halo(c,x0+s*r*3,y0,100,'206,240,255',.2,9)}
 drawMoon(c,yield* moonFace(),light,'190,232,255','#bfe6ff')
 // The clock face grows dendrites like a six-sided ice crystal.
 c.save();c.translate(x0,y0)
 for(let j=0;j<6;j++){
  const rays='M0 -120 V-254 M-36 -190 L0 -161 L36 -190 M-26 -215 L0 -193 L26 -215 M-13 -230 L0 -218 L13 -230'
  mark(c,rays,null,rgb(ice,.14),7);mark(c,rays,null,rgb('215,255,249',.84),1.75)
  for(let s of [-1,1])star(c,s*36,-190,4,lemon)
  star(c,0,-254,8,ice)
  c.rotate(PI/3)
 }
 c.restore()
 dial(c,light,'214,244,255',.9)
 return c.canvas
}
function berg(c,x,w,h){
 const n=floor(R(5,8)),tops=Array.from({length:n+1},(_,i)=>{
  const u=i/n
  return [x-w/2+w*u+(i&&i<n?R(-.04,.04)*w:0),sea-h*(.16+.84*sin(PI*clamp(u*.86+.07))**.8*R(.55,1.05))]
 })
 const low=tops.map(([a],i)=>[a+(i-n/2)*w*.02,sea+5]),path=new Path2D()
 tops.forEach(p=>path.lineTo(...p));path.lineTo(...low.at(-1));path.lineTo(...low[0]);path.closePath()
 c.save();mark(c,path,linear(c,0,sea-h,0,sea,'#e8fbff','#9fd3e6','#3f8fb0'));c.clip(path)
 for(let i=0;i<n;i++){
  const a=tops[i],b=tops[i+1],mid=[mix(a[0],b[0],R(.2,.8)),mix(max(a[1],b[1]),sea,R(.25,.7))],p=new Path2D(),q=new Path2D()
  p.moveTo(...a);p.lineTo(...b);p.lineTo(...mid);p.closePath();mark(c,p,rgb(i%2?'255,255,255':'36,112,154',i%2?.5:.34))
  q.moveTo(...mid);q.lineTo(...b);q.lineTo(...low[i+1]);q.closePath();mark(c,q,rgb(i%2?'18,82,128':'176,236,246',.36))
 }
 for(let i=0;i<w*1.1;i++){
  const a=x+R(-.5,.5)*w,b=sea-rand()*h,l=R(4,26)
  line(c,a,b,a+R(-.5,.2)*l,b+l,rgb(pick(['255,255,255','20,92,140','150,240,255']),R(.05,.3)),R(.4,1.4))
 }
 for(let j=0;j<5;j++){
  const p=new Path2D()
  for(let a=x-w*.62;a<x+w*.62;a+=4){
   const b=sea-h*(.07+.026*j+.049*sin((a-x)*9/w+j*.72)+.13*((a-x)/w)**2)
   p.lineTo(a,b)
  }
  stroke(c,p,rgb('185,253,255',.46-j*.061),1.7)
 }
 c.fillStyle=linear(c,0,sea-26,0,sea+4,rgb('60,255,236',0),rgb('120,255,240',.55));c.fillRect(x-w,sea-26,w*2,30)
 c.restore();stroke(c,path,rgb('255,255,255',.55),1.1)
}
function* paintPolarShore(S){
 rand=seed(4021)
 const c=shorePaper(),peak=(x,k,s)=>abs(fract(x/k,s,4))
 yield* ridge(c,{height:x=>64+120*smooth(.1,1,abs(x-760)/900)+150*fract(x/170,40,5)+26*sin(x/91),tall:260,fill:['#b9d6e6','#86b4cc','#c9c3cf'],strokes:4600,light:'255,252,246',lightest:.34,dark:'38,92,138',darkest:.26,deep:60,long:60})
 yield* ridge(c,{height:x=>26+200*smooth(.34,1.15,abs(x-770)/860)+120*fract(x/120,71,6)+70*peak(x,60,5),tall:320,fill:['#dff2f8','#5d9cbc','#2f6f94'],strokes:5200,light:'255,255,255',lightest:.42,dark:'14,60,108',darkest:.3,deep:80,long:80})
 halo(c,sunX,sea-30,420,'255,226,210',.34,110)
 for(const [x,w,h] of [[-330,250,120],[-60,190,150],[170,230,92],[392,120,62],[1034,150,104],[1204,210,160],[1472,320,210],[1800,260,140]]){berg(c,x,w,h);yield}
 for(let i=0;i<60;i++){
  const x=R(left,left+sw),w=R(8,40)
  mark(c,`M${x} ${sea+2}l${w*.2} ${-R(2,8)}l${w*.5} ${-R(0,4)}l${w*.3} 9Z`,rgb('222,246,252',.8))
 }
 // One small camp, far off
 for(const [x,y] of [[944,737],[951,738],[962,736]]){halo(c,x,y,12,gold,.5);dot(c,x,y,1.5,rgb(lemon,.95));S.distant.push([x,y])}
 S.floes=[[.07,300],[.1,520],[.13,1000],[.19,180],[.24,1180],[.36,420],[.44,1090],[.5,80],[.56,900],[.66,560],[.75,1250],[.86,260],[.95,1000]].map(([v,x])=>
  ({v,x,w:(26+v*150)*R(.7,1.25),p:R(0,TAU),edge:Array.from({length:10},(_,k)=>[cos(TAU*k/10)*R(.78,1.05),sin(TAU*k/10)*R(.75,1.05)])}))
 S.snow=Array.from({length:190},()=>[rand(),rand(),R(.5,2.1),R(0,TAU),R(.5,1.5)])
 return c.canvas
}
function floes(c,S,t,a){
 for(const f of S.floes){
  const x=f.x+16*sin(t*.07+f.p),y=sea+f.v*D+sin(t*.9+f.p)*2*(1+f.v),h=f.w*(.13+.07*f.v),thick=3+f.v*9
  if(x+f.w<X||x-f.w>X+W)continue
  const shape=dy=>{const p=new Path2D();for(const [u,v] of f.edge)p.lineTo(x+u*f.w,y+v*h+dy);p.closePath();return p}
  c.globalAlpha=a*.3;mark(c,shape(thick*2.4),'#7ff5ee');c.globalAlpha=a*.95
  mark(c,shape(thick),'#3d8fb2');mark(c,shape(0),linear(c,x-f.w,y-h,x+f.w,y+h,'#f6fdff','#bfe2ee'))
 }
 c.globalAlpha=1
}
function snowfall(c,S,t,a){
 for(const [u,v,r,p,z] of S.snow){
  const x=X+W*(((u+t*.008*z+.012*sin(t*.5*z+p))%1+1)%1),y=Y+H*((v+t*.032*z)%1)
  dot(c,x,y,r,rgb('240,250,255',a*(.3+.28*z)))
 }
}

// LAGOON
const lagoonSky=grade([[-.55,12,9,46],[-.1,30,16,80],[.22,84,30,112],[.45,164,50,112],[.64,232,94,92],[.8,255,150,84],[.94,255,200,116],[1.06,255,228,160]])
function* paintLagoonSky(S){
 rand=seed(2207)
 const [x0,y0,r]=S.place.light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0024+3,y*.0034,4),b=fract(x*.0031+11+a,y*.0108+5,6),under=fract(x*.0031+11+a,(y+15)*.0108+5,4)
  const q=(x-x0)/1200,t=(y-34*q*q+46*a)/sea,p=lagoonSky(t)
  const near=exp(-((x-x0)**2/300000+(y-y0)**2/90000))
  const bank=.8*smooth(.02,.26,b+.16*sin(y*.011+x*.0012)-.06)*smooth(-.45,.2,t)*(1-.55*smooth(.86,1,t)),lit=clamp(.42+(b-under)*4.6+.35*near)
  p[0]=mix(p[0],mix(72,255,lit),bank)+near*40
  p[1]=mix(p[1],mix(30,mix(116,196,smooth(.2,.9,t)),lit),bank)+near*40
  p[2]=mix(p[2],mix(98,mix(150,118,smooth(.3,.9,t)),lit),bank)+near*14
  return p
 })
 yield* starfield(S,c,7000,330,[lemon,'255,222,240','219,231,255'],.85)
 halo(c,x0,y0,620,'255,190,110',.42);halo(c,x0,y0,r*1.5,'255,236,170',.6)
 c.save();c.beginPath();c.arc(x0,y0,r,0,TAU);c.clip()
 c.fillStyle=linear(c,0,y0-r,0,y0+r,'#fffbe2',[.4,'#ffe79a'],[.7,'#ffb45c'],'#ff6b57');c.fillRect(x0-r,y0-r,r*2,r*2)
 // Thin cloud crosses the sun's lower half.
 for(let i=0;i<46;i++){
  const v=R(.1,1),l=R(30,180)
  c.fillStyle=rgb(i%3?'214,66,92':'255,150,96',R(.1,.36));c.beginPath();c.ellipse(x0+R(-1,1)*r,y0+r*v,l,R(.7,4.4)*v,0,0,TAU);c.fill()
 }
 c.restore()
 sunburst(c,S.place.light,'255,247,188',.77)
 dial(c,S.place.light,'255,244,200',.8)
 const mango=['#f58579','#bf3565','rgba(109,23,93,0)']
 cloudBank(c,-245,356,.96,.75,mango,'255,201,134',.7)
 cloudBank(c,1756,331,-.87,.85,mango,'255,186,116',.76)
 cloudBank(c,1397,405,-.69,.33,mango,'255,213,135',.55)
 return c.canvas
}
function palm(c,x,y,h,lean,col,rim){
 const tx=x+lean*h,ty=y-h,p=new Path2D()
 p.moveTo(x-h*.026,y);p.quadraticCurveTo(x+lean*h*.2-h*.02,y-h*.6,tx,ty);p.quadraticCurveTo(x+lean*h*.2+h*.012,y-h*.6,x+h*.03,y);p.closePath();mark(c,p,col)
 for(let i=0;i<11;i++){
  const q=-PI*.98+PI*.96*i/10+R(-.12,.12),l=h*R(.34,.5),ex=tx+cos(q)*l,ey=ty+sin(q)*l*.5+l*R(.16,.42),kx=tx+cos(q)*l*.6,ky=ty+sin(q)*l*.82-l*.1
  const at=u=>[(1-u)**2*tx+2*u*(1-u)*kx+u*u*ex,(1-u)**2*ty+2*u*(1-u)*ky+u*u*ey]
  c.strokeStyle=col;c.lineWidth=max(.8,h*.011);c.beginPath();c.moveTo(tx,ty);c.quadraticCurveTo(kx,ky,ex,ey);c.stroke()
  c.lineWidth=max(.6,h*.0062);c.beginPath()
  for(let k=2;k<26;k++){
   const [a,b]=at(k/26),m=l*.25*sin(PI*min(1,k/26+.12))*R(.8,1.1)
   c.moveTo(a,b);c.lineTo(a+cos(q)*m*.34-m*.1,b+m);c.moveTo(a,b);c.lineTo(a+cos(q)*m*.5+m*.08,b+m*.62)
  }
  c.stroke()
  if(rim&&i%2)line(c,...at(.1),...at(.62),rgb(rim,.5),max(.5,h*.005))
 }
 for(let i=0;i<4;i++)dot(c,tx+R(-.03,.03)*h,ty+R(.005,.04)*h,h*.019,col)
}
function* paintLagoonShore(S){
 rand=seed(6630)
 const c=shorePaper(),ink='#1d0b30'
 const cone=x=>{const d=abs(x-1048);return d<22?236-d*.2:236*exp(-((d-22)/128))+10}
 const land=x=>250*smooth(.62,1.3,abs(x-742)/760)
 yield* ridge(c,{height:x=>18+64*smooth(.2,1,abs(x-700)/900)+74*fract(x/210,12,5),tall:130,fill:['#8f4a86','#d9768a','#ffb48c'],strokes:1800,light:'255,206,160',lightest:.14,dark:'74,24,86',darkest:.12})
 yield* ridge(c,{height:x=>cone(x)-8+22*fract(x/46,3,5)*smooth(8,60,cone(x)),tall:240,fill:['#51245f','#7d3568','#c0607a'],strokes:3600,light:'255,176,128',lightest:.2,dark:'36,10,58',darkest:.2,deep:70,long:66})
 halo(c,1048,sea-232,52,'255,120,60',.8,24)
 yield* ridge(c,{height:x=>land(x)-26+86*fract(x/104,33,6),tall:240,fill:['#2a1140','#45194f','#6d2a58'],strokes:3400,light:'255,150,110',lightest:.15,dark:'14,4,32',darkest:.26,deep:46})
 // A jungle edge along the dark headlands
 for(let i=0;i<900;i++){
  if(i%150===0)yield
  const x=rand()<.5?R(left,270):R(1230,left+sw),y=sea+3-max(0,land(x)-30)*rand()
  halo(c,x,y,R(7,20),'24,8,38',.7,R(5,14))
 }
 mark(c,'M392 752 Q430 728 484 733 Q520 724 560 752Z',linear(c,0,726,0,750,'#3a1846',ink))
 const palms=[[432,738,92,-.26],[462,734,124,.12],[500,735,84,.34],[1218,750,148,-.3],[1262,748,208,.1],[1312,746,170,.32],[1386,742,250,-.12],[1460,738,220,.24],[1570,734,270,.1],[1700,726,250,-.2],[246,748,160,.26],[196,746,224,-.1],[128,742,182,-.34],[40,738,262,.16],[-70,732,230,-.2],[-200,726,270,.12],[-330,720,250,-.2]]
 for(const [x,y,h,l] of palms){palm(c,x,y,h,l,ink,'255,160,112');yield}
 // Houses on stilts, with their lanterns lit
 for(const [x,k] of [[1128,1],[1172,.8],[330,1.05],[292,.8]]){
  c.save();c.translate(x,sea-3);c.scale(k,k)
  for(const l of [-19,-7,7,19])line(c,l,-18,l+sin(l)*1.4,6,ink,2)
  mark(c,'M-22 -18L-19 -38L19 -38L22 -18Z',ink);mark(c,'M-30 -34Q-9 -44 0 -64Q9 -44 30 -34L0 -38Z','#2c1138')
  for(const l of [-11,0,11]){c.fillStyle='#ffd98a';c.fillRect(l-3,-32,6,8)}
  c.restore();halo(c,x,sea-30*k,46*k,gold,.62)
  for(let i=0;i<7;i++)S.distant.push([x+R(-26,26),sea-6])
 }
 return c.canvas
}
function plume(c,S,t,a){
 for(let i=0;i<20;i++){
  const u=(i/20+t*.013)%1,x=1048+u*190+26*sin(u*7+i)+10*sin(t*.2+i),y=sea-236-u*210-10*sin(i*3)
  halo(c,x,y,18+u*74,u<.16?'255,138,92':'104,44,104',a*.36*sin(PI*min(1,u*1.2+.06)),13+u*44)
 }
}
function dolphins(c,S,t,a){
 const n=floor(t/11),u=(t-n*11)/1.7
 if(u>1.35)return
 for(let i=0;i<2;i++){
  const v=u-i*.2
  if(v<0||v>1)continue
  const dir=n%2?1:-1,x0=985+(n%3-1)*80,x=x0+dir*(v-.5)*210-i*dir*26,base=sea+D*.1,y=base+i*9-sin(PI*v)*74
  c.save();c.globalAlpha=a;c.translate(x,y);c.scale(dir*.9,.9);c.rotate(mix(-.95,.95,v))
  mark(c,'M-36 6Q-20 -12 8 -11Q10 -22 1 -27Q18 -24 21 -9Q34 -5 40 2L47 5Q40 8 33 7Q10 13 -14 9Q-28 8 -36 6L-50 16L-46 4L-54 -6Z','#2a1140')
  mark(c,'M-30 6Q4 12 34 6',null,rgb('255,190,150',.8),1.4);c.restore()
  const e=clamp(min(v,1-v)*5)
  for(let k=0;k<12;k++)dot(c,x+(k-6)*5,base-abs(sin(k*9))*18*(1-e),1.5,rgb('255,226,190',a*(1-e)))
 }
}

// HARBOR CITY
const citySky=grade([[-.55,3,5,22],[0,8,13,44],[.36,24,28,78],[.62,58,42,104],[.82,118,70,116],[.95,188,110,112],[1.06,236,160,110]])
function* paintCitySky(S){
 rand=seed(7741)
 const light=S.place.light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0022+8,y*.003,4),b=fract(x*.0034+a*1.5+21,y*.0098,6),t=(y+70*a)/sea,p=citySky(t)
  const k=smooth(.03,.36,b+a*.4)*smooth(-.5,.5,t),lamp=exp(-((x-light[0])**2+(y-light[1])**2)/52000)
  p[0]+=k*mix(20,66,smooth(.4,1,t))+k*lamp*90;p[1]+=k*mix(24,36,clamp(t))+k*lamp*88;p[2]+=k*mix(38,30,clamp(t))+k*lamp*84
  return p
 })
 yield* starfield(S,c,9000,500,['219,231,255',ice,lemon],.8)
 sunburst(c,light,'255,203,145',.72)
 drawMoon(c,yield* moonFace(),light,'226,226,255','#e8ecff');dial(c,light,'255,232,190',.85)
 return c.canvas
}
function* paintCityShore(S){
 rand=seed(1888)
 const c=shorePaper()
 S.twinkle=[];S.crowns=[];S.beacons=[]
 halo(c,760,sea,1100,'255,158,98',.44,230)
 const rows=[
  {tall:120,gap:[20,46],fill:['#4b3f77','#7d5684'],lit:.1},
  {tall:196,gap:[30,62],fill:['#20214f','#443566'],lit:.26},
  {tall:250,gap:[44,92],fill:['#0c1233','#1d1c46'],lit:.36}]
 for(const [k,L] of rows.entries()){
  const roof=L.fill[0],front=k===2
  for(let x=left;x<left+sw;){
   const w=R(...L.gap),edge=abs(x+w/2-742)/820,downtown=exp(-(((x-1010)/150)**2))+.8*exp(-(((x-300)/170)**2))
   const h=L.tall*(.3+.5*rand()**1.5+.45*downtown+(front?.5*smooth(.5,1.25,edge)-.2*(1-smooth(.2,.5,edge)):0)),y=sea-h
   if(front&&edge<.36&&rand()<.5){x+=w;continue}
   c.fillStyle=linear(c,0,y,0,sea,...L.fill);c.fillRect(x,y,w-1.5,h+4)
   // Roofs: steps, spires, domes and water tanks
   const kind=floor(R(0,5)),cx=x+w/2
   c.fillStyle=roof
   if(kind===0&&h>90)for(let i=1;i<4;i++)c.fillRect(x+w*.14*i,y-9*i,w*(1-.28*i)-1.5,10)
   else if(kind===1&&h>110){
    mark(c,`M${x+w*.22} ${y+1}L${cx} ${y-w*.95}L${x+w*.78} ${y+1}Z`,roof);line(c,cx,y-w*.8,cx,y-w*1.5,roof,1.5)
    if(k)S.beacons.push([cx,y-w*1.5,R(0,TAU)])
   }else if(kind===2){c.beginPath();c.ellipse(cx,y+1,w*.36,w*.3,0,PI,TAU);c.fill()}
   else if(kind===3&&front){c.fillRect(x+w*.2,y-13,w*.2,10);line(c,x+w*.22,y,x+w*.22,y-5,roof,1);line(c,x+w*.38,y,x+w*.38,y-5,roof,1)}
   else if(k)line(c,cx,y,cx,y-R(10,36),roof,1.2)
   if(k&&h>L.tall*.72){
    const tint=pick([gold,'255,120,170',ice,'190,150,255'])
    S.crowns.push([cx,y-4,w*.8,tint]);c.fillStyle=rgb(tint,.7);c.fillRect(x+3,y+3,w-7.5,1.7)
   }
   // A line of brass on each side and illuminated Art Deco crowns.
   if(front){
    const neon=kind%2?'255,161,112':'155,208,255'
    for(const a of [x+1,x+w-3])line(c,a,y,a,sea,rgb(neon,.45),1.25)
    if(kind===2){
     for(let j=0;j<3;j++){
      c.beginPath();c.ellipse(cx,y+1,w*(.36-.083*j),w*.3,0,PI,TAU)
      c.lineWidth=1.4;c.strokeStyle=rgb(neon,.78);c.stroke()
     }
     star(c,cx,y-w*.3,5,lemon)
    }
    if(kind===0&&h>90)for(let j=1;j<=3;j++){
     line(c,x+w*.14*j,y-j*9,x+w*(1-.14*j)-2,y-j*9,rgb(neon,.81),1.55)
    }
   }
   const sx=front?7:5.6,sy=front?9.5:7.4,ww=front?3.5:2.3,wh=front?4.8:3,mood=rand()
   for(let a=x+4;a<x+w-5;a+=sx)for(let b=y+9;b<sea-5;b+=sy){
    if(rand()>L.lit*(.65+mood*.7))continue
    const tint=rand()<.8?pick(['255,214,138','255,190,104','255,232,182']):pick(['150,220,255','255,150,190','190,255,226'])
    c.fillStyle=rgb(tint,R(.45,.96)*(k?1:.5));c.fillRect(a,b,ww,wh)
    if(k&&rand()<.035)S.twinkle.push([a,b,ww,wh,R(0,TAU),R(.2,1.1)])
   }
   x+=w
   if(rand()<.2)yield
  }
  if(!front)halo(c,760,sea,1200,k?'196,96,128':'255,150,110',.2,120)
  yield
 }
 // The bridge crosses to the far shore.
 const steel='#0a1030',deck=sea-44
 for(const x of [1264,1588]){
  c.fillStyle=steel
  for(const s of [-13,8])c.fillRect(x+s,sea-216,6,220)
  for(const y of [214,168,120,76])c.fillRect(x-13,sea-y,27,5)
  for(const s of [-11,11])line(c,x+s,sea-216,x+s,sea-15,rgb(gold,.71),1.9)
  star(c,x,sea-218,10,lemon)
  S.beacons.push([x,sea-219,0])
 }
 c.fillStyle=steel;c.fillRect(1120,deck,900,6)
 const cable=(x0,y0,x1,y1,sag)=>{
  let before=null
  for(let i=0;i<=40;i++){
   const u=i/40,x=mix(x0,x1,u),y=mix(y0,y1,u)+sag*4*u*(1-u)
   if(before){line(c,...before,x,y,steel,2.4);line(c,x,y,x,deck,rgb('16,22,60',.85),.8)}
   before=[x,y];halo(c,x,y,6,gold,.55);dot(c,x,y,1.25,'#ffeab8')
  }
 }
 cable(1120,deck-4,1264,sea-212,14);cable(1264,sea-212,1588,sea-212,146);cable(1588,sea-212,1860,deck-4,18)
 for(let x=1126;x<2010;x+=17){halo(c,x,deck-3,8,gold,.5);dot(c,x,deck-3,1.2,'#fff0c4');S.distant.push([x,deck])}
 c.fillStyle='#080d28';c.fillRect(left,sea-6,sw,10)
 for(let x=left+9;x<left+sw;x+=31){halo(c,x,sea-13,15,gold,.6);line(c,x,sea-13,x,sea-4,'#080d28',1.4);dot(c,x,sea-13,1.7,'#fff0c4');S.distant.push([x,sea-5])}
 return c.canvas
}
function cityLife(c,S,t,a){
 c.globalCompositeOperation='lighter'
 // Two searchlights, and windows where someone has just come home
 for(const [x,y,p] of [[1010,sea-150,0],[298,sea-140,2.4]]){
  const q=-PI/2+.5*sin(t*.16+p),l=760,w=.035
  c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q-w)*l,y+sin(q-w)*l);c.lineTo(x+cos(q+w)*l,y+sin(q+w)*l);c.closePath()
  c.fillStyle=linear(c,x,y,x+cos(q)*l,y+sin(q)*l,rgb('200,220,255',.2*a),rgb('200,220,255',0));c.fill()
 }
 for(const [x,y,w,h,p,z] of S.twinkle){const k=sin(t*z+p);if(k>.2){c.fillStyle=rgb('255,226,160',a*(k-.2));c.fillRect(x-.6,y-.6,w+1.2,h+1.2)}}
 for(const [x,y,p] of S.beacons){const k=max(0,sin(t*2.1+p))**6;if(k>.05){halo(c,x,y,13,'255,70,70',.9*k*a);dot(c,x,y,1.6,rgb('255,150,140',k*a))}}
 c.globalCompositeOperation='source-over'
}
// Rooftops take turns lighting up on the kick drum.
function cityBeat(c,S,hit,a,t){
 const step=downbeat===null?0:floor((t-downbeat)/(beat/2))
 S.crowns.forEach(([x,y,w,tint],i)=>{
  if(x<X-60||x>X+W+60)return
  const k=((i*7+step)%5===0?.8:.24)*hit
  if(k>.03)halo(c,x,y,w*1.7,tint,k*a,w*.8)
 })
}

// THE DEEP
const deepSky=grade([[-.55,120,226,226],[-.2,58,176,202],[.08,24,124,172],[.4,10,76,132],[.72,5,44,92],[1.06,4,28,66]])
function* paintDeepSky(S){
 rand=seed(5150)
 const [x0,y0,r]=S.place.light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0026+5,y*.0034+8,4),b=fract(x*.006+a*2,y*.0052+31,5)
  const q=(x-x0)/900,t=(y+120*a+120*q*q)/sea,p=deepSky(t),near=exp(-((x-x0)**2/210000+(y-y0)**2/120000))
  // Ripples on the underside of the surface
  const far=clamp((y-top)/520),net=1-min(1,abs(fract(x*.0066+b*1.4,y*.017+a*2+3,4))*11),web=.62*net*net*(1-smooth(.05,.9,far))
  p[0]+=near*66+web*92+b*18;p[1]+=near*84+web*88+b*30;p[2]+=near*64+web*62+b*36
  return p
 })
 c.globalCompositeOperation='lighter'
 for(let i=0;i<3400;i++){
  if(i%900===899)yield
  const x=R(left,left+sw),y=R(top,sea),z=rand()**5
  c.fillStyle=rgb(pick(['190,255,246',ice,'226,255,220']),R(.05,.3)*(.4+z));c.fillRect(x,y,.7+z*2,.7+z*2)
 }
 for(let i=0;i<34;i++)S.stars.push([R(left,left+sw),R(40,690),R(1.6,4),ice,R(0,TAU)])
 // The moon, seen from below
 halo(c,x0,y0,r*3.6,'190,255,240',.4);halo(c,x0,y0,r*1.5,'240,255,236',.75)
 c.globalCompositeOperation='source-over'
 const disc=new Path2D()
 for(let i=0;i<=80;i++){const q=TAU*i/80,k=r*(1+.022*sin(q*5+1)+.014*sin(q*9)+.008*sin(q*14+2));disc.lineTo(x0+cos(q)*k,y0+sin(q)*k*.93)}
 mark(c,disc,linear(c,0,y0-r,0,y0+r,'#c9fff4','#a9f7ec','#6fd6d6'))
 c.save();c.clip(disc)
 for(let i=0;i<44;i++){
  const v=R(-1,1),l=R(20,80)
  halo(c,x0+R(-.8,.8)*r,y0+v*r,l,i%2?'236,255,246':'48,160,180',R(.16,.42),R(2,7))
 }
 c.restore()
 dial(c,S.place.light,'220,255,240',.7)
 return c.canvas
}
function coral(c,x,y,l,q,w,col,depth=0){
 const a=x+cos(q)*l,b=y+sin(q)*l;line(c,x,y,a,b,col,w)
 if(depth>5||l<3){dot(c,a,b,w*.9,col);return}
 const n=rand()<.25?3:2
 for(let i=0;i<n;i++)coral(c,a,b,l*R(.66,.86),q+(i-(n-1)/2)*R(.5,.85)+R(-.14,.14),w*.72,col,depth+1)
}
function* paintDeepShore(S){
 rand=seed(8080)
 const c=shorePaper();c.lineCap='round'
 yield* ridge(c,{height:x=>70+130*smooth(.1,1,abs(x-760)/900)+150*fract(x/190,17,5),tall:260,fill:['#1c7196','#125a80','#0c4468'],strokes:1800,light:'150,255,236',lightest:.08,dark:'3,30,62',darkest:.1})
 // A drowned colonnade stands in the middle distance.
 const stone='#0d4a6c'
 for(const [x,h,broken] of [[918,120],[968,124],[1018,122],[1068,86,1],[1118,126],[1168,52,1],[378,112],[430,68,1],[328,116]]){
  c.fillStyle=linear(c,x-11,0,x+11,0,'#2d86a0',[.3,stone],'#083450');c.fillRect(x-10,sea-h,20,h+4)
  for(let i=-7;i<9;i+=4)line(c,x+i,sea-h+6,x+i,sea,rgb('3,32,58',.5),1)
  if(broken)mark(c,`M${x-11} ${sea-h+1}L${x-7} ${sea-h-9}L${x-1} ${sea-h-2}L${x+5} ${sea-h-12}L${x+11} ${sea-h+1}Z`,stone)
  else{c.fillStyle='#2a7f9a';c.fillRect(x-16,sea-h-8,32,9)}
 }
 for(const [x,w] of [[902,134],[312,84]]){
  c.fillStyle=linear(c,0,sea-146,0,sea-124,'#3a94aa',stone);c.fillRect(x,sea-142,w,17)
  mark(c,`M${x-6} ${sea-142}L${x+w*.5} ${sea-178}L${x+w+6} ${sea-142}Z`,'#125976',rgb(ice,.72),2.3)
  const cx=x+w*.5
  ring(c,cx,sea-156,11,'#74bfb8',1.4)
  star(c,cx,sea-156,9,lemon)
  for(let dx=7;dx<w;dx+=12)dot(c,x+dx,sea-134,2.1,rgb(lemon,.68))
 }
 halo(c,760,sea-10,900,'20,120,150',.36,150)
 yield* ridge(c,{height:x=>6+190*smooth(.46,1.2,abs(x-760)/830)+104*fract(x/96,52,6),tall:240,fill:['#0b3f63','#08304f','#06253f'],strokes:3000,light:'110,240,226',lightest:.12,dark:'1,14,34',darkest:.2,deep:60})
 const tints=['#e0607e','#f08a54','#8a5ad0','#2fb7a2','#d95fae','#e8b658']
 for(let i=0;i<64;i++){
  const x=rand()<.75?(rand()<.5?R(left,470):R(1090,left+sw)):R(480,1080),edge=clamp((abs(x-760)-240)/700)
  c.globalAlpha=R(.5,.9);coral(c,x,sea+4,R(7,13)+13*edge*rand(),-PI/2+R(-.25,.25),R(2,3.6)+2.5*edge,pick(tints));c.globalAlpha=1
  yield
 }
 for(let i=0;i<90;i++){const x=R(left,left+sw),r=R(5,20);halo(c,x,sea+2,r,pick(['60,190,180','150,90,190','220,110,120']),.5,r*.6)}
 // The floor takes the place of the water.
 const f=paper(sw*paintScale,420*paintScale);f.scale(paintScale,paintScale);rand=seed(31)
 f.fillStyle=linear(f,0,0,0,420,'#0c4a66',[.2,'#0a3a58'],[.5,'#072a47'],'#03142a');f.fillRect(0,0,sw,420)
 for(let i=0;i<2600;i++){
  if(i%500===499)yield
  const v=rand()**1.5,y=v*420,x=R(0,sw),l=R(16,120)*(.4+v*1.6)
  f.beginPath();f.moveTo(x,y);f.quadraticCurveTo(x+l*.5,y+R(-6,6)*(v+.2),x+l,y);f.strokeStyle=rgb(i%2?'120,220,214':'1,14,32',R(.04,.2));f.lineWidth=.5+v*3.4;f.stroke()
 }
 for(let i=0;i<44;i++){
  const v=rand(),y=20+v*380,x=R(0,sw),r=(4+v*17)*R(.6,1.2)
  f.fillStyle=rgb('1,12,28',.5);f.beginPath();f.ellipse(x+r*.4,y+r*.3,r*1.5,r*.42,0,0,TAU);f.fill()
  f.fillStyle=linear(f,x,y-r,x,y+r*.4,'#2b7d92','#0a3350');f.beginPath();f.ellipse(x,y,r*1.2,r*.8,R(-.2,.2),PI,TAU);f.fill()
 }
 for(let i=0;i<12;i++){
  const v=rand(),y=40+v*330,x=R(0,sw),r=5+v*11,p=new Path2D()
  for(let k=0;k<11;k++){const q=-PI/2+TAU*k/10,z=k%2?r*.42:r;p.lineTo(x+cos(q)*z,y+sin(q)*z*.5)}
  mark(f,p,pick(['#e58a5c','#d9688a','#e8b658']))
 }
 S.floor=f.canvas
 S.kelp=[-300,-230,-160,-90,-30,36,90,150,205,262,470,1096,1180,1236,1290,1352,1410,1480,1560,1640,1730,1820].map((x,i)=>({x:x+R(-14,14),h:R(150,330)*(abs(x-760)<340?.5:1),p:R(0,TAU),w:R(5,9),dark:i%3}))
 S.fish=Array.from({length:44},()=>[R(-1,1),R(-1,1),R(0,TAU),R(.6,1.25)])
 S.jelly=[[430,470,.8,0,'255,150,214'],[1040,420,1,2,'150,220,255'],[1250,300,.7,4,'200,160,255'],[210,330,.9,5,'150,255,226'],[700,560,.5,1,'255,190,150']]
 S.bubbles=Array.from({length:46},()=>[R(-1,1),rand(),R(1.4,5),R(0,TAU),floor(R(0,4))])
 return c.canvas
}
function godRays(c,S,t,a){
 const [x0]=S.place.light
 c.globalCompositeOperation='lighter'
 for(let i=0;i<9;i++){
  const q=(i-4)*.17+.045*sin(t*.11+i*2.1),w=26+20*sin(i*3.7),x=x0+(i-4)*46,l=sea-Y+40,k=a*(.1+.07*sin(t*.31+i*1.9))
  if(k<.01)continue
  c.beginPath();c.moveTo(x-w*.4,Y-20);c.lineTo(x+w*.4,Y-20);c.lineTo(x+sin(q)*l*1.25+w*2.4,Y+l);c.lineTo(x+sin(q)*l*1.25-w*2.4,Y+l);c.closePath()
  c.fillStyle=linear(c,0,Y,0,Y+l,rgb('190,255,240',k),rgb('90,220,230',0));c.fill()
 }
 c.globalCompositeOperation='source-over'
}
function reefLife(c,S,t,a){
 c.globalAlpha=a;c.lineCap='round'
 for(const k of S.kelp){
  if(k.x<X-90||k.x>X+W+90)continue
  const at=u=>[k.x+sin(t*.6+k.p+u*2.6)*u*u*34+sin(k.p)*u*26,sea+6-u*k.h],col=['#0b5a56','#0a4a52','#117064'][k.dark]
  c.strokeStyle=col;c.lineWidth=k.w*.5;c.beginPath()
  for(let i=0;i<=12;i++)c.lineTo(...at(i/12))
  c.stroke();c.fillStyle=col;c.beginPath()
  for(let i=1;i<13;i++){
   const u=i/13,[x,y]=at(u),s=i%2?1:-1,l=(1.1-u*.55)*k.w*4.4,d=3*sin(t*.8+k.p+i)
   c.moveTo(x,y);c.quadraticCurveTo(x+s*l*.5,y-l*.72+d,x+s*l,y-l*.5+d);c.quadraticCurveTo(x+s*l*.5,y+l*.06+d,x,y)
  }
  c.fill()
 }
 c.globalAlpha=1;c.lineCap='butt'
 // A shoal that turns together
 const cx=820+430*sin(t*.06),cy=545+50*sin(t*.11+1),dir=cos(t*.06)>0?1:-1
 for(const [u,v,p,z] of S.fish){
  const x=cx+u*150+12*sin(t*.9+p),y=cy+v*44*(1-abs(u)*.5)+6*sin(t*1.3+p*2),tail=3*sin(t*9+p)
  c.save();c.translate(x,y);c.scale(dir*z,z);c.beginPath();c.moveTo(9,0);c.quadraticCurveTo(0,-5,-8,0);c.lineTo(-14,-4+tail);c.lineTo(-13,4+tail);c.lineTo(-8,0);c.quadraticCurveTo(0,5,9,0)
  c.fillStyle=rgb(p>3?'190,250,246':'255,214,150',a*(.45+.3*sin(t*2+p)));c.fill();c.restore()
 }
}
function jellies(c,S,t,a,hit=0){
 c.globalCompositeOperation='lighter'
 for(const [x0,y0,z,p,tint] of S.jelly){
  const x=x0+30*sin(t*.13+p),y=y0+26*sin(t*.19+p*2),q=.5+.5*sin(t*1.5+p),r=26*z*(1+.13*q),h=24*z*(1.1-.2*q),sway=i=>sin(t*1.5+i+p)
  if(hit){halo(c,x,y,r*3.4,tint,.55*hit*a);continue}
  halo(c,x,y,r*2.6,tint,.24*a)
  c.fillStyle=linear(c,0,y-h,0,y+4,rgb(tint,.72*a),rgb(tint,.12*a))
  c.beginPath();c.ellipse(x,y,r,h,0,PI,TAU);c.quadraticCurveTo(x+r*.5,y+7*z,x,y+2);c.quadraticCurveTo(x-r*.5,y+7*z,x-r,y);c.fill()
  c.strokeStyle=rgb(tint,.72*a);c.lineWidth=1.2;c.beginPath()
  for(let j=1;j<4;j++){
   c.moveTo(x-r*j/4,y);c.ellipse(x,y,r*j/4,h,0,PI,TAU)
  }
  c.stroke()
  for(let j=-3;j<=3;j++)dot(c,x+r*j/3,y+1,1.65*z,rgb(lemon,a*.87))
  c.strokeStyle=rgb(tint,.45*a);c.lineWidth=1.2;c.beginPath()
  for(let i=0;i<7;i++){const u=(i-3)/3.4*r;c.moveTo(x+u,y+2);c.bezierCurveTo(x+u+8*sway(i),y+24*z,x+u*.7-8*sway(i-1),y+44*z,x+u*.8+7*sway(i-2),y+(58+i%3*13)*z)}
  c.stroke()
 }
 c.globalCompositeOperation='source-over'
}
function seabed(c,S,t,a){
 c.globalAlpha=a;c.drawImage(S.floor,left,sea-1,sw,D+4);c.globalAlpha=1
 c.globalCompositeOperation='lighter'
 // Light from the surface plays across the sand.
 for(let i=0;i<17;i++){
  const v=((i+.5)/17)**1.4,y=sea+v*D,p=new Path2D()
  for(let x=X-30;x<X+W+40;x+=26/(1.4-v)){
   const w=(5+v*15)*sin(x*(.052-.03*v)+i*2.2+t*.8)+(3+v*9)*sin(x*(.021+.01*v)-t*.55+i*4.1)
   p.lineTo(x+9*sin(t*.6+i),y+w)
  }
  stroke(c,p,rgb('140,255,236',a*(.06+.11*v*(1-v)+.035*sin(t+i*2))),1.2+v*3.2)
 }
 halo(c,mx,sea+D*.2,420,'150,255,236',.16*a,90)
 c.globalCompositeOperation='source-over'
 c.fillStyle=linear(c,0,sea,0,sea+D,rgb('4,30,60',0),rgb('2,10,28',.82*a));c.fillRect(X,sea,W,D+3)
}
function bubbles(c,S,t,a){
 for(const [u,v,r,p,k] of S.bubbles){
  const q=(v+t*(.035+.01*r))%1,from=[boatX-70,360,1140,980][k],x=from+u*20+14*sin(t*1.2+p)*q,y=mix(k?sea+D*.4:boatY,Y-20,q)
  ring(c,x,y,r*(.6+q*.7),rgb('214,255,250',a*.5*sin(PI*min(1,q*1.1+.04))),1);dot(c,x-r*.25,y-r*.3,r*.2,rgb('255,255,255',a*.6))
 }
}
function submersible(){
 const c=paper(500,430),edge='#4a1f1a';c.scale(2.5,2.5);c.translate(100,150)
 mark(c,'M-64 -22Q-78 -34 -84 -40L-86 4Q-78 -2 -64 -12Z','#a8562a',edge,1.4)
 mark(c,'M-66 -16C-60 -44 -18 -50 12 -48C52 -46 66 -32 66 -17C66 0 46 14 8 15C-24 16 -60 8 -66 -16Z',linear(c,0,-50,0,16,'#ffe08a','#f2a23c','#c4602c','#6a2a28'),edge,1.7)
 mark(c,'M-20 -47L-16 -66L18 -66L22 -47Z',linear(c,0,-66,0,-46,'#f4b04a','#b8562c'),edge,1.5)
 mark(c,'M2 -66L2 -84L14 -84',null,'#8a3d24',4);dot(c,15,-84,3.4,'#ffe9a8')
 for(const [x,r] of [[-34,8.5],[-6,9.5],[23,9.5]]){dot(c,x,-18,r+3,'#7a3626');dot(c,x,-18,r,'#fff0b0');dot(c,x-2,-20,r*.45,'#ffffff');ring(c,x,-18,r+3,'#ffd27a',1)}
 mark(c,'M-62 -9Q0 10 62 -9',null,rgb('255,236,170',.7),1.5);mark(c,'M-52 -33Q0 -50 50 -35',null,rgb('255,250,214',.75),1.6)
 for(let i=-52;i<60;i+=9)dot(c,i,-1-((i/60)**2)*5,1,'#5d2a22')
 mark(c,'M34 -42L44 -40L49 -32L40 -31Z','#7a3626');dot(c,49,-36,4.6,'#fffdd6')
 mark(c,'M-40 14L-46 22L40 22L34 13',null,'#7a3626',3)
 line(c,-88,-40,-88,6,'#ffcf7a',3)
 return c.canvas
}

// RINGED WORLD
const ringedSky=grade([[-.55,3,8,26],[-.05,7,24,44],[.3,12,58,74],[.56,38,108,104],[.76,122,150,108],[.92,226,184,112],[1.06,255,214,140]])
function* planet(){
 const n=520,c=paper(n,n),px=c.createImageData(n,n),d=px.data
 let k=0
 for(let j=0;j<n;j++){
  if(j%8===7)yield
  for(let i=0;i<n;i++,k+=4){
   const x=i/n*2-1,y=j/n*2-1,r=x*x+y*y
   if(r>1)continue
   const z=sqrt(1-r),v=y*.95+x*.3,u=atan2(x*.95-y*.3,z),w=fract(u*1.5+4,v*5+9,5)
   const s=v*6.4+w*1.15,band=.5+.5*sin(s*2.1+sin(s*.9)*1.6),storm=exp(-(((u+.5)/.26)**2+((v-.34)/.1)**2))
   const lit=clamp(.16+1.05*(x*-.5+y*-.45+z*.72)),rim=(1-z)**3
   d[k]=(mix(150,250,band)+storm*60+w*34)*lit+rim*60;d[k+1]=(mix(62,188,band)-storm*26+w*40)*lit+rim*96;d[k+2]=(mix(72,132,band)+w*34)*lit+rim*104
   d[k+3]=255*smooth(1,.985,r)
  }
 }
 c.putImageData(px,0,0);return c.canvas
}
function* paintRingedSky(S){
 rand=seed(3303)
 const light=S.place.light,[x0,y0,r]=light
 const c=yield* skyField(.5,(x,y)=>{
  const a=fract(x*.0025+14,y*.0028,5),b=fract(x*.0052+a*2.2,y*.0062+40+a,5),t=(y+96*a)/sea,p=ringedSky(t)
  const path=y-120-(x-300)*.28+170*a,rose=max(0,exp(-path*path/46000)*(.5+b*2.4)*(1-smooth(.6,1,t)))
  p[0]+=rose*150;p[1]+=rose*38+max(0,b)*20;p[2]+=rose*128
  return p
 })
 yield* starfield(S,c,19000,610,['255,214,246',lemon,ice,'219,231,255'])
 halo(c,x0,y0,r*3.3,'255,196,140',.34)
 const ball=yield* planet(),tilt=-.36
 const rings=front=>{
  c.save();c.translate(x0,y0);c.rotate(tilt)
  for(let q=1.3;q<2.25;q+=.0085){
   const v=noise(q*41,7)*noise(q*11,3)*2.1,gap=q>1.79&&q<1.86?.08:1
   c.beginPath();c.ellipse(0,0,r*q,r*q*.25,0,front?0:PI,front?PI:TAU)
   c.strokeStyle=rgb(v>.5?'255,232,190':'230,158,140',clamp(v*.9*gap+.05,0,.85));c.lineWidth=r*.0098;c.stroke()
  }
  c.restore()
 }
 // The small moons sit on graduated orbits around the gas giant.
 c.save();c.translate(x0,y0);c.rotate(tilt)
 for(const [radius,yScale] of [[415,.45],[590,.54],[789,.7]]){
  c.beginPath();c.ellipse(0,0,radius,radius*yScale,0,0,TAU)
  c.strokeStyle=rgb(lemon,.38);c.lineWidth=1.15;c.stroke()
  for(let j=0;j<96;j++){
   const angle=TAU*j/96,l=j%8?4:14
   const x=cos(angle)*radius,y=sin(angle)*radius*yScale
   line(c,x,y,x+l*cos(angle),y+l*sin(angle),rgb(lemon,.5),1.1)
   if(j%8===0)star(c,x,y,6,lemon)
  }
 }
 c.restore()
 rings(false);yield
 c.drawImage(ball,x0-r,y0-r,r*2,r*2);dropCanvas(ball)
 c.save();c.beginPath();c.arc(x0,y0,r,0,TAU);c.clip();c.translate(x0,y0-r*.1);c.rotate(tilt);c.beginPath();c.ellipse(0,0,r*1.7,r*.42,0,0,PI);c.lineWidth=r*.1;c.strokeStyle=rgb('60,16,40',.34);c.stroke();c.restore()
 rings(true)
 const moon=yield* moonFace()
 drawMoon(c,moon,[946,84,30],'255,220,200','#ffc9a0');drawMoon(c,moon,[1262,232,17],'190,240,255','#a8e8ff')
 dial(c,light,'255,232,196',.5)
 return c.canvas
}
function crystal(c,x,y,h,q,tint){
 const w=h*.17,tx=x+sin(q)*h,ty=y-cos(q)*h,nx=cos(q)*w,ny=sin(q)*w,sx=mix(x,tx,.78),sy=mix(y,ty,.78),p=new Path2D(),s=new Path2D()
 p.moveTo(x-nx,y-ny);p.lineTo(sx-nx,sy-ny);p.lineTo(tx,ty);p.lineTo(sx+nx,sy+ny);p.lineTo(x+nx,y+ny);p.closePath()
 mark(c,p,linear(c,x,y,tx,ty,rgb(tint,.25),rgb(tint,.75),'#ffffff'),rgb('255,255,255',.65),.9)
 s.moveTo(x,y);s.lineTo(sx-nx*.1,sy);s.lineTo(tx,ty);s.lineTo(sx+nx,sy+ny);s.lineTo(x+nx,y+ny);s.closePath();mark(c,s,rgb('20,10,50',.3))
}
function floatingRock(n){
 rand=seed(90+n)
 const c=paper(420,360);c.scale(2,2);c.translate(105,70)
 const path=new Path2D('M-74 2Q-40 -18 -4 -14Q42 -20 78 0Q58 24 34 40Q18 70 4 92Q-12 62 -34 42Q-60 26 -74 2Z')
 mark(c,path,linear(c,0,-16,0,90,'#6c7a62','#4b4a5c','#2c2144'));c.save();c.clip(path)
 for(let i=0;i<260;i++){const x=R(-76,78),y=R(-18,88),l=R(5,30);line(c,x,y,x+R(-8,3),y+l,rgb(i%2?'255,214,150':'16,8,40',R(.05,.26)),R(.5,2))}
 mark(c,'M-76 4Q-40 -14 -4 -8Q42 -14 80 2L80 -24L-76 -24Z',linear(c,0,-18,0,2,'#b8d88a','#4f8a6a'));c.restore()
 for(let i=0;i<5;i++)crystal(c,R(-46,48),-9,R(16,40),R(-.35,.35),pick(['120,255,226','255,130,220']))
 return c.canvas
}
function* paintRingedShore(S){
 rand=seed(6161)
 const c=shorePaper(),wide=x=>abs(x-742)/800
 const mesa=(x,k,s,lo,hi)=>{const v=fract(x/k,s,4);return lo+(hi-lo)*(smooth(-.04,.02,v)*.55+smooth(.1,.14,v)*.45)+14*fract(x/24,s,4)}
 yield* ridge(c,{height:x=>mesa(x,260,9,26,128)+40*smooth(.3,1,wide(x)),tall:180,fill:['#a8806c','#c89a78','#f0c48c'],strokes:2000,light:'255,240,190',lightest:.16,dark:'92,52,84',darkest:.14})
 halo(c,600,sea-20,700,'255,220,150',.4,130)
 // Wind-cut arches
 for(const [x,w,h] of [[1010,150,118],[318,118,92]]){
  const p=new Path2D(`M${x-w/2} ${sea+4}Q${x-w*.5} ${sea-h*.9} ${x-w*.12} ${sea-h}Q${x+w*.36} ${sea-h*1.06} ${x+w*.46} ${sea-h*.5}L${x+w*.55} ${sea+4}L${x+w*.3} ${sea+4}Q${x+w*.26} ${sea-h*.66} ${x+w*.02} ${sea-h*.68}Q${x-w*.22} ${sea-h*.64} ${x-w*.2} ${sea+4}Z`)
  mark(c,p,linear(c,0,sea-h,0,sea,'#8a5a62','#5c3a5a'));c.save();c.clip(p)
  for(let i=0;i<120;i++){const y=sea-rand()*h;line(c,x-w,y,x+w,y+R(-5,5),rgb(i%2?'255,214,160':'40,16,52',R(.04,.2)),R(.6,2.4))}
  c.restore()
  c.save();c.translate(x,sea);c.scale(w/150,h/118)
  mark(c,'M-53 0 Q-52 -97 -10 -100 Q48 -105 61 0 M-57 0 Q-54 -101 -11 -106 Q52 -111 66 0',null,rgb(lemon,.74),1.8)
  star(c,-2,-104,11,lemon)
  c.restore();yield
 }
 yield* ridge(c,{height:x=>mesa(x,150,44,-20,150)*smooth(.3,.7,wide(x))+120*smooth(.7,1.3,wide(x))-6,tall:280,fill:['#4a2f54','#3a2850','#241a40'],strokes:3400,light:'255,190,150',lightest:.16,dark:'10,4,28',darkest:.26,deep:80})
 S.glow=[]
 for(const [cx,n,s] of [[430,5,.7],[1120,7,.9],[1226,9,1.3],[1400,10,1.6],[1640,9,1.7],[232,8,1.2],[96,9,1.5],[-110,9,1.6],[-330,8,1.7]]){
  const tint=pick(['110,255,222','255,122,214','140,190,255'])
  halo(c,cx,sea-20*s,96*s,tint,.5,60*s)
  for(let i=0;i<n;i++)crystal(c,cx+(i-n/2)*10*s+R(-5,5),sea+3,R(24,74)*s*(1-.5*abs(i/n-.5)),(i/n-.5)*1.1+R(-.1,.1),tint)
  S.glow.push([cx,sea-26*s,96*s,tint])
  for(let i=0;i<9;i++)S.distant.push([cx+R(-34,34)*s,sea-8])
  yield
 }
 S.rocks=[[1126,470,.62,0],[1330,360,1,1],[250,430,.8,2],[60,300,1.1,0],[1560,480,.8,2],[802,638,.3,1]]
 S.stone=[]
 for(let n=0;n<3;n++){S.stone.push(floatingRock(n));yield}
 return c.canvas
}
function rocks(c,S,t,a){
 c.globalAlpha=a
 for(const [i,[x,y,z,n]] of S.rocks.entries())c.drawImage(S.stone[n],x-105*z,y-72*z+9*sin(t*.36+i*1.9),210*z,180*z)
 c.globalAlpha=1
}
