const CACHE_NAME = 'step1-studio-subway-v2';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './studio/cardiology/Smart_Daily_Review_Quiz_Trainer.html',
  './studio/cardiology/MVP_in_Motion.html',
  './studio/cardiology/Murmur_Maneuvers_Quiz_Trainer.html',
  './studio/cardiology/Rheumatic_and_IE_Quiz_Trainer.html',
  './studio/cardiology/Audio_Cardio_Session1_Player.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only cache same-origin Step 1 Studio assets (never intercept GitHub API private fetches)
  if (url.origin !== self.location.origin) return;

  // Network-first when online (gets latest cards/updates immediately), instant cache fallback on subway/offline!
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((cached) => cached || caches.match('./index.html')))
  );
});
