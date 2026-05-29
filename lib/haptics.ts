/**
 * Thin wrapper around navigator.vibrate() for tactile feedback on taps
 * and success events. Silently no-ops on:
 *   - iOS Safari (vibrate API not supported)
 *   - Browsers without the API
 *   - Users who prefer reduced motion (vibration = motion)
 */

function vibrate(pattern: number[]) {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    // Permission denied or API unavailable — silently ignore
  }
}

/** Short, light tap: 8ms. Use on every discrete selection (glass, toggle, pill). */
export function tap() {
  vibrate([8])
}

/** Two-pulse success: use on completed saves (meditation done, session saved). */
export function success() {
  vibrate([20, 60, 20])
}
