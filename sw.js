/* Service Worker — JAMILE · Atelier de Origami 3D y Porcelana */
const BASE_VERSION = 'v2.0.0';
const APP_HASH = '9a6a606e5b';
const MEDIA_HASH = 'e3b0c44298';
const CACHE_NAME = `origami-mile-${BASE_VERSION}-${APP_HASH}-${MEDIA_HASH}`;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/media-manifest.js',
  './js/data.js',
  './js/storage.js',
  './js/audio.js',
  './js/origami3d.js',
  './js/card-export.js',
  './js/app.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/og-preview.png'
];

const MEDIA_ASSETS = [];

function buildPrecachePathSet() {
  const set = new Set();
  for (const item of CORE_ASSETS.concat(MEDIA_ASSETS)) {
    try {
      set.add(new URL(item, self.location.href).pathname);
    } catch (_err) {}
  }
  return set;
}
const PRECACHE_PATHS = buildPrecachePathSet();

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE_ASSETS);
    for (const url of MEDIA_ASSETS) {
      try {
        const res = await fetch(url, { cache: 'no-cache' });
        if (res && res.ok) await cache.put(url, res);
      } catch (_err) {
        // Medios opcionales no rompen el arranque offline
      }
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.startsWith('origami-mile-') && k !== CACHE_NAME)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.headers.get('range')) return;

  const reqUrl = new URL(req.url);
  if (reqUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });
    const isPrecached = PRECACHE_PATHS.has(reqUrl.pathname);

    // Assets precacheados: cache-first estricto sin sobreescribir el caché viejo (evita version skew)
    if (isPrecached) {
      if (cached) return cached;
      try {
        const netRes = await fetch(req);
        if (netRes && netRes.ok && netRes.status === 200) return netRes;
      } catch (_err) {}
      if (req.mode === 'navigate') {
        const shell = await cache.match('./index.html', { ignoreSearch: true });
        if (shell) return shell;
      }
      return new Response('Sin conexión disponible en este momento.', {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    const networkFetch = fetch(req).then((res) => {
      if (res && res.ok && res.status === 200) {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    }).catch(() => null);

    if (cached) {
      event.waitUntil(networkFetch);
      return cached;
    }

    const netRes = await networkFetch;
    if (netRes) return netRes;

    if (req.mode === 'navigate') {
      const shell = await cache.match('./index.html', { ignoreSearch: true });
      if (shell) return shell;
    }

    return new Response('Sin conexión disponible en este momento.', {
      status: 503,
      statusText: 'Offline',
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  })());
});
