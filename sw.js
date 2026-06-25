const CACHE_NAME = 'streetball-cache-v1_20260624_1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './apple-touch-icon.png',
  './src/core/game.js',
  './src/core/constants.js',
  './src/core/projection.js',
  './src/core/math.js',
  './src/core/config.js',
  './src/core/input.js',
  './src/render/character.js',
  './src/render/renderer.js',
  './src/render/svgRenderer.js',
  './src/match/match.js',
  './src/match/aiController.js',
  './src/entities/player.js',
  './src/entities/ball.js',
  './src/entities/court.js',
  './src/entities/hoop.js',
  './src/entities/particles.js',
  './src/ui/menu.js',
  './src/audio/audio.js',
  './nba-horn-sfx.mp3',
  './Long Lasting Basketball Buzzer.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.status === 200) {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, resClone);
          });
        }
        return res;
      })
      .catch(() => {
        return caches.match(e.request);
      })
  );
});
