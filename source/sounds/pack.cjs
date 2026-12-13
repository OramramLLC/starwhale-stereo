'use strict'
const fs=require('node:fs'),path=require('node:path')

// Encode each take separately. A note only has to decode its own few KB.
module.exports=function pack(){
 const index=JSON.parse(fs.readFileSync(path.join(__dirname,'index.json'),'utf8'))
 const pcm=fs.readFileSync(path.join(__dirname,'instruments.pcm'))
 let pos=0
 const bank={}
 for(const [name,entries] of Object.entries(index)){
  bank[name]=entries.map(({frames,rate,root})=>{
   const start=pos
   pos+=frames*2
   return {rate,root,pcm:pcm.toString('base64',start,pos)}
  })
 }
 if(pos!==pcm.length)throw new Error('Instrument bank and index disagree')
 return bank
}
