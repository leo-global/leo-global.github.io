const CACHE='leo-daily-cms-v2';
const ASSETS=['daily.html','leo-daily-content.json','leo-daily-manifest.json'].map(p=>new URL(p,self.location.href).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!ASSETS.includes(e.request.url))return;e.respondWith(fetch(e.request).then(async r=>{if(r.ok){try{await (await caches.open(CACHE)).put(e.request,r.clone())}catch{}}return r}).catch(async()=>{let r=await (await caches.open(CACHE)).match(e.request);return r||Response.error()}));});
