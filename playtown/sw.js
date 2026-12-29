// Saves the whole game on the device. Change V whenever any file changes, so devices pick up the new version.
const V = 'playtown-2';
const FILES = ['./', 'index.html', 'fonts.css', 'three.min.js', 'render.js', 'engine.js', 'worlds.js', 'main.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'town.jpg', 'climb.jpg', 'puzzle.jpg', 'house.jpg', 'seek.jpg', 'race.jpg'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('playtown-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && e.request.url.startsWith(self.registration.scope)) e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
