// Health Tracker — Service Worker
//
// Strategy:
//   • Static assets (_next/static/**) — cache-first, long TTL (content-hashed)
//   • Images                          — stale-while-revalidate
//   • Navigation (HTML documents)     — network-first, cache fallback offline
//   • RSC payloads (App Router nav)   — network-first, cache fallback offline
//   • Supabase / API calls            — never intercepted (need live tokens)
//
// Why RSC handling matters: Next.js App Router does client-side navigation by
// fetching an RSC payload for the destination, NOT a full HTML document. Those
// requests are not `mode: navigate`, so without explicit handling they fall
// through the SW and fail hard offline — which is what broke offline nav.
//
// Multi-user note: navigation + RSC use network-first (not stale-while-
// revalidate) so an online user always sees fresh data. Cached copies are
// only served when the network is unavailable. Sign-out additionally purges
// the page + RSC caches (see sign-out-button.tsx).

const CACHE_VERSION = 'v7'
const STATIC_CACHE = `ht-static-${CACHE_VERSION}`
const PAGES_CACHE  = `ht-pages-${CACHE_VERSION}`
const RSC_CACHE    = `ht-rsc-${CACHE_VERSION}`
const IMAGE_CACHE  = `ht-images-${CACHE_VERSION}`

const ALL_CACHES = [STATIC_CACHE, PAGES_CACHE, RSC_CACHE, IMAGE_CACHE]

// App-shell routes pre-cached at install time.
const SHELL = [
  '/', '/dashboard', '/login',
  '/dashboard/water', '/dashboard/meals', '/dashboard/workout',
  '/dashboard/sleep', '/dashboard/weight',
  '/dashboard/measurements', '/dashboard/energy',
  '/dashboard/meditation', '/dashboard/supplements',
  '/dashboard/analytics', '/dashboard/profile',
]

// ─── Install ─────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(precacheShell())
})

/**
 * For each shell route, cache THREE things:
 *   1. The HTML document      → for hard loads / cold PWA start
 *   2. The RSC payload        → for in-app (client-side) navigation
 *   3. The /_next/static/* JS+CSS the HTML references
 *
 * #2 is critical: Next.js App Router navigates by fetching an RSC payload,
 * not a full document. If the RSC cache is empty, every in-app navigation
 * fails offline and the user is stuck on whatever page loaded first.
 */
async function precacheShell() {
  const pagesCache = await caches.open(PAGES_CACHE)
  const rscCache = await caches.open(RSC_CACHE)
  const staticCache = await caches.open(STATIC_CACHE)

  await Promise.all(
    SHELL.map(async (url) => {
      // (1) HTML document + (3) its static chunks.
      try {
        const res = await fetch(url, { credentials: 'same-origin' })
        if (res && res.ok) {
          const htmlClone = res.clone()
          await pagesCache.put(url, res)

          const assets = extractStaticAssets(await htmlClone.text())
          await Promise.all(
            assets.map(async (asset) => {
              try {
                if (await staticCache.match(asset)) return
                const aRes = await fetch(asset)
                if (aRes && aRes.ok) await staticCache.put(asset, aRes)
              } catch { /* ignore single asset failure */ }
            })
          )
        }
      } catch { /* ignore — first real visit will cache this route */ }

      // (2) RSC payload — fetched with the `RSC: 1` header so the server
      // returns flight data instead of HTML. Keyed the same way runtime
      // RSC requests are looked up (see rscKey).
      try {
        const rscRes = await fetch(url, {
          credentials: 'same-origin',
          headers: { RSC: '1' },
        })
        if (rscRes && rscRes.ok) await rscCache.put(rscKey(url), rscRes)
      } catch { /* ignore — runtime caching will fill this in */ }
    })
  )
}

/** Pull every /_next/static/* URL out of src="" / href="" attributes. */
function extractStaticAssets(html) {
  const urls = new Set()
  const re = /(?:src|href)="(\/_next\/static\/[^"]+)"/g
  let m
  while ((m = re.exec(html)) !== null) urls.add(m[1])
  return [...urls]
}

