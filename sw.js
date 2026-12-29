// Offline-Cache. VERSION bei jedem Update ändern, dann holen sich alle Geräte den neuen Stand als Ganzes.
const VERSION = 'kufengeneral-6a16bd59d7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'lib/three.min.js', 'lib/schriften.css', 'data.js', 'welt.js', 'sim.js', 'auftrag.js', 'teile.js', 'anbauten.js', 'models.js', 'grafik.js', 'fuhrpark.js', 'truppe.js', 'bauten.js', 'view.js', 'lage.js', 'ui.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-512-maskable.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('kufengeneral-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(m => m || fetch(e.request)));
});
