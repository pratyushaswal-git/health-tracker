import 'server-only'
import webpush from 'web-push'

let configured = false

function ensureConfigured() {
  if (configured) return
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) {
    throw new Error('Missing VAPID keys (NEXT_PUBLIC_VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY)')
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || 'mailto:admin@healthtracker.app',
    publicKey,
    privateKey,
  )
  configured = true
}

export type StoredSub = { endpoint: string; p256dh: string; auth: string }
export type PushPayload = { title: string; body: string; url?: string; tag?: string }

/**
 * Send one Web Push notification. Returns `gone: true` when the push service
 * reports the subscription is expired/unsubscribed (404/410), so the caller
 * can prune the dead row.
 */
export async function sendPush(
  sub: StoredSub,
  payload: PushPayload,
): Promise<{ ok: boolean; gone: boolean }> {
  ensureConfigured()
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
    )
    return { ok: true, gone: false }
  } catch (e) {
    const status = (e as { statusCode?: number })?.statusCode
    return { ok: false, gone: status === 404 || status === 410 }
  }
}
