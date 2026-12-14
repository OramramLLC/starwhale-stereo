'use strict'
// Generates high-resolution source icons and splash screens in resources/ for Capacitor.
const fs=require('node:fs'),path=require('node:path')
const {encodePNG,renderIconRGBA,renderSplashRGBA}=require('./icons.cjs')

const resDir=path.resolve(__dirname,'../resources')
fs.mkdirSync(resDir,{recursive:true})

const outputs=[
 ['icon-only.png',1024,()=>renderIconRGBA(1024,false,'full')],
 ['icon-foreground.png',1024,()=>renderIconRGBA(1024,false,'foreground')],
 ['icon-background.png',1024,()=>renderIconRGBA(1024,false,'background')],
 ['splash.png',2732,()=>renderSplashRGBA(2732)]
]

for(const [name,size,render] of outputs){
 const buf=encodePNG(size,size,render())
 fs.writeFileSync(path.join(resDir,name),buf)
 console.log('Generated',name,size+'x'+size)
}
fs.copyFileSync(path.join(resDir,'splash.png'),path.join(resDir,'splash-dark.png'))
console.log('Generated splash-dark.png 2732x2732')
