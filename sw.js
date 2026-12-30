const prefix = 'it-mastery-' + self.registration.scope;
const version = prefix + '-2';
const assets = ['./','./index.html','reader.css','practice.css','mcq-data.js','exam.js',
  'progress.js','stories.js','study-plan.js','exam-index.js','practice.js','reader.js','manifest.webmanifest',
  'icon-192.png','icon-512.png'].map(path=>new URL(path,self.location).href);
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(assets)));
});
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()) {
      if(key.startsWith(prefix) && key!==version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!assets.includes(req.url)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    try {
      const response=await fetch(req);
      if(response.ok) await cache.put(req,response.clone());
      return response;
    } catch {
      return cache.match(req);
    }
  })());
});
