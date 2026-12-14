'use strict'
// Procedural zero-dependency app icon generator (SVG + RGBA PNG) for Whalesong PWA & mobile builds.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib')

const crcTable=Uint32Array.from({length:256},(_,n)=>{
 let c=n
 for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1)
 return c>>>0
})
function crc32(buf){
 let c=0xffffffff
 for(let i=0;i<buf.length;i++)c=crcTable[(c^buf[i])&255]^(c>>>8)
 return (c^0xffffffff)>>>0
}
function chunk(type,data){
 const len=Buffer.allocUnsafe(4),t=Buffer.from(type,'ascii'),crc=Buffer.allocUnsafe(4)
 len.writeUInt32BE(data.length,0)
 const body=Buffer.concat([t,data])
 crc.writeUInt32BE(crc32(body),0)
 return Buffer.concat([len,body,crc])
}
function encodePNG(width,height,rgba){
 const stride=width*4+1,raw=Buffer.allocUnsafe(stride*height)
 for(let y=0;y<height;y++){
  const row=y*stride
  raw[row]=0
  rgba.copy(raw,row+1,y*width*4,(y+1)*width*4)
 }
 const ihdr=Buffer.allocUnsafe(13)
 ihdr.writeUInt32BE(width,0);ihdr.writeUInt32BE(height,4)
 ihdr[8]=8;ihdr[9]=6;ihdr[10]=0;ihdr[11]=0;ihdr[12]=0
 const idat=zlib.deflateSync(raw,{level:9})
 return Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',ihdr),
  chunk('IDAT',idat),
  chunk('IEND',Buffer.alloc(0))
 ])
}

const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v
const mix=(a,b,t)=>a+(b-a)*t
const smooth=(e0,e1,x)=>{const t=clamp((x-e0)/(e1-e0));return t*t*(3-2*t)}

