import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Remove X-Powered-By: Next.js header from every response
  poweredByHeader: false,
  experimental: {
    // Tree-shake lucide-react down to only the ~10 icons actually used,
    // instead of potentially bundling all ~500.
    optimizePackageImports: ['lucide-react'],
  },
}

export default nextConfig
