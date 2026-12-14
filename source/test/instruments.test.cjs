// node source/test/instruments.test.cjs
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(path.join(__dirname,'../pod',file),'utf8')
const {voiceCategories,podVoices:voices}=new Function('ice','seafoam',read('pod.js').split('// How a calf')[0]+'\nreturn {voiceCategories,podVoices}')()
assert.equal(voices.length,49,'expected 49 total voices')
assert.deepEqual(voices.slice(15,24).map(v=>v.name),['Drums','Piano','Vibes','Reef','Electro','Wobble','Growl','Laser','Surge'])
assert.deepEqual(voices.slice(24,45).map(v=>v.name),['Rhodes','Celesta','Steelpan','Clavinet','Cello','Pizzicato','Koto','Sitar','Trumpet','Sax','Panflute','Chiptune','DreamPad','Pluck','GlassBell','Sub 808','Acid 303','Reese','808 Kit','Lo-Fi Kit','Taiko'])
assert.deepEqual(voices.slice(45).map(v=>v.amp),['clean','blues','heavy','lead'])
assert(voices.slice(45).every(v=>v.sample==='bridge'&&v.cat==='guitars'))
const catIds=new Set(voiceCategories.map(c=>c.id))
voices.forEach((v,i)=>{
 assert(catIds.has(v.cat),`voice ${v.name} has valid category ${v.cat}`)
 assert.equal(!!v.pro,i>=24&&i<45,`voice ${v.name} pro flag`)
 if(v.kit)assert.equal(v.kit.length,8,`kit ${v.name} has 8 rows`)
})
const packed=require('../sounds/pack.cjs')()
const index={...require('../sounds/index.json'),...require('../sounds/pro-index.json'),...require('../sounds/guitars.json')}
const {instruments,hatPedal}=new Function('packed',`
const {abs}=Math
${read('instruments.js').replace('/* VCSL */{}','packed')}
return {instruments,hatPedal}`)(packed)
let decoded=0
const ac={createBuffer(n,len,rate){
 assert.equal(n,1)
 const samples=new Float32Array(len)
 decoded++
 return {rate,samples,getChannelData:()=>samples}
}}
const kit=instruments(ac)
assert.equal(decoded,0)
const nonElecKits=voices.filter(v=>v.kit&&!v.electronic)
assert.deepEqual(nonElecKits.map(v=>v.name),['Drums','Reef','808 Kit','Lo-Fi Kit','Taiko'])
for(const v of nonElecKits){
 assert.equal(v.kit.length,8)
 for(const [low,high] of v.kit)for(const hit of [low,high])assert(packed[hit],hit)
}
for(const [name,takes] of Object.entries(index)){
 const counts={}
 for(const entry of takes){
  const buf=entry.root==null?kit.strike(name,counts):kit.pitched(name,entry.root).buf
  assert.equal(buf.samples.length,entry.frames)
  assert.equal(buf.rate,entry.rate)
  assert(buf.samples.some(x=>x>.05)&&buf.samples.some(x=>x<-.05),entry.file)
  assert.equal(buf.samples.at(-1),0)
 }
}
const count=decoded
assert.equal(count,Object.values(index).flat().length)
const a={},b={},first=kit.strike('snare',a),second=kit.strike('snare',a)
assert.notDeepEqual(first.samples,second.samples)
assert.equal(kit.strike('snare',b),first)
assert.equal(kit.strike('snare',a),first)
assert.equal(kit.pitched('piano',64.7).base,64)
assert.equal(kit.pitched('vibes',66).base,67)
assert.equal(Math.round(kit.pitched('cello',50).base),50)
assert.equal(Math.round(kit.pitched('sax',60).base),60)
assert.equal(Math.round(kit.pitched('koto',61).base),61)
assert.equal(Math.round(kit.pitched('rhodes',60).base),60)
assert.equal(Math.round(kit.pitched('steelpan',65).base),65)
assert.equal(decoded,count,'cached samples')
const calls=[],player={},other={}
const source={stop:t=>calls.push(t)},gain={gain:{setTargetAtTime:(...args)=>calls.push(args)}}
hatPedal(player,'open',source,gain,1)
hatPedal(other,'hat',source,gain,1.1)
assert.equal(calls.length,0)
hatPedal(player,'tip',source,gain,1.2)
assert.deepEqual(calls,[[0,1.2,.004],1.2+.026])
assert.equal(player.ringing,null)
console.log('ok',count,'recordings, pitch selection, caching, independent strikes and hi-hat pedal')

