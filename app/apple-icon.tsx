import { ImageResponse } from 'next/og'

// iOS-specific home-screen icon. Served at /apple-icon as PNG.
// iOS doesn't apply rounded-corner masks to apple-icon, so we render
// a solid square (no border-radius) — iOS will apply its own squircle mask.

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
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
        }}
      >
        <div
          style={{
            color: '#c8ff00',
            fontSize: 124,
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
