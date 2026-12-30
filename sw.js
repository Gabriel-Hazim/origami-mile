/* Service Worker — JAMILE NOVA v4.0 · Salud, IA y Horizonte 2027 */
const BASE_VERSION = 'v4.0.0';
const APP_HASH = '3dee4306f8';
const MEDIA_HASH = 'e3b0c44298';
const CACHE_NAME = `jamile-nova-${BASE_VERSION}-${APP_HASH}-${MEDIA_HASH}`;
// Prefijos propios exclusivos de esta app (jamás tocar cachés de repos vecinos en el mismo origen)
const OWN_CACHE_PREFIXES = ['jamile-nova-', 'origami-mile-'];

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/media-manifest.js',
  './js/data.js',
  './js/storage.js',
  './js/audio.js',
  './js/vitality.js',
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

function isOwnCacheKey(key) {
  return OWN_CACHE_PREFIXES.some((prefix) => String(key || '').startsWith(prefix));
}

let upgradedFromActiveSw = false;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    upgradedFromActiveSw = Boolean(self.registration && self.registration.active);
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
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const ownOld = keys.filter((k) => isOwnCacheKey(k) && k !== CACHE_NAME);
    // Si esta activación actualiza un SW previo ya vivo, retener el caché anterior más reciente
    // durante la sesión para evitar version-skew antes de que la usuaria recargue (DEF-04).
    const keepOne = upgradedFromActiveSw
      ? (ownOld.filter((k) => k.startsWith('jamile-nova-')).sort().slice(-1)[0] || null)
      : null;
    await Promise.all(
      ownOld
        .filter((k) => k !== keepOne)
        .map((k) => caches.delete(k))
    );
    upgradedFromActiveSw = false;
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

    // Assets precacheados: cache-first estricto sin mutar en segundo plano (evita version skew)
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
