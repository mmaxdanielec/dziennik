/* Dziennik Kame Gym – service worker: trzyma „skorupkę” apki (ikony, ładowarkę), żeby startowała szybko.
   Dane i wygląd dziennika zawsze idą z Apps Script – tego tu nie zapisujemy. */
var CACHE = 'kame-shell-v2';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // API Google – bez zmian
  if (req.mode === 'navigate') {
    // v2: strona startowa od razu z pamięci (szybki start), a w tle pobieramy nową wersję skorupki na następny raz
    var net = fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('./', copy); }); }
      return res;
    });
    e.waitUntil(net.catch(function () {}));
    e.respondWith(caches.match('./').then(function (hit) { return hit || net; }).catch(function () { return net; }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || fetch(req); }));
});