function renderIconRGBA(size,maskable=false,layer='full'){
 const data=Buffer.alloc(size*size*4)
 const isFg=layer==='foreground',isBg=layer==='background'
 const scale=isFg?0.62:maskable?0.74:1
 const ang=-31*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang)
 const pxWidth=1/size
 const aa=Math.max(1.2*pxWidth,0.0022)/scale
 // Satellite star from SVG viewBox (10,15) relative to (24,24)/48 => (-0.2917, -0.1875)
 const orbX=-14/48,orbY=-9/48
 // Tiny ambient background stars
 const bgStars=[[-0.36,-0.33,0.011,0.55],[0.35,-0.31,0.012,0.65],[0.34,0.33,0.010,0.5],[ -0.35,0.29,0.009,0.45]]
 for(let py=0;py<size;py++){
  for(let px=0;px<size;px++){
   let rSum=0,gSum=0,bSum=0,aSum=0
   for(let sy=0;sy<2;sy++){
    for(let sx=0;sx<2;sx++){
     const x=((px+(sx+0.5)*0.5)/size-0.5)/scale
     const y=((py+(sy+0.5)*0.5)/size-0.5)/scale
     const x0=(px+(sx+0.5)*0.5)/size-0.5,y0=(py+(sy+0.5)*0.5)/size-0.5
     const rad0=Math.hypot(x0,y0)
     const rad=Math.hypot(x,y)
     let r=0,g=0,b=0,a=1
     if(!isFg){
      // Deep night sky radial backdrop with soft seafoam/cobalt nebula glow
      const skyT=smooth(0.05,0.72,rad0)
      r=mix(14,2,skyT);g=mix(44,9,skyT);b=mix(88,27,skyT)
      const aurora=Math.exp(-rad*rad*7.2)*0.45
      r+=aurora*46;g+=aurora*118;b+=aurora*175
     }
     if(!isBg){
      // Background pinprick stars
      if(!isFg&&(!maskable||rad0<0.43)){
       for(const [bx,by,br,ba] of bgStars){
        const d=Math.hypot(x-bx,y-by)
        const sGlow=Math.exp(-d*d/(br*br*9))*ba*0.4
        const sCore=1-smooth(br*0.5,br*1.2,d)
        r+=sGlow*255+sCore*255*ba;g+=sGlow*240+sCore*244*ba;b+=sGlow*195+sCore*220*ba
       }
      }

      // Subtle warm celestial glow behind emblem
      const halo=Math.exp(-rad*rad*14)*0.32
      if(!isFg){r+=halo*255;g+=halo*208;b+=halo*128}

      // 1) Central golden ring (SVG r=15/48 = 0.3125)
      const dRing=Math.abs(rad-0.3125)-0.014
      const ringA=1-smooth(-aa,aa,dRing)

      // 2) Tilted orbit ellipse (SVG rx=23/48 = 0.479, ry=7/48 = 0.1458, rotated -31 deg)
      const ex=ca*x+sa*y,ey=-sa*x+ca*y
      const rx=0.4792*0.92,ry=0.1458*0.92
      const eNorm=Math.hypot(ex/rx,ey/ry)
      const eGrad=Math.hypot(ex/(rx*rx),ey/(ry*ry))||1
      const dEllipse=Math.abs(eNorm-1)/eGrad-0.013
      const ellA=1-smooth(-aa,aa,dEllipse)

      // 3) Four-point star crest (matches M24 1 Q25 21 35 24 Q25 25 24 47 Q23 26 13 24 Q23 21 24 1)
      const ux=Math.abs(x)/0.229,uy=Math.abs(y)/0.455
      const starField=Math.pow(ux+1e-4,0.52)+Math.pow(uy+1e-4,0.52)-1
      const starA=1-smooth(-aa*2.4,aa*2.4,starField*0.18)

      // 4) Orbiting moon/star dot
      const dOrb=Math.hypot(x-orbX,y-orbY)-0.036
      const orbA=1-smooth(-aa,aa,dOrb)

      if(isFg){
       const glowA=Math.exp(-rad*rad*14)*0.28
       a=clamp(Math.max(ringA*0.95,ellA*0.95,orbA,starA,glowA),0,1)
       if(a>0){
        r=255;g=218;b=144
        const strokeA=Math.max(ringA,ellA)
        if(strokeA>0){r=mix(r,255,strokeA);g=mix(g,220,strokeA);b=mix(b,149,strokeA)}
        if(orbA>0){r=mix(r,255,orbA);g=mix(g,232,orbA);b=mix(b,174,orbA)}
        if(starA>0){
         const core=Math.exp(-rad*rad*34)
         r=mix(r,255,starA);g=mix(g,mix(226,252,core),starA);b=mix(b,mix(160,235,core),starA)
        }
       }
      }else{
       // Composite gold (#ffdc95) & warm ivory (#fff5db) emblem
       const strokeA=Math.max(ringA,ellA)
       if(strokeA>0){
        r=mix(r,255,strokeA*0.94);g=mix(g,220,strokeA*0.94);b=mix(b,149,strokeA*0.94)
       }
       if(orbA>0){
        r=mix(r,255,orbA);g=mix(g,232,orbA);b=mix(b,174,orbA)
       }
       if(starA>0){
        const core=Math.exp(-rad*rad*34)
        r=mix(r,255,starA);g=mix(g,mix(226,252,core),starA);b=mix(b,mix(160,235,core),starA)
       }
      }
     }

     rSum+=r;gSum+=g;bSum+=b;aSum+=a
    }
   }
   const i=(py*size+px)*4
   data[i]=clamp(Math.round(rSum*0.25),0,255)
   data[i+1]=clamp(Math.round(gSum*0.25),0,255)
   data[i+2]=clamp(Math.round(bSum*0.25),0,255)
   data[i+3]=isFg?clamp(Math.round(aSum*0.25*255),0,255):255
  }
 }
 return data
}

