import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Remove X-Powered-By: Next.js header from every response
  poweredByHeader: false,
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
