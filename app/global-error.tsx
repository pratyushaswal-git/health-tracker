'use client'

// Last-resort boundary for errors thrown in the root layout itself. It replaces
// the entire document, so the root layout (and its globals.css import) is
// bypassed — styles are inlined here to guarantee a usable dark fallback.

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          padding: '1.5rem',
          textAlign: 'center',
          background: '#0a0a0a',
          color: '#f0f0f0',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>
          Something went wrong
        </h1>
        <p style={{ color: '#888888', fontSize: '0.875rem', margin: 0, maxWidth: '20rem' }}>
          The app hit an unexpected error. Reloading usually fixes it.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            background: '#c8ff00',
            color: '#0a0a0a',
            border: 'none',
            borderRadius: '0.375rem',
            padding: '0.625rem 1.5rem',
            fontWeight: 600,
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  )
}
