// Battaglia Navale — Service Worker
// Strategy:
//   - precache the app shell so single-player works offline
//   - network-first for HTML navigations (so updates land quickly when online)
//   - cache-first for static assets and Google Fonts
//   - never cache /socket.io/* (live multiplayer; offline = single only)
const VERSION = 'bn-v3';
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-maskable.svg',
  './fonts/press-start-2p.woff2',
  './fonts/vt323.woff2',
  './src/a11y.js',
  './src/ai.js',
  './src/audio.js',
  './src/board.js',
  './src/constants.js',
  './src/game.js',
  './src/input.js',
  './src/layout.js',
  './src/main.js',
  './src/net.js',
  './src/render/effects.js',
  './src/render/grid.js',
  './src/render/palette.js',
  './src/render/retro.js',
  './src/render/ships.js',
  './src/render/ui.js',
  './src/render/water.js',
  './src/scenes/battle.js',
  './src/scenes/cursor.js',
  './src/scenes/menus.js',
  './src/scenes/online.js',
  './src/scenes/placement.js',
  './src/state.js',
  './src/storage.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    try { await cache.addAll(CORE); } catch (e) { /* best-effort */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept socket.io traffic
  if (url.pathname.startsWith('/socket.io/')) return;

  // Navigation requests: network-first, fallback to cache (offline shell)
  if (req.mode === 'navigate') {
    const isHome = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(VERSION);
        // Each page is cached under its own URL: other pages must not replace the Battaglia Navale shell
        if (fresh.ok) cache.put(isHome ? './index.html' : url.pathname, fresh.clone()).catch(() => {});
        return fresh;
      } catch (e) {
        const cached = await caches.match(isHome ? './index.html' : url.pathname);
        return cached || new Response('<h1>Offline</h1>', { status: 503, headers: { 'Content-Type': 'text/html' } });
      }
    })());
    return;
  }

  // Game scripts (both games): network-first, so updates are never hidden by the cache
  if (url.origin === self.location.origin && /\/(wallblaster|src)\//.test(url.pathname)) {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        if (fresh.ok) (await caches.open(VERSION)).put(req, fresh.clone()).catch(() => {});
        return fresh;
      } catch (e) {
        return (await caches.match(req)) || new Response('', { status: 504 });
      }
    })());
    return;
  }

  // Same-origin static assets and Google Fonts: cache-first
  const isFonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  const isSameOrigin = url.origin === self.location.origin;
  if (isSameOrigin || isFonts) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
          const cache = await caches.open(VERSION);
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      } catch (e) {
        return new Response('', { status: 504 });
      }
    })());
  }
});
