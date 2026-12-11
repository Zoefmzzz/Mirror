const V='mirror-v1',F=['./','index.html','styles.css','app.js','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.hostname.includes('open-meteo'))return;
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(u.origin===location.origin||u.hostname.includes('gstatic')||u.hostname.includes('googleapis')){const c=n.clone();caches.open(V).then(x=>x.put(e.request,c))}return n}).catch(()=>caches.match('index.html'))))});
