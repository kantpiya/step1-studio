const CACHE_NAME = 'step1-studio-subway-v13';
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./apple-touch-icon.png",
  "./studio/cardiology/Audio_Cardio_Session1_Player.html",
  "./studio/cardiology/Audio_Cardio_Session1_Podcast.mp3",
  "./studio/cardiology/Audio_Cardio_Session1_Pronunciation.mp3",
  "./studio/cardiology/Audio_Rheumatic_Pronunciation.mp3",
  "./studio/cardiology/Audio_Vocab_Cousins.mp3",
  "./studio/cardiology/Audio_Vocab_Genetics_IE.mp3",
  "./studio/cardiology/Murmur_Maneuvers_Quiz_Trainer.html",
  "./studio/cardiology/MVP_in_Motion.html",
  "./studio/cardiology/Rheumatic_and_IE_Quiz_Trainer.html",
  "./studio/cardiology/Smart_Daily_Review_Quiz_Trainer.html"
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
  if (url.origin !== self.location.origin) return;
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
