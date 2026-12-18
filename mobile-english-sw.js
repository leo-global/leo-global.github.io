'use strict';
const CACHE='mobile-english-six-v5';
const urls=['mobile-english.html','mobile-english-manifest.json','mobile-english-icon-192.png','mobile-english-icon-512.png'].map(name=>new URL(name,self.location.href).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(urls)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mobile-english-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const u=new URL(request.url);u.search='';u.hash='';
 if(!urls.includes(u.href))return;
 event.respondWith(fetch(request).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(u.href,copy)));}
  return response;
 }).catch(()=>caches.match(u.href).then(response=>response||Response.error())));
});
