/**
 * Behavioural test for public/sw.js.
 *
 * Mocks the Service Worker global scope (self, caches, fetch), loads the real
 * sw.js, runs its install handler against a fake server, then fires offline
 * fetch events and asserts the SW serves the right cached response.
 *
 * Run: node scripts/test-sw.mjs
 *
 * This specifically guards the regression where in-app (RSC) navigation
 * failed offline because the RSC cache was never populated — leaving the
 * user stuck on the dashboard.
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import vm from 'node:vm'

const ORIGIN = 'http://localhost:3000'
const here = dirname(fileURLToPath(import.meta.url))
const swSource = readFileSync(join(here, '..', 'public', 'sw.js'), 'utf8')

// Read the cache version straight from sw.js so this test never goes stale
// when CACHE_VERSION is bumped.
const VERSION = (swSource.match(/CACHE_VERSION\s*=\s*'([^']+)'/) || [])[1]
if (!VERSION) { console.error('Could not read CACHE_VERSION from sw.js'); process.exit(1) }
const OLD_VERSION = 'v' + (Number(VERSION.replace('v', '')) - 1)

const abs = (u) => new URL(u, ORIGIN).href

// ─── Fake server ─────────────────────────────────────────────────────────────
let online = true

const SHELL = [
  '/', '/dashboard', '/login',
  '/dashboard/water', '/dashboard/meals', '/dashboard/workout',
  '/dashboard/sleep', '/dashboard/weight',
  '/dashboard/measurements', '/dashboard/energy',
  '/dashboard/meditation', '/dashboard/supplements',
  '/dashboard/analytics', '/dashboard/profile',
]

function htmlFor(pathname) {
  const name = pathname === '/' ? 'root' : pathname.replace(/\//g, '_')
  return `<!doctype html><html><head>` +
    `<link href="/_next/static/css/app.css" rel="stylesheet"/>` +
    `<script src="/_next/static/chunks/webpack-shared.js"></script>` +
    `<script src="/_next/static/chunks/main-shared.js"></script>` +
    `<script src="/_next/static/chunks/page${name}.js"></script>` +
    `</head><body>PAGE_CONTENT:${pathname}</body></html>`
}

function mockFetch(input, init = {}) {
  if (!online) return Promise.reject(new Error('offline'))

  let urlStr
  if (typeof input === 'string') urlStr = input
  else if (input instanceof URL) urlStr = input.href
  else urlStr = input.url

  const rawHeaders = (input && input.headers) || init.headers
  const headers = rawHeaders instanceof Headers ? rawHeaders : new Headers(rawHeaders || {})

  const u = new URL(urlStr, ORIGIN)
  const path = u.pathname

  if (path.startsWith('/_next/static/')) {
    return Promise.resolve(
      new Response(`/* chunk ${path} */`, {
        status: 200,
        headers: { 'content-type': 'application/javascript' },
      }),
    )
  }

  if (SHELL.includes(path)) {
    if (headers.get('RSC') === '1') {
      return Promise.resolve(
        new Response(`RSC_PAYLOAD:${path}`, {
          status: 200,
          headers: { 'content-type': 'text/x-component' },
        }),
      )
    }
    return Promise.resolve(
      new Response(htmlFor(path), {
        status: 200,
        headers: { 'content-type': 'text/html' },
      }),
    )
  }

  return Promise.resolve(new Response('not found', { status: 404 }))
}

// ─── Mock Cache API ──────────────────────────────────────────────────────────
class MockCache {
  constructor() { this.store = new Map() }

  async put(req, res) {
    const key = typeof req === 'string' ? abs(req) : abs(req.url)
    this.store.set(key, res)
  }

  async match(req, opts = {}) {
    const target = abs(typeof req === 'string' ? req : req.url)
    if (opts.ignoreSearch) {
      const tp = new URL(target)
      for (const [k, v] of this.store) {
        const kp = new URL(k)
        if (kp.origin === tp.origin && kp.pathname === tp.pathname) return v.clone()
      }
      return undefined
    }
    const v = this.store.get(target)
    return v ? v.clone() : undefined
  }

  async delete(req) {
    return this.store.delete(abs(typeof req === 'string' ? req : req.url))
  }
}

class MockCacheStorage {
  constructor() { this.caches = new Map() }
  async open(name) {
    if (!this.caches.has(name)) this.caches.set(name, new MockCache())
    return this.caches.get(name)
  }
  async keys() { return [...this.caches.keys()] }
  async delete(name) { return this.caches.delete(name) }
  async has(name) { return this.caches.has(name) }
  async match(req) {
    for (const c of this.caches.values()) {
      const m = await c.match(req)
      if (m) return m
    }
    return undefined
  }
}

// ─── SW global scope ─────────────────────────────────────────────────────────
const handlers = {}
const cacheStorage = new MockCacheStorage()

// Captures for push-notification assertions.
const shown = []        // { title, options }
const openedWindows = [] // urls
let windowClients = []   // simulated open app windows

const self = {
  location: { origin: ORIGIN },
  addEventListener: (type, fn) => { handlers[type] = fn },
  skipWaiting: () => {},
  registration: {
    showNotification: (title, options) => { shown.push({ title, options }) },
  },
  clients: {
    claim: async () => {},
    matchAll: async () => windowClients,
    openWindow: async (url) => { openedWindows.push(url); return { url } },
  },
}

const context = {
  self,
  caches: cacheStorage,
  fetch: mockFetch,
  URL,
  Response,
  Request,
  Headers,
  console,
  setTimeout,
  clearTimeout,
}

vm.createContext(context)
vm.runInContext(swSource, context)

// ─── Test helpers ────────────────────────────────────────────────────────────
let passed = 0
let failed = 0

function ok(name, cond) {
  if (cond) { passed++; console.log(`  PASS  ${name}`) }
  else { failed++; console.log(`  FAIL  ${name}`) }
}

function makeRequest({ url, mode = 'cors', destination = 'empty', headers = {} }) {
  return {
    url: abs(url),
    method: 'GET',
    mode,
    destination,
    headers: new Headers(headers),
  }
}

async function fireFetch(request) {
  let responded
  const event = { request, respondWith: (p) => { responded = p } }
  handlers.fetch(event)
  return responded ? await responded : undefined
}

// ─── Run ─────────────────────────────────────────────────────────────────────
console.log('\nService Worker behavioural test\n')

// 1. Install (online) — should pre-cache HTML, RSC and static chunks.
online = true
{
  let installPromise
  handlers.install({ waitUntil: (p) => { installPromise = p } })
  await installPromise
}

const pages = await cacheStorage.open(`ht-pages-${VERSION}`)
const rsc = await cacheStorage.open(`ht-rsc-${VERSION}`)
const statics = await cacheStorage.open(`ht-static-${VERSION}`)

console.log('Install — pre-cache coverage')
ok('all 14 shell routes cached as HTML', pages.store.size === 14)
ok('all 14 shell routes cached as RSC', rsc.store.size === 14)
ok('static chunks cached', statics.store.size >= 4)
ok(
  'per-route chunk cached (page_dashboard_water.js)',
  [...statics.store.keys()].some((k) => k.includes('page_dashboard_water.js')),
)

// 2. Go offline — the real test.
online = false
console.log('\nOffline — full-document navigation')

for (const route of ['/dashboard/water', '/dashboard/meditation', '/dashboard/supplements']) {
  const res = await fireFetch(makeRequest({ url: route, mode: 'navigate', destination: 'document' }))
  const body = res ? await res.text() : ''
  ok(`navigate ${route} → serves that page`, body.includes(`PAGE_CONTENT:${route}`))
}

console.log('\nOffline — in-app RSC navigation (the regression)')

for (const route of ['/dashboard/analytics', '/dashboard/workout', '/dashboard/profile', '/dashboard/energy']) {
  const res = await fireFetch(
    makeRequest({ url: `${route}?_rsc=abc123`, headers: { RSC: '1' } }),
  )
  const body = res ? await res.text() : ''
  ok(`RSC ${route} → serves that route's payload`, body.includes(`RSC_PAYLOAD:${route}`))
}

