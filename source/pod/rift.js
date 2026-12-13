// Bass rift. A black sun encircled by sound waves, above a basalt organ.
const mint='110,255,212',orchid='255,95,202'
function* riftSky(S){
 rand=seed(88143)
 const [x,y,r]=S.place.light
 const ramp=grade([[-.55,3,2,23],[.08,13,7,49],[.48,59,18,105],[.76,186,44,143],[1,255,145,115]])
 const c=yield* skyField(.5,(a,b)=>{
  const s=fract(a/305,b/305,5),f=fract(a/97+6*s,b/127+s,5)
  const u=(b+60*s+20*f)/sea,p=ramp(u)
  const w=b-150-150*sin(a/370)+235*s+38*f
  const smoke=max(0,(.45+1.7*f+s)*exp(-w*w/39000))
  p[0]+=86*smoke+16*f;p[1]+=100*smoke;p[2]+=168*smoke+35*f
  return p
 })
 yield* starfield(S,c,14200,648,[mint,lemon,'237,198,255',ice])
 c.save();c.globalCompositeOperation='lighter'
 // Long interfering wave fronts in the upper atmosphere.
 for(let k=0;k<55;k++){
  c.beginPath()
  for(let j=left;j<left+sw;j+=6){
   const a=j*.0067+k*.023,b=.3+sin(j/211)*.55
   c.lineTo(j,280+sin(a)*102+cos(a*2.4+k*.037)*42+k*b-abs(j-x)*.09)
  }
  c.strokeStyle=rgb(k<27?mint:orchid,k%13?.085:.4);c.lineWidth=k%13?.85:1.7;c.stroke()
  if(k%12===0)yield
 }
 halo(c,x,y,r*3.6,mint,.42,r*.78)
 c.translate(x,y)
 for(let i=0;i<360;i++){
  const a=i*PI/180,k=.5+.5*sin(a*9+sin(a*4)*3)
  const h=(i%5?8:24)+R(3,16)+64*k**4,inner=r+34
  line(c,inner*cos(a),inner*sin(a),(inner+h)*cos(a),(inner+h)*sin(a),rgb(i%5?mint:lemon,.33+.38*k),i%5?1.6:2.6)
 }
 for(const [rad,alpha,w] of [[r+20,.57,1.5],[r+30,.8,1],[r+87,.25,1],[r,.31,30],[r,.4,12],[r,1,5]]){
  c.beginPath();c.arc(0,0,rad,0,TAU);c.strokeStyle=rgb(mint,alpha);c.lineWidth=w;c.stroke()
 }
 c.globalCompositeOperation='source-over'
 c.beginPath();c.arc(0,0,r-2,0,TAU)
 c.fillStyle=linear(c,0,-r,0,r,'#120937','#06061f','#331350');c.fill()
 c.clip()
 for(let k=0;k<28;k++){
  c.beginPath()
  for(let j=-r;j<=r;j+=2){
   const a=j/r
   c.lineTo(j,8+k*.6+sin(j*.035+k*.16)*sin(a*PI)*68*(1-a*a))
  }
  c.strokeStyle=rgb(k<14?mint:orchid,.24);c.lineWidth=1.3;c.stroke()
 }
 c.restore()
 return c.canvas
}
function* riftShore(S){
 rand=seed(58112)
 const c=shorePaper()
 S.pipes=[]
 for(let layer=0;layer<3;layer++){
  for(let x=left;x<left+sw;){
   const w=R(9,23)*(layer+1),crest=.5+.5*sin(x*.014+layer+sin(x*.008)*2)
   const edge=smooth(140,850,abs(x-670)),h=14+edge*R(75,260)+crest*R(20,115)+R(20,62)*(2-layer)
   const y=sea-h*(1-.24*layer),glint=x<690?mint:orchid
   const tint=['#6b2a87','#341858','#110c31'][layer]
   c.fillStyle=linear(c,x,y,x+w,y,tint,'#110f36',tint)
   c.fillRect(x,y,w+1,sea-y+3)
   const pts=[[x,y],[x+w*.52,y-w*.22],[x+w,y],[x+w*.53,y+w*.19]]
   c.beginPath();for(const [u,v] of pts)c.lineTo(u,v)
   c.closePath();c.fillStyle=rgb(glint,.35);c.fill()
   line(c,x+w*.53,y+w*.19,x+w*.53,sea,rgb(glint,.27),1)
   if(rand()<.58){
    line(c,x+3,y+2,x+3,y+h*.69,rgb(glint,.72),1.7)
    if(layer===2)S.pipes.push([x+3,y+2,glint])
   }
   x+=w
  }
  yield
 }
 return c.canvas
}
function riftBeat(c,S,hit,a,t){
 const [x,y,r]=S.place.light
 c.save();c.globalCompositeOperation='lighter'
 c.beginPath();c.arc(x,y,r+34+48*(1-hit),0,TAU);c.strokeStyle=rgb(mint,.66*hit*a);c.lineWidth=2.3;c.stroke()
 for(const [u,v,k] of S.pipes)halo(c,u,v,38,k,hit*a*(.47+.26*sin(t+u)),9)
 c.restore()
}
