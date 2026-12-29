const V='grumbolt-df91ec92',F=['./','index.html','three.min.js','lilita.woff2','nunito700.woff2','nunito900.woff2','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('grumbolt-')&&n!=V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method=='GET')e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