// RSC with extra query params — should still resolve via ignoreSearch.
{
  const res = await fireFetch(
    makeRequest({ url: '/dashboard/analytics?load=1&_rsc=zzz', headers: { RSC: '1' } }),
  )
  const body = res ? await res.text() : ''
  ok('RSC /dashboard/analytics?load=1 → resolves (ignoreSearch)', body.includes('RSC_PAYLOAD:/dashboard/analytics'))
}

console.log('\nOffline — fallbacks + static assets')

{
  const res = await fireFetch(makeRequest({ url: '/_next/static/chunks/page_dashboard_water.js', destination: 'script' }))
  const body = res ? await res.text() : ''
  ok('static chunk served from cache', body.includes('chunk'))
}

{
  const res = await fireFetch(makeRequest({ url: '/dashboard/does-not-exist', mode: 'navigate', destination: 'document' }))
  const body = res ? await res.text() : ''
  ok('uncached route → falls back to /dashboard', body.includes('PAGE_CONTENT:/dashboard'))
}

{
  // RSC miss for a route never cached → Response.error() (type 'error').
  const res = await fireFetch(makeRequest({ url: '/dashboard/ghost?_rsc=q', headers: { RSC: '1' } }))
  ok('uncached RSC route → returns an error response', res && res.type === 'error')
}

