import type { NextConfig } from 'next'

// Supabase origin (and its realtime wss variant) must be allowed in connect-src
// so the browser client can reach the REST/auth endpoints.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const supabaseConnect = supabaseUrl
  ? `${supabaseUrl} ${supabaseUrl.replace('https://', 'wss://')}`
  : ''

// Content-Security-Policy. Shipped as Report-Only first (see headers() below)
// so we can watch for violations in prod before enforcing — the Next.js inline
// runtime + service worker + Tailwind's injected styles all need to be cleared.
const csp = [
  `default-src 'self'`,
  // Next injects small inline bootstrap scripts; no external script origins.
  `script-src 'self' 'unsafe-inline'`,
  // Tailwind / React inline styles.
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' data: blob:`,
  `font-src 'self' data:`,
  `connect-src 'self' ${supabaseConnect}`.trim(),
  `worker-src 'self'`,
  `manifest-src 'self'`,
  `frame-ancestors 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `object-src 'none'`,
].join('; ')

const securityHeaders = [
  // Force HTTPS for two years, including subdomains.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // No framing — clickjacking protection (also covered by CSP frame-ancestors).
  { key: 'X-Frame-Options', value: 'DENY' },
  // Don't let browsers MIME-sniff responses.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Send only the origin on cross-origin navigations.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // No access to powerful features we never use.
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  // Report-Only for now — flip to 'Content-Security-Policy' to enforce after a
  // verified prod deploy with no violations (test PWA install + offline first).
  { key: 'Content-Security-Policy-Report-Only', value: csp },
]

const nextConfig: NextConfig = {
  // Remove X-Powered-By: Next.js header from every response
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  compiler: {
    // Strip every console.* call from production bundles except errors and
    // warnings. Smaller JS, faster parse on the client.
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },
  experimental: {
    // Tree-shake lucide-react down to only the ~10 icons actually used,
    // instead of potentially bundling all ~500.
    optimizePackageImports: ['lucide-react'],
  },
}

export default nextConfig