// ─── Activate ────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => !ALL_CACHES.includes(k)).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  )
})

// ─── Push notifications ────────────────────────────────────────────────────
// Reminders are sent by the /api/cron/reminders endpoint via the Web Push
// protocol. The payload is a JSON { title, body, url, tag }.
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = {}
  }
  const title = data.title || 'Health Tracker'
  const options = {
    body: data.body || 'Time for your daily check-in.',
    icon: '/icon.png',
    badge: '/icon.png',
    tag: data.tag || 'daily-reminder',
    data: { url: data.url || '/dashboard' },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})

// Tapping a notification focuses an existing app window (if any) or opens one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = (event.notification.data && event.notification.data.url) || '/dashboard'
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if (client.url.includes(target) && 'focus' in client) return client.focus()
        }
        if (clientList.length > 0 && 'focus' in clientList[0]) {
          return clientList[0].focus().then(() => clientList[0].navigate?.(target))
        }
        if (self.clients.openWindow) return self.clients.openWindow(target)
      }),
  )
})

// ─── Fetch ───────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event

  // Only ever touch GET requests.
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // Same-origin only — Supabase/auth calls go straight to the network.
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return

  // Static assets: content-hashed → cache-first.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE))
    return
  }

  // Images: stale-while-revalidate.
  if (request.destination === 'image' || url.pathname.startsWith('/_next/image')) {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE))
    return
  }

  // RSC payloads — App Router client-side navigation. Detected by the `RSC`
  // header or the `_rsc` cache-buster query param.
  if (request.headers.get('RSC') === '1' || url.searchParams.has('_rsc')) {
    event.respondWith(rscStrategy(request, url))
    return
  }

  // Full-document navigation.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, PAGES_CACHE))
    return
  }
})

// ─── Strategies ──────────────────────────────────────────────────────────────

/**
 * Stable cache key for an RSC request — strip the volatile `_rsc` param.
 * Accepts an absolute URL, a URL object, or a relative path (the second
 * arg gives a base so precacheShell can pass relative shell routes).
 */
function rscKey(url) {
  const u = new URL(url, self.location.origin)
  u.searchParams.delete('_rsc')
  return u.origin + u.pathname + u.search
}

/**
 * RSC: network-first, fall back to a cached payload. If nothing is cached we
 * return a network error — Next.js reacts by performing a hard navigation,
 * which `networkFirst` then serves from the pages cache.
 */
async function rscStrategy(request, url) {
  const cache = await caches.open(RSC_CACHE)
  const key = rscKey(url)
  try {
    const response = await fetch(request)
    if (response && response.ok) cache.put(key, response.clone())
    return response
  } catch {
    const cached = await cache.match(key, { ignoreVary: true, ignoreSearch: true })
    if (cached) return cached
    return Response.error()
  }
}

/** Navigation: network-first, cached fallback chain when offline. */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request)
    if (response && response.ok) cache.put(request, response.clone())
    return response
  } catch {
    const exact = await cache.match(request, { ignoreVary: true })
    if (exact) return exact
    const ignoreSearch = await cache.match(request, { ignoreVary: true, ignoreSearch: true })
    if (ignoreSearch) return ignoreSearch
    const dashboard = await cache.match('/dashboard', { ignoreVary: true })
    if (dashboard) return dashboard
    const home = await cache.match('/', { ignoreVary: true })
    if (home) return home
    return offlineResponse()
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request, { ignoreVary: true })
  if (cached) return cached
  try {
    const response = await fetch(request)
    if (response && response.ok) cache.put(request, response.clone())
    return response
  } catch {
    // A hashed chunk that was never cached can't be recovered offline.
    return Response.error()
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request, { ignoreVary: true })
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone())
      return response
    })
    .catch(() => null)
  return cached || (await networkPromise) || Response.error()
}

function offlineResponse() {
  return new Response(
    '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · Health Tracker</title><style>body{background:#0a0a0a;color:#f0f0f0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px}h1{font-size:24px;margin:0 0 8px}p{color:#888;margin:0}</style></head><body><div><h1>Offline</h1><p>Open the app while connected, then try again.</p></div></body></html>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )
}
