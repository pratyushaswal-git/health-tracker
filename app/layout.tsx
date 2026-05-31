import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { SplashScreen } from './splash-screen'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap', // show fallback text immediately, swap when font loads (no FOIT)
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Health Tracker',
  description: 'Personal health & fitness tracking',
  // PWA / iOS standalone metadata
  applicationName: 'Health Tracker',
  appleWebApp: {
    capable: true,
    title: 'Health Tracker',
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  width: 'device-width',
  initialScale: 1,
  // Allow safe-area-inset-* CSS env vars to fill notched/home-indicator zones.
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Resource hints — let the browser begin DNS + TLS to Supabase while
  // the JS bundle is still parsing. Saves ~100–300ms on cold loads,
  // because the first Supabase query no longer pays full handshake cost.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {supabaseUrl && (
          <>
            <link rel="preconnect" href={supabaseUrl} crossOrigin="" />
            <link rel="dns-prefetch" href={supabaseUrl} />
          </>
        )}
      </head>
      <body className="min-h-full bg-bg text-fg">
        <SplashScreen />
        {children}
        {/*
          Service worker is registered ONLY in production builds.

          In `next dev`, navigation requests return streamed RSC payloads
          rather than full HTML, so caching them would store something the
          browser can't render offline. HMR also conflicts with the SW's
          aggressive cache-first behaviour on static assets.

          To test offline behaviour locally: `npm run build && npm start`.

          In dev we proactively unregister any prior SW + clear its caches,
          so devs who previously hit a buggy SW aren't permanently broken.
        */}
        {process.env.NODE_ENV === 'production' ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `if('serviceWorker'in navigator){navigator.serviceWorker.register('/sw.js')}`,
            }}
          />
        ) : (
          <script
            dangerouslySetInnerHTML={{
              __html: `if('serviceWorker'in navigator){navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister()));if(window.caches)caches.keys().then(ks=>ks.forEach(k=>caches.delete(k)))}`,
            }}
          />
        )}
      </body>
    </html>
  )
}