console.log('\nOnline — network-first refresh')
online = true
{
  const res = await fireFetch(makeRequest({ url: '/dashboard/sleep', mode: 'navigate', destination: 'document' }))
  const body = res ? await res.text() : ''
  ok('online navigate fetches fresh page', body.includes('PAGE_CONTENT:/dashboard/sleep'))
}

console.log('\nActivate — stale cache cleanup')
{
  await cacheStorage.open(`ht-pages-${OLD_VERSION}`) // simulate an old cache
  let activatePromise
  handlers.activate({ waitUntil: (p) => { activatePromise = p } })
  await activatePromise
  ok(`old ${OLD_VERSION} cache deleted`, !(await cacheStorage.has(`ht-pages-${OLD_VERSION}`)))
  ok(`current ${VERSION} cache kept`, await cacheStorage.has(`ht-pages-${VERSION}`))
}

console.log('\nPush — notification display')
{
  // Fire a push event with a JSON payload.
  let p
  handlers.push({
    data: { json: () => ({ title: 'Health Tracker', body: '2 check-ins left today.', url: '/dashboard', tag: 'daily-reminder' }) },
    waitUntil: (x) => { p = x },
  })
  if (p) await p
  ok('push shows a notification', shown.length === 1)
  ok('notification uses payload title', shown[0]?.title === 'Health Tracker')
  ok('notification uses payload body', shown[0]?.options?.body?.includes('2 check-ins'))
  ok('notification carries deep-link url', shown[0]?.options?.data?.url === '/dashboard')
}

{
  // Push with no data → falls back to defaults (no throw).
  shown.length = 0
  let p
  handlers.push({ data: null, waitUntil: (x) => { p = x } })
  if (p) await p
  ok('push with no payload still shows a default notification', shown.length === 1)
}

console.log('\nNotificationclick — focus / open')
{
  // No open windows → opens a new one at the deep link.
  windowClients = []
  openedWindows.length = 0
  let closed = false
  let p
  handlers.notificationclick({
    notification: { data: { url: '/dashboard' }, close: () => { closed = true } },
    waitUntil: (x) => { p = x },
  })
  if (p) await p
  ok('notificationclick closes the notification', closed)
  ok('notificationclick opens a window when none focused', openedWindows.includes('/dashboard'))
}

{
  // An existing matching window → focuses it instead of opening a new one.
  let focused = false
  windowClients = [{ url: abs('/dashboard'), focus: () => { focused = true } }]
  openedWindows.length = 0
  let p
  handlers.notificationclick({
    notification: { data: { url: '/dashboard' }, close: () => {} },
    waitUntil: (x) => { p = x },
  })
  if (p) await p
  ok('notificationclick focuses an existing window', focused && openedWindows.length === 0)
}

// ─── Summary ─────────────────────────────────────────────────────────────────
console.log(`\n${passed} passed, ${failed} failed\n`)
process.exit(failed > 0 ? 1 : 0)
