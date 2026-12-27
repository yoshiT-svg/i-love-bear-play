// オフラインでも遊べるようにする。ほかのゲームの保存データには触れない（消すのは自分の古い版だけ）
const PREFIX = 'i-love-bear-';
const CACHE = PREFIX + 'v2.2';
const FILES = ['./', './index.html', './js/three.min.js', './manifest.webmanifest', './app-icon-180.png', './app-icon-192.png', './app-icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // まず最新版を取りに行き、つながらない時だけ保存した分を使う
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })))
  );
});
