import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Healthtracker',
  description: 'Personal health & fitness tracking',
  // PWA / iOS standalone metadata
  applicationName: 'Healthtracker',
  appleWebApp: {
    capable: true,
    title: 'Healthtracker',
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
        {children}
        {/* Register service worker for offline caching + faster repeat loads */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if('serviceWorker'in navigator){navigator.serviceWorker.register('/sw.js')}`,
          }}
        />
      </body>
    </html>
  )
}
