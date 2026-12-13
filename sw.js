const CACHE_NAME = 'tahfidz-mh-v3';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './data/master-index.json'
];

// 1. Install: Simpan kerangka utama aplikasi
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

// 2. Activate: Bersihkan cache versi lama jika ada pembaruan
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// 3. Fetch: Utamakan jaringan terbaru, simpan ke cache untuk mode offline
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Abaikan streaming audio eksternal dari cache agar tidak memenuhi memori HP
  if (req.url.includes('verses.quran.com')) return;

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        const resClone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        return networkRes;
      })
      .catch(() => caches.match(req))
  );
});
