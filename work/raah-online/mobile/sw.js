// Only immutable game files and the public start page. Never cache a room response.
const files=__FILES__;
const cacheName='raah-offline-__VERSION__';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const storage=await caches.open(cacheName);
 await storage.addAll(files.map(url=>new Request(url,{cache:'reload',credentials:'omit'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith('raah-offline-')&&old!==cacheName)await caches.delete(old);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request, url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||!files.includes(url.pathname))return;
 e.respondWith((async()=>{
   const cached=await (await caches.open(cacheName)).match(new URL(url.pathname,self.location.origin).href,{ignoreVary:true});
   return cached||fetch(req);
 })())
});
