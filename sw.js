// Keep the local career separate from the replaceable app files.
const prefix='hellas-verona-manager-shell-'
const version=prefix+'5.9'
const root=new URL('./',self.location.href).href
const app=new URL('index.html',root).href
const files=['world59.js','room56.js','tactics55.js','volti542.png','rosa542.js','club542.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon.svg'].map(n=>new URL(n,root).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll([...files,app].map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 url.search='';url.hash=''
 if(req.method!=='GET')return
 if(files.includes(url.href)){
   event.respondWith(caches.match(url.href).then(hit=>hit||fetch(req)))
   return
 }
 if(req.mode!=='navigate'||![root,app].includes(url.href))return
 event.respondWith((async()=>{
   const cache=await caches.open(version)
   const fallback=await cache.match(app)
   try{
     const response=await fetch(req,{cache:'no-cache',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(6000):undefined})
     if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))return fallback||response
     return response
   }catch{return fallback||Response.error()}
 })())
})