function renderSplashRGBA(size){
 const data=Buffer.alloc(size*size*4)
 const scale=0.22
 const ang=-31*Math.PI/180,ca=Math.cos(ang),sa=Math.sin(ang)
 const aa=Math.max(1.2/size,0.0018)/scale
 const orbX=-14/48,orbY=-9/48
 for(let py=0;py<size;py++){
  const y0=(py+0.5)/size-0.5
  const nearY=Math.abs(y0)<=0.16
  for(let px=0;px<size;px++){
   const x0=(px+0.5)/size-0.5
   const rad0=Math.hypot(x0,y0)
   const i=(py*size+px)*4
   if(!nearY||Math.abs(x0)>0.16){
    const skyT=smooth(0.04,0.68,rad0)
    data[i]=clamp(Math.round(mix(12,2,skyT)),0,255)
    data[i+1]=clamp(Math.round(mix(38,9,skyT)),0,255)
    data[i+2]=clamp(Math.round(mix(78,27,skyT)),0,255)
    data[i+3]=255
    continue
   }
   let rSum=0,gSum=0,bSum=0
   for(let sy=0;sy<2;sy++){
    for(let sx=0;sx<2;sx++){
     const sx0=(px+(sx+0.5)*0.5)/size-0.5,sy0=(py+(sy+0.5)*0.5)/size-0.5
     const srad0=Math.hypot(sx0,sy0)
     const skyT=smooth(0.04,0.68,srad0)
     let r=mix(12,2,skyT),g=mix(38,9,skyT),b=mix(78,27,skyT)
     const x=sx0/scale,y=sy0/scale,rad=Math.hypot(x,y)
     const aurora=Math.exp(-rad*rad*4.8)*0.22
     r+=aurora*46;g+=aurora*118;b+=aurora*175
     const halo=Math.exp(-rad*rad*14)*0.30
     r+=halo*255;g+=halo*208;b+=halo*128
     const dRing=Math.abs(rad-0.3125)-0.014
     const ringA=1-smooth(-aa,aa,dRing)
     const ex=ca*x+sa*y,ey=-sa*x+ca*y
     const rx=0.4792*0.92,ry=0.1458*0.92
     const eNorm=Math.hypot(ex/rx,ey/ry)
     const eGrad=Math.hypot(ex/(rx*rx),ey/(ry*ry))||1
     const dEllipse=Math.abs(eNorm-1)/eGrad-0.013
     const ellA=1-smooth(-aa,aa,dEllipse)
     const ux=Math.abs(x)/0.229,uy=Math.abs(y)/0.455
     const starField=Math.pow(ux+1e-4,0.52)+Math.pow(uy+1e-4,0.52)-1
     const starA=1-smooth(-aa*2.4,aa*2.4,starField*0.18)
     const dOrb=Math.hypot(x-orbX,y-orbY)-0.036
     const orbA=1-smooth(-aa,aa,dOrb)
     const strokeA=Math.max(ringA,ellA)
     if(strokeA>0){r=mix(r,255,strokeA*0.94);g=mix(g,220,strokeA*0.94);b=mix(b,149,strokeA*0.94)}
     if(orbA>0){r=mix(r,255,orbA);g=mix(g,232,orbA);b=mix(b,174,orbA)}
     if(starA>0){
      const core=Math.exp(-rad*rad*34)
      r=mix(r,255,starA);g=mix(g,mix(226,252,core),starA);b=mix(b,mix(160,235,core),starA)
     }
     rSum+=r;gSum+=g;bSum+=b
    }
   }
   data[i]=clamp(Math.round(rSum*0.25),0,255)
   data[i+1]=clamp(Math.round(gSum*0.25),0,255)
   data[i+2]=clamp(Math.round(bSum*0.25),0,255)
   data[i+3]=255
  }
 }
 return data
}

const iconSVG=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
 <defs>
  <radialGradient id="sky" cx="50%" cy="50%" r="68%">
   <stop offset="0%" stop-color="#103464"/>
   <stop offset="58%" stop-color="#071b3c"/>
   <stop offset="100%" stop-color="#02091b"/>
  </radialGradient>
 </defs>
 <rect width="512" height="512" fill="url(#sky)"/>
 <circle cx="256" cy="256" r="158" fill="none" stroke="#ffdc95" stroke-width="14"/>
 <ellipse cx="256" cy="256" rx="224" ry="68" transform="rotate(-31 256 256)" fill="none" stroke="#ffdc95" stroke-width="13"/>
 <path d="M256 24Q268 228 370 256Q268 268 256 488Q244 272 142 256Q244 228 256 24Z" fill="#fff5db" stroke="#ffdc95" stroke-width="4"/>
 <circle cx="107" cy="160" r="18" fill="#ffe8ae"/>
</svg>\n`

const targets=[
 ['icon.svg',0,false],
 ['apple-touch-icon.png',180,false],
 ['icon-192.png',192,false],
 ['icon-512.png',512,false],
 ['icon-maskable-512.png',512,true]
]

function writeIcons(iconsDir){
 fs.mkdirSync(iconsDir,{recursive:true})
 const srcMtime=fs.statSync(__filename).mtimeMs
 const upToDate=targets.every(([name])=>{
  const p=path.join(iconsDir,name)
  return fs.existsSync(p)&&fs.statSync(p).mtimeMs>=srcMtime
 })
 if(upToDate)return targets.map(([name])=>name)
 for(const [name,size,maskable] of targets){
  const dest=path.join(iconsDir,name)
  if(name.endsWith('.svg'))fs.writeFileSync(dest,iconSVG)
  else fs.writeFileSync(dest,encodePNG(size,size,renderIconRGBA(size,maskable)))
 }
 return targets.map(([name])=>name)
}

module.exports={writeIcons,encodePNG,renderIconRGBA,renderSplashRGBA}
