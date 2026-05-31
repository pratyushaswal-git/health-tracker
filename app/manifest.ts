import type { MetadataRoute } from 'next'

/**
 * PWA manifest. Exposed at /manifest.webmanifest by Next.js.
 *
 * Once this is live and the icons (icon.tsx, apple-icon.tsx) are in place,
 * Chrome / Edge / Safari will offer "Add to Home Screen" / "Install".
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Health Tracker',
    short_name: 'Health Tracker',
    description: 'Personal health & fitness tracking — water, meals, workout, sleep, energy, meditation.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0a0a0a',
    theme_color: '#0a0a0a',
    categories: ['health', 'fitness', 'lifestyle'],
    icons: [
      {
        src: '/icon.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  }
}
