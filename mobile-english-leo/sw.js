const PREFIX='leo:'+self.registration.scope+':';
const CACHE=PREFIX+'v8-young-leaders-1';
const paths=['/','/app.js','/lion.js','/ask.js','/games.js','/leo.css','/cards.js','/art.js','/edition.js','/app.css','/app.webmanifest','/fonts/maru.woff2','/fonts/bubble.woff2','/img/book.svg','/img/icon-192.png','/img/icon-512.png'];
for(const b of ['shopping','animals','cooking','school','tomato']){
 paths.push('/img/'+b+'.jpg');
 for(let j=0;j<6;j++)for(const ext of ['.jpg','-0.mp3','-1.mp3'])paths.push('/media/'+b+'-'+j+ext)
}
for(const id of ['school','tomato','animals','cooking','shopping'])paths.push('/media/yl-'+id+'.mp3');
paths.push('/media/school-bag-us.mp3','/media/school-pencil-us.mp3');
const urls=paths.map(p=>new URL('.'+p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(urls.map(url=>new Request(url,{cache:"reload"})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith(PREFIX)||(new URL(self.registration.scope).pathname==='/'&&k==='picturebook-v3'))&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 u.hash='';
 if(e.request.mode==='navigate'&&u.href===new URL('index.html',self.registration.scope).href)u.href=self.registration.scope;
 if(e.request.method!=='GET'||u.origin!==location.origin||u.search||!urls.includes(u.href))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(!/\.(jpg|mp3|woff2|png)$/.test(u.pathname)){
    try{const fresh=await fetch(e.request);if(fresh.ok&&!fresh.redirected)await c.put(u.href,fresh.clone());return fresh}catch{}
  }
  const cached=await c.match(u.href);
  if(!cached)return fetch(e.request);
  const m=e.request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
  if(!m)return cached;
  const b=await cached.arrayBuffer(),size=b.byteLength,start=+m[1],end=m[2]?Math.min(size-1,+m[2]):size-1;
  if(start>end)return new Response(null,{status:416});
  return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end+1-start),'Accept-Ranges':'bytes'}})
 })())
});
