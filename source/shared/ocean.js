// World coordinates keep the horizon anchored across aspect ratios.
let W=1600,H=1000,X=0,Y=0,S=1,D=253,scaleY=1,boatX=0,boatY=0
const rippleW=isMobile?512:1024,rippleH=isMobile?256:512
let ripple=paper(rippleW,rippleH),shade
let surfRect=null
function getSurfRect(){
 const r=surfRect&&surfRect.width>=1&&surfRect.height>=1?surfRect:surface.getBoundingClientRect()
 if(r.width>=1&&r.height>=1)surfRect=r
 return r
}
if(typeof addEventListener==='function'){
 addEventListener('resize',()=>{surfRect=null},{passive:true})
 addEventListener('orientationchange',()=>{surfRect=null},{passive:true})
}
function frame(){
 const f=surface.getBoundingClientRect()
 if(f.width<1||f.height<1)return
 surfRect=f
 let width=max(f.width,1),height=max(f.height,1)
 const maxPix=isMobile?1150000:3500000
 let s=isMobile?min(1.85,max(1,devicePixelRatio),sqrt(maxPix/(width*height))):min(2.5,max(devicePixelRatio,1520/width),2410/width,2048/height,sqrt(maxPix/(width*height)))
 let tw=Math.round(s*width),th=Math.round(s*height)
 const touching=typeof strokes!=='undefined'&&strokes.size>0
 if(touching&&surface.width>0&&surface.height>0&&abs(tw-surface.width)<surface.width*.2&&abs(th-surface.height)<surface.height*.2){
  tw=surface.width;th=surface.height
 }else if(surface.width!==tw||surface.height!==th){surface.width=tw;surface.height=th}
 const ar=tw/th
 W=clamp(1560*pow(ar/1.56,.46),900,2410)
 H=clamp(W/ar,914,1480)
 if(W/H<ar)W=min(2510,H*ar)
 else if(ar<.75)W=max(705,H*ar)
 S=tw/W;scaleY=th/H;X=800-W/2;Y=sea-H*.739
 D=Y+H-sea
 ctx.setTransform(S,0,0,scaleY,-X*S,-Y*scaleY)
 shade=linear(ctx,0,sea,0,sea+D,...water.shade.map(([at,r,g,b,a])=>[at,rgb(r+','+g+','+b,a)]))
}
const wake=[],grain=[],embers=[]
rand=seed(8216)
for(let i=0;i<1800;i++){
 let u=rand()**1.42
 shimmers.push([R(left,left+sw),u,R(0,TAU),R(.5,2.6),R(2.5,29),R(.17,.8)])
}
for(let i=0;i<260;i++)wake.push([R(-1,1)*rand(),rand(),R(0,7),R(1,11),R(0,TAU)])
for(let i=0;i<400;i++)grain.push([rand(),rand(),R(0,TAU),R(.42,1.4),R(.15,.8)])
for(let i=0;i<140;i++)embers.push([R(-1,1),rand(),R(0,TAU),R(.3,1.24)])
function luminousDisc(col){
 let c=paper(104,104);star(c,52,52,20,col);return c.canvas
}
const sprites=[luminousDisc(lemon),luminousDisc(ice),luminousDisc(gold)]
function curtain(warm){
 const cw=isMobile?710:1420,ch=isMobile?250:500,c=paper(cw,ch)
 if(isMobile)c.scale(.5,.5)
 for(let i=0;i<1420;i++){
  let k=i/1420,q=11*k+warm*6.2,u=sin(q+.56*sin(2*q))+.38*sin(2.29*q+.1)
  let y=360+u*55+37*sin(3.86*q)+15*sin(q*8+.9)
  let h=188+138*noise(i*.012,17)+70*sin(i/180)+sin(i*.83)*12
  let a=.89*noise(i*.013,9)*(.44+noise(i*.14,56))*(.74+noise(i*.8,18))
  let cl=warm?'234,99,196':'55,249,195'
  c.fillStyle=linear(c,i,y,i,y-h,rgb(cl,0),[.09,rgb(cl,a*.68)],[.17,rgb(cl,a*.54)],[.55,rgb(warm?'215,81,248':'63,192,243',a*.186)],rgb(ice,0))
  c.save();c.transform(1,0,.22,1,-.22*y,0);c.fillRect(i,y-h,1.63,h);c.restore()
 }
 return c.canvas
}
const ribbons=[curtain(0),curtain(1)]
function aurora(c,t,a){
 a*=nearest().place.hush??1
 if(!Number.isFinite(a)||a<.003)return
 a=clamp(a)
 c.save()
 try{
  c.globalCompositeOperation='source-atop'
  c.fillStyle=linear(c,0,Y,0,sea,rgb('14,0,47',.38*a),rgb('38,3,63',.57*a),rgb('5,33,84',.36*a))
  c.fillRect(X,Y,W,sea-Y)
  c.globalCompositeOperation='lighter'
  for(let j=0;j<3;j++){
   c.globalAlpha=(j===0?.57:j===1?.51:.32)*a
   let offset=cos(t*.14+j*5.2)*.16
   c.drawImage(ribbons[j%2],X-(.42+offset)*W,Y+H*(-.331+.18*j+sin(t*.23+j)*.049),W*1.89,H*.638)
  }
  c.globalAlpha=1
  halo(c,mx,my,mr*1.09,'255,199,128',.52*a)
  halo(c,670,619,572,'195,52,114',.29*a,166)
  c.globalCompositeOperation='source-over'
  if(coming||here.place.veiled)return
  c.beginPath();c.arc(mx,my,mr,0,TAU);c.clip()
  c.globalAlpha=.81
  c.drawImage(here.sky,left,top,sw,sh)
 }finally{
  c.restore()
 }
}
function sparkle(c,x,y,r,n=0){if(r>.1)c.drawImage(sprites[n],x-r*2.6,y-r*2.6,r*5.2,r*5.2)}
function ravens(c,t){
 for(let i=0;i<9;i++){
  let x=1028+i*36+sin(25*i)*43+cos(t*.094)*105, y=561+sin(i*3.46)*42-11*i+sin(t*.54+i)*7
  let f=2+4*sin(t*3+i*8)
  c.save();c.translate(x,y);c.scale(.58+(i%4)*.17,.52+(i%4)*.23);c.rotate(.21*sin(i+1))
  c.fillStyle='#132945';c.beginPath();c.moveTo(-12,-f);c.quadraticCurveTo(-3,-f-2,0,0);c.quadraticCurveTo(2,-f-3,11,-f-3);c.quadraticCurveTo(4,-f,0,3);c.quadraticCurveTo(-4,-f+1,-12,-f);c.fill();c.restore()
 }
}
function seaSurface(c,t){
 const foam=water.foam.map(Math.round)+'',{distant}=nearest()
 const h=Math.round((sea-Y)*scaleY),w=surface.width
 // Sample the complete sky including moving flukes before reflecting it into short wavelets.
 if(w>0&&h>0)ripple.drawImage(surface,0,0,w,h,0,0,rippleW,rippleH)
 c.fillStyle=`rgb(${water.base})`;c.fillRect(X,sea-1,W,D+4)
 c.save();c.globalAlpha=water.mirror;c.imageSmoothingEnabled=true
 const n=isMobile?min(60,Math.ceil(D*.42)):Math.ceil(D*min(scaleY,1.4))
 for(let i=0;i<=n;i++){
  let v=i/n,u=v*D,y=u+sea,k=.5+v*2.8
  let phase=u*1.21-t*2.7+4*sin(.21*u+t)+2.8*cos(u*.094-t*1.62)
  let a=sin(phase)*.7+.3*cos(u*2.27+t*1.58)
  let offset=k*7*(a+.47*cos(u*.89+t*1.26))
  let yd=(rippleH-2)-v*(rippleH-48)+18*k*(a+.5*sin(u*.18+t*1.8))*(rippleH/512)
  c.drawImage(ripple.canvas,0,clamp(yd,0,rippleH-2),rippleW,2,X-42+offset,y-1,W+84,D/n+1.44)
 }
 c.restore()
 c.fillStyle=shade;c.fillRect(X,sea-1,W,D+1)
 halo(c,mx,sea+6,345,water.glow.map(Math.round)+'',.45,67)
 c.globalCompositeOperation='lighter'
 for(let i=0,stepIdx=isMobile?3:1;i<shimmers.length;i+=stepIdx){
  const [x,v,p,z,l,a]=shimmers[i]
  if(x<X-72||x>X+W+25)continue
  let y=v*D+sea,z1=sin(p+t*z),z2=cos(p*2.63+t*1.41)
  let cl=(abs(x-mx)<70+v*124&&z2<.48)?lemon:foam
  let dw=(4+v*23)*z2,dx=x+dw
  c.fillStyle=rgb(cl,a*max(0,z1)*(.17+z*.046))
  c.fillRect(dx,y+z2*v*3,l*(v+.21)*(.92+z2*.49),z*(v+.24))
 }
 for(let i=0,wakeStep=isMobile?2:1;i<wake.length;i+=wakeStep){
  let [k,v,p,l,b]=wake[i]
  let x=mx+(.5+v)*k*145+7*sin(t+p),y=sea+v*(D*.83)
  let a=(1-v)*(.25+.68*sin(b+v*19+t*2+p)),len=l*(.8+1.61*v)
  if(a<=0)continue
  c.fillStyle=rgb(gold,a*.88);c.fillRect(x,y,len,1.31+v)
  if(a>.65)sparkle(c,x,y,3.2,2)
 }
 for(let i=0;i<distant.length;i+=2){
  let [x]=distant[i]
  if(x<X||x>X+W)continue
  c.fillStyle=rgb(gold,.46+.41*sin(i+t*1.36));c.fillRect(x,sea+(i%24)*(1+.3*sin(t*3+i)),2+i%6,1.35)
 }
 c.globalCompositeOperation='source-over'
}
function vessel(){
 let c=paper(500,430)
 c.scale(2.5,2.5);c.translate(100,150)
 let ink='#090e21'
 mark(c,'M-69 -12 Q2 -5 75 -18 L63 -6 Q51 7 28 9 L-41 9 Q-57 6 -69 -12Z',ink,'#151327',1.5)
 mark(c,'M-69 -12 Q-4 -3 75 -18 M-61 -6 Q-5 2 68 -12',null,'#cf7744',1.31)
 line(c,7,-10,6,-127,ink,2.4);line(c,6,-121,-54,-10,ink,.86);line(c,6,-126,65,-16,ink,.77)
 mark(c,'M2 -117 Q-53 -57 -51 -23 Q-15 -33 2 -22 Q-6 -62 2 -117Z',linear(c,-33,-104,2,-20,'#fee69b','#f6a652','#d44c24','#ffcf6e'),'#722929',1)
 mark(c,'M11 -109 Q50 -53 49 -30 L11 -21 Q16 -64 11 -109Z',linear(c,32,-31,12,-91,'#9d221c','#f75924','#ffd771'),'#9a3d20',1)
 for(let i=1;i<6;i++)mark(c,'M1 -116 Q'+(-53+i*7.7)+' -61 '+(-52+i*9)+' -25',null,'rgba(94,32,45,.32)',.86)
 // Twin curls and a guidestar sewn into the sail.
 mark(c,'M-43 -29 Q-38 -53 -1 -107 Q-5 -69 -2 -32 Q-19 -37 -43 -29Z',null,'#ffd57b',1.2)
 mark(c,'M-19 -76 Q-18 -58 -9 -55 Q-18 -52 -19 -38 Q-20 -52 -30 -55 Q-20 -58 -19 -76Z','#fff5bb')
 ring(c,-19,-55,8.8,'#fff4b8',1.05)
 mark(c,'M15 -32 Q23 -33 26 -39 C31 -50 17 -51 20 -43 C21 -40 25 -41 24 -44 M14 -28 Q30 -27 35 -41 Q39 -48 43 -40',null,'#ffdb87',1.2)
 mark(c,'M7 -125 Q-6 -132 -17 -125 T-41 -123 Q-24 -106 -10 -117 L6 -117Z','#da4028')
 mark(c,'M-50 -23 Q-13 -33 3 -22 L-51 -22',null,'#f8b356',1.4)
 mark(c,'M7 -10 L8 -22 L-22 -22 L-23 -10Z',ink)
 for(let i=-18;i<8;i+=7)c.fillStyle='#ffe18a',c.fillRect(i,-18,4.3,5)
 line(c,49,-14,49,-42,ink,1.3)
 line(c,41,-41,56,-41,ink,1.2)
 mark(c,'M26 -12 L27 -21 Q29 -28 33 -25 L38 -14Z',ink)
 dot(c,31,-28,3,ink)
 dot(c,49,-36,3.2,'#fffdd6')
 return c.canvas
}
const ship=vessel()
function sailing(c,t,a,vessel=ship,shown=1){
 const under=vessel!==ship
 const size=clamp(W/1610,.76,1.08),x=800-.089*W+sin(t*.119)*32,y=sea+D*.28+(under?-34+9*sin(t*.7):2*sin(t*1.63)),angle=.028*sin(t*1.25+.9)+.018*sin(t*2)
 boatX=x;boatY=y
 if(shown<.01)return
 c.save();c.translate(x,y);c.scale(size,size)
 c.save();c.rotate(angle);c.globalAlpha=shown;c.drawImage(vessel,-100,-150,200,172);c.restore()
 c.globalAlpha=.7
 for(let j=0,rStep=isMobile?4:2;j<(under?0:110);j+=rStep){
  let u=j/110,dy=3*j*.39
  c.globalAlpha=(.79-u*.77)*shown
  let dx=(3+26*u)*(sin(t*2.03+j)*.51+.6*cos(t*1.24+j*.41))
  c.drawImage(vessel,0,388-dy*2.5,500,5,-100+dx,10+j,200,isMobile?4.4:2.29)
 }
 c.globalAlpha=shown;c.globalCompositeOperation='lighter'
 halo(c,47,-36,38+22*a,gold,.86);halo(c,47,-36,11,lemon,.94);if(!under){halo(c,0,-55,100,gold,.19);halo(c,0,23,84,'255,116,32',.22,42)}
 for(let i=0,lStep=isMobile?2:1;i<(under?0:70);i+=lStep){
  let f=i/70
  c.fillStyle=rgb(gold,(1-f)*(.38+.31*cos(t*2+i*50)))
  c.fillRect(sin(i*7.8+t*1.56)*(28+20*f)+3,11+f*91,14-6*cos(i),1.46)
 }
 if(!under){
  // Wake in long, broken ellipses, brightest just beneath the lantern.
  for(let j=0;j<5;j++){
   const u=(j*.2+t*.115)%1,r=74+100*u
   c.beginPath()
   c.ellipse(5,8,r,4+15*u,0,-.08,PI+.2)
   c.strokeStyle=linear(c,-r,8,r,8,rgb(ice,0),rgb(lemon,(1-u)*.7),rgb(gold,.02))
   c.lineWidth=1+u;c.stroke()
  }
 }
 for(let i=0,eStep=isMobile?2:1;i<embers.length;i+=eStep){
  let [p,v,b,r]=embers[i]
  let u=(v+t*.074)%1,w=1-u
  let px=46+p*(16+146*u)+24*cos(t*.47+b)*u,py=-34-u*265
  if(r>.96)sparkle(c,px,py,w*3.7,2)
  else{c.fillStyle=rgb(lemon,w*.9);c.fillRect(px,py,w*2,w*2)}
 }
 c.restore()
}
function drift(c,t){
 c.globalCompositeOperation='lighter'
 for(let i=0,stepIdx=isMobile?3:1;i<grain.length;i+=stepIdx){
  const [u,v,a,b,z]=grain[i]
  let x=X+W*((u+t*.004*b)%1),y=Y+H*((v+1-(t*.012*z)%1)%1)+18*cos(a+t*b*.62)
  let f=clamp(.4+.58*sin(t*b+a))
  if(b>1.31){c.globalAlpha=f;sparkle(c,x,y,z*8.1,u>.5?2:1);c.globalAlpha=1}
  else {c.fillStyle=rgb(u>.56?lemon:ice,f*.9);c.fillRect(x,y,2.13*z,2.13*z)}
 }
 c.globalCompositeOperation='source-over'
}
