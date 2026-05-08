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

const CACHE_VERSION = 'v2'
const STATIC_CACHE  = `ht-static-${CACHE_VERSION}`
const PAGES_CACHE   = `ht-pages-${CACHE_VERSION}`
const IMAGE_CACHE   = `ht-images-${CACHE_VERSION}`

const ALL_CACHES = [STATIC_CACHE, PAGES_CACHE, IMAGE_CACHE]

// ─── Install ─────────────────────────────────────────────────────────────────
self.addEventListener('install', (event) => {
  // Take over immediately without waiting for old SW to be removed
  self.skipWaiting()

  event.waitUntil(
    caches.open(PAGES_CACHE).then((cache) =>
      // Pre-cache the app shell pages
      cache.addAll([
        '/', '/dashboard', '/login',
        '/dashboard/water', '/dashboard/meals', '/dashboard/workout',
        '/dashboard/sleep', '/dashboard/weight',
      ])
    ).catch(() => { /* offline during install — ok */ })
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
    // Offline — return cached page if available, otherwise cached /dashboard fallback
    const cached = await cache.match(request)
    if (cached) return cached
    const fallback = await cache.match('/dashboard')
    if (fallback) return fallback
    return new Response('<h1>You are offline</h1><p>Open the app when you have a connection.</p>', {
      headers: { 'Content-Type': 'text/html' },
    })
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

