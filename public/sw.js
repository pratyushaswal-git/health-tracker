// Health Tracker — Service Worker
// Strategy:
//   • Static assets (_next/static/**) — cache-first, very long TTL (content-hashed)
//   • Images                          — stale-while-revalidate
//   • Navigation (HTML pages)         — network-first (cache used only when offline)
//   • Supabase / external API calls   — network-only (never cache auth tokens)
//
// Note on navigation strategy: stale-while-revalidate would feel faster for
// repeat visits but would briefly show User A's cached dashboard to User B
// after a session swap. Keeping network-first preserves correctness for
// multi-user contexts; cached pages are still served when fully offline.

const CACHE_VERSION = 'v4'
const STATIC_CACHE  = `ht-static-${CACHE_VERSION}`
const PAGES_CACHE   = `ht-pages-${CACHE_VERSION}`
const IMAGE_CACHE   = `ht-images-${CACHE_VERSION}`

const ALL_CACHES = [STATIC_CACHE, PAGES_CACHE, IMAGE_CACHE]

// ─── Install ─────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  // Take over immediately without waiting for old SW to be removed
  self.skipWaiting()

  // Pre-cache the app shell. Per-URL with individual catch so one 404 (or
  // a route the server hasn't rendered yet) doesn't fail the entire install.
  const SHELL = [
    '/', '/dashboard', '/login',
    '/dashboard/water', '/dashboard/meals', '/dashboard/workout',
    '/dashboard/sleep', '/dashboard/weight',
    '/dashboard/measurements', '/dashboard/energy',
    '/dashboard/meditation', '/dashboard/supplements',
    '/dashboard/analytics', '/dashboard/profile',
  ]
  event.waitUntil(
    caches.open(PAGES_CACHE).then((cache) =>
      Promise.all(
        SHELL.map((url) =>
          fetch(url)
            .then((response) => {
              if (response && response.ok) return cache.put(url, response)
            })
            .catch(() => { /* ignore — first real visit will cache it */ })
        )
      )
    )
  )
})

// ─── Activate ────────────────────────────────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => !ALL_CACHES.includes(key))
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  )
})

// ─── Fetch ───────────────────────────────────────────────────────────────────
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only handle same-origin + https requests
  if (url.origin !== self.location.origin) return

  // Never intercept Supabase/API calls — they need live auth tokens
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/')) return

  // Next.js static assets: content-hashed → cache forever (cache-first)
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(request, STATIC_CACHE))
    return
  }

  // Images: stale-while-revalidate
  if (
    request.destination === 'image' ||
    url.pathname.startsWith('/_next/image')
  ) {
    event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE))
    return
  }

  // Navigation (HTML): network-first, cached fallback only when offline.
  // See comment block at the top for why we don't use stale-while-revalidate.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, PAGES_CACHE))
    return
  }
})

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request)
    if (response.ok) cache.put(request, response.clone())
    return response
  } catch {
    // Offline — exact match → /dashboard → home → bare message.
    const cached = await cache.match(request)
    if (cached) return cached
    const dashboard = await cache.match('/dashboard')
    if (dashboard) return dashboard
    const home = await cache.match('/')
    if (home) return home
    return new Response(
      '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · Health Tracker</title><style>body{background:#0a0a0a;color:#f0f0f0;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;text-align:center;padding:24px}h1{font-size:24px;margin:0 0 8px}p{color:#888;margin:0}</style></head><body><div><h1>Offline</h1><p>Open the app while connected, then try again.</p></div></body></html>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    )
  }
}

// ─── Strategies ──────────────────────────────────────────────────────────────

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) {
    const cache = await caches.open(cacheName)
    cache.put(request, response.clone())
  }
  return response
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const networkPromise = fetch(request).then((response) => {
    if (response.ok) cache.put(request, response.clone())
    return response
  }).catch(() => null)
  return cached || await networkPromise
}

