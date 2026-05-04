import { ImageResponse } from 'next/og'

// Next.js generates this at build time and serves it at /icon as PNG.
// Used in <link rel="icon"> and the PWA manifest.

export const size = { width: 192, height: 192 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#0a0a0a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 38,
          border: '4px solid #c8ff00',
        }}
      >
        <div
          style={{
            color: '#c8ff00',
            fontSize: 128,
            fontWeight: 900,
            fontFamily: 'system-ui, -apple-system, "Helvetica Neue", sans-serif',
            letterSpacing: -8,
            lineHeight: 1,
          }}
        >
          H
        </div>
      </div>
    ),
    size,
  )
}
