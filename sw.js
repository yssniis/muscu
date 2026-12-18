// Bump CACHE on every deploy so phones pick up the new files.
const CACHE = 'muscu-v10';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/logic.js', 'js/data.js', 'js/store.js', 'js/body.js', 'js/charts.js', 'js/moves.js', 'js/figure.js', 'js/info.js', 'fonts/barlow-condensed-800.woff2', 'icons/icon-180.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' skips GitHub Pages' 10-minute HTTP cache so a new version is really new
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
