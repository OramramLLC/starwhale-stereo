'use strict'
const fs=require('node:fs'),path=require('node:path')

// Encode each take separately. A note only has to decode its own few KB.
module.exports=function pack(){
 const bank={}
 for(const [idxFile,pcmFile] of [['index.json','instruments.pcm'],['pro-index.json','pro.pcm'],['guitars.json','guitars.pcm']]){
  const idxPath=path.join(__dirname,idxFile),pcmPath=path.join(__dirname,pcmFile)
  if(!fs.existsSync(idxPath)||!fs.existsSync(pcmPath))continue
  const index=JSON.parse(fs.readFileSync(idxPath,'utf8'))
  const pcm=fs.readFileSync(pcmPath)
  let pos=0
  for(const [name,entries] of Object.entries(index)){
   if(bank[name])throw new Error('Duplicate instrument key in sound bank: '+name)
   bank[name]=entries.map(({frames,rate,root})=>{
    const start=pos
    pos+=frames*2
    return {rate,root,pcm:pcm.toString('base64',start,pos)}
   })
  }
  if(pos!==pcm.length)throw new Error(idxFile+' and '+pcmFile+' disagree')
 }
 return bank
}

module.exports.loops=function(){
 const bytes=fs.readFileSync(path.join(__dirname,'loops.adpcm'))
 let pos=0
 const list=require('./loops.json').map(({title,artist,bpm,bars,root,mood})=>{
  // Two planar IMA ADPCM channels, four bits each per stereo frame.
  const length=Math.round(32000*240*bars/bpm/2)*2
  const data=bytes.toString('base64',pos,pos+length)
  pos+=length
  return {title,artist,bpm,bars,root,mood,data}
 })
 if(pos!==bytes.length||list.length!==20)throw new Error('Recorded loop bank mismatch')
 return list
}
