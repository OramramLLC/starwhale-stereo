// Entitlement & billing-ready tier engine for Starwhale Pro.
// Safe in headless Node tests where localStorage/window may not exist.
const tierKey='starwhale-pro-1'
let tierStore={preview:false,unlocked:false,source:'free'}
let billingProvider=null
const billingListeners=new Set()

function loadTierStore(){
 try{
  if(typeof localStorage==='undefined')return
  const raw=localStorage.getItem(tierKey)
  if(!raw)return
  const parsed=JSON.parse(raw)
  if(parsed&&typeof parsed==='object'){
   const unlocked=!!parsed.unlocked,preview=!!parsed.preview
   const source=['free','preview','storekit','play','stripe'].includes(parsed.source)?parsed.source:(unlocked?'stripe':preview?'preview':'free')
   tierStore={preview,unlocked,source}
  }
 }catch{}
}
function saveTierStore(){
 try{
  if(typeof localStorage==='undefined')return
  localStorage.setItem(tierKey,JSON.stringify(tierStore))
 }catch{}
}
loadTierStore()

const isPro=()=>!!(tierStore.unlocked||tierStore.preview)
function tierState(){
 const pro=isPro()
 const source=tierStore.unlocked?tierStore.source:tierStore.preview?'preview':'free'
 return {pro,source,preview:!!tierStore.preview,unlocked:!!tierStore.unlocked,providerName:billingProvider?.name??null}
}
function tierLimits(){
 return isPro()?{podMax:10,penMax:24,libMax:200}:{podMax:6,penMax:12,libMax:40}
}
const isVoicePro=i=>!!podVoices[i]?.pro
const canUseVoice=i=>!isVoicePro(i)||isPro()
const isPlacePro=i=>!!places[i]?.pro
const canUsePlace=i=>!isPlacePro(i)||isPro()
const isGroovePro=(placeIdx,choice)=>choice<6&&choice!==ownMix&&(isPlacePro(placeIdx)||choice>=4)
const canUseGroove=(placeIdx,choice)=>!isGroovePro(placeIdx,choice)||isPro()

function notifyTierChange(){
 const state=tierState()
 for(const fn of billingListeners)try{fn(state)}catch{}
 if(typeof change==='function')change()
}
function setProPreview(on){
 const next=!!on
 if(tierStore.preview===next)return tierState()
 tierStore={...tierStore,preview:next,source:tierStore.unlocked?tierStore.source:(next?'preview':'free')}
 saveTierStore()
 notifyTierChange()
 return tierState()
}
function applyProviderEntitlement(unlocked,source){
 tierStore={...tierStore,unlocked:!!unlocked,source:unlocked?(source||billingProvider?.name||'stripe'):(tierStore.preview?'preview':'free')}
 saveTierStore()
 notifyTierChange()
}

if(typeof globalThis!=='undefined'){
 globalThis.StarwhaleBilling={
  registerProvider(provider){
   if(!provider||typeof provider!=='object')return
   billingProvider=provider
   if(typeof provider.checkEntitlement==='function'){
    Promise.resolve(provider.checkEntitlement()).then(res=>{
     if(res&&typeof res.unlocked==='boolean')applyProviderEntitlement(res.unlocked,res.source)
    }).catch(()=>{})
   }
  },
  async purchase(planId='pro'){
   if(!billingProvider||typeof billingProvider.purchase!=='function')return {ok:false,reason:'no_provider'}
   const res=await billingProvider.purchase(planId)
   if(res?.ok&&res.unlocked!==false)applyProviderEntitlement(true,res.source||billingProvider.name)
   return res
  },
  async restore(){
   if(!billingProvider||typeof billingProvider.restore!=='function')return {ok:false,reason:'no_provider'}
   const res=await billingProvider.restore()
   if(res?.ok&&typeof res.unlocked==='boolean')applyProviderEntitlement(res.unlocked,res.source||billingProvider.name)
   return res
  },
  isPro,
  state:tierState,
  setPreview:setProPreview,
  subscribe(fn){
   if(typeof fn!=='function')return ()=>{}
   billingListeners.add(fn)
   return ()=>billingListeners.delete(fn)
  }
 }
}
