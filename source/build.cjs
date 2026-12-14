'use strict'
// Assembles the Pod edition into one standalone HTML page AND a ready-to-host PWA/Capacitor dist/ bundle:
// node source/build.cjs
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {writeIcons}=require('./icons.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const engine=[...['world','whale','ocean'].map(k=>'shared/'+k),...['tier','painters','rift','worlds_pro','places','tuning','effects','instruments','current','recordings','backing','grooves','music','answer','pod','studio','code','keep','opening','scene','gestures','bounce','end'].map(k=>'pod/'+k)]
 .map(k=>read(k+'.js')).join('\n')
 .replace('/* VCSL */{}',()=>JSON.stringify(require('./sounds/pack.cjs')()))
 .replace('/* RECORDINGS */[]',()=>JSON.stringify(require('./sounds/pack.cjs').loops()))
const page=read('pod/player.html')
const licenses=fs.readFileSync(path.resolve(__dirname,'../LICENSES.txt'))
if(page.split('/* ENGINE */').length!==2)throw new Error('player.html needs exactly one engine insertion point')
if(page.split('<!-- PWA_HEAD -->').length!==2)throw new Error('player.html needs exactly one PWA_HEAD insertion point')
if(page.split('/* PWA_SW */').length!==2)throw new Error('player.html needs exactly one PWA_SW insertion point')
// Small pictures of each place for the panel, kept beside the source as JPEGs.
const thumbs=Array.from({length:12},(_,i)=>{const f=path.join(__dirname,'pod/thumbs',i+'.jpg');return fs.existsSync(f)?'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64'):null})
const home=fs.existsSync(path.join(__dirname,'home.txt'))?read('home.txt').trim():''
if(home&&!/^https:\/\/[\w./-]+$/.test(home))throw new Error('home.txt should hold one https address')

function assemble({homeUrl='',pwaHead='',pwaSw=''}){
 return page
  .replace('%HOME%',()=>homeUrl)
  .replace('<!-- PWA_HEAD -->',()=>pwaHead)
  .replace('/* THUMBS */[]',()=>JSON.stringify(thumbs))
  .replace('/* ENGINE */',()=>engine)
  .replace('/* PWA_SW */',()=>pwaSw)
}

// 1) Standalone single-file offline HTML
const target=path.resolve(__dirname,'../Starwhale-Stereo.html')
fs.writeFileSync(target,assemble({homeUrl:home})
 .replace('href="./LICENSES.txt"', 'href="data:text/plain;charset=utf-8;base64,'+licenses.toString('base64')+'"'))

// 1b) Choreographed Feature Showcase Trailer Recorder
const trailerSrc=path.join(__dirname,'trailer/trailer.html')
const trailerOut=path.resolve(__dirname,'../Starwhale-Stereo-Trailer.html')
if(fs.existsSync(trailerSrc)){
 const trailerPage=fs.readFileSync(trailerSrc,'utf8')
 if(trailerPage.split('/* ENGINE */').length!==2)throw new Error('trailer.html needs exactly one engine insertion point')
 fs.writeFileSync(trailerOut,trailerPage.replace('/* ENGINE */',()=>engine))
 console.log('Built',trailerOut)
}

// 2) Ready-to-host static web / PWA / Capacitor bundle in dist/
const distDir=path.resolve(__dirname,'../dist')
const iconsDir=path.join(distDir,'icons')
const iconFiles=writeIcons(iconsDir)

const manifest=JSON.stringify({
 name:'Starwhale Stereo',
 short_name:'Starwhale',
 description:'Draw a melody in the sky. A starwhale answers, and a calf stays to keep singing it.',
 start_url:'./',
 scope:'./',
 display:'standalone',
 orientation:'any',
 background_color:'#02091b',
 theme_color:'#050e21',
 categories:['music','games','entertainment'],
 icons:[
  {src:'./icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
  {src:'./icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
  {src:'./icons/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
  {src:'./icons/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}
 ]
},null,2)+'\n'

const pwaHead=[
 '<link rel="manifest" href="./manifest.webmanifest">',
 '<link rel="icon" href="./icons/icon.svg" type="image/svg+xml">',
 '<link rel="icon" href="./icons/icon-192.png" sizes="192x192" type="image/png">',
 '<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">',
 '<meta property="og:type" content="website">',
 '<meta property="og:title" content="Starwhale Stereo">',
 '<meta property="og:description" content="Draw a melody in the stars. A celestial whale answers, and your pod keeps singing together.">',
 '<meta property="og:image" content="./icons/icon-512.png">'
].join('\n')

const pwaSw=`if('serviceWorker' in navigator&&window.self===window.top&&!window.Capacitor?.isNativePlatform?.()&&(/^https?:$/.test(location.protocol))&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{})})}`

const distIndex=assemble({homeUrl:home,pwaHead,pwaSw})
fs.writeFileSync(path.join(distDir,'index.html'),distIndex)
fs.writeFileSync(path.join(distDir,'manifest.webmanifest'),manifest)
fs.writeFileSync(path.join(distDir,'LICENSES.txt'),licenses)

const cacheHash=crypto.createHash('sha256').update(distIndex).update(manifest).update(licenses).digest('hex').slice(0,8)
const assets=['./','./index.html','./manifest.webmanifest','./LICENSES.txt',...iconFiles.map(f=>'./icons/'+f)]
const swSource=`'use strict'
const CACHE='starwhale-${cacheHash}'
const ASSETS=${JSON.stringify(assets)}
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 if(url.origin!==self.location.origin)return
 if(e.request.mode==='navigate'&&!url.pathname.endsWith('/LICENSES.txt')){
  e.respondWith(fetch(e.request).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy))}
   return res
  }).catch(()=>caches.match('./index.html')))
  return
 }
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
  if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
  return res
 })))
})
`
fs.writeFileSync(path.join(distDir,'sw.js'),swSource)
fs.writeFileSync(path.join(distDir,'.nojekyll'),'')
console.log('Built',target)
console.log('Built',distDir)
