'use client'

import { useEffect, useState } from 'react'
import { Bell, BellOff, Loader2 } from 'lucide-react'
import { saveSubscription, removeSubscription } from './actions'
import { tap, success } from '@/lib/haptics'

// VAPID public key is inlined at build time (NEXT_PUBLIC_ prefix).
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

type Status =
  | 'loading'      // checking support + current state
  | 'unsupported'  // browser/SW can't do push (incl. dev with no SW)
  | 'denied'       // permission blocked at the OS/browser level
  | 'off'          // supported, not subscribed
  | 'on'           // subscribed
  | 'working'      // mid subscribe/unsubscribe

/** Convert a base64url VAPID key to the Uint8Array the Push API expects. */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const arr = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
  return arr
}

export function NotificationsClient() {
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function init() {
      const supported =
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window
      if (!supported || !VAPID_PUBLIC_KEY) {
        if (!cancelled) setStatus('unsupported')
        return
      }
      if (Notification.permission === 'denied') {
        if (!cancelled) setStatus('denied')
        return
      }
      // The SW is only registered in production builds, so in `next dev` there
      // is no registration and push can't be enabled. Treat that as unsupported.
      const reg = await navigator.serviceWorker.getRegistration()
      if (!reg) {
        if (!cancelled) setStatus('unsupported')
        return
      }
      const existing = await reg.pushManager.getSubscription()
      if (!cancelled) setStatus(existing ? 'on' : 'off')
    }
    init().catch(() => { if (!cancelled) setStatus('unsupported') })
    return () => { cancelled = true }
  }, [])

  async function enable() {
    setError(null)
    tap()
    setStatus('working')
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'off')
        return
      }
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        // Cast: the DOM lib types want ArrayBufferView<ArrayBuffer>; our typed
        // array is structurally a valid BufferSource.
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY!) as BufferSource,
      })
      const json = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } }
      const res = await saveSubscription({
        endpoint: json.endpoint ?? sub.endpoint,
        p256dh: json.keys?.p256dh ?? '',
        auth: json.keys?.auth ?? '',
      })
      if (!res.ok) {
        setError(res.error ?? 'Could not save subscription')
        await sub.unsubscribe().catch(() => {})
        setStatus('off')
        return
      }
      success()
      setStatus('on')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not enable reminders')
      setStatus('off')
    }
  }

  async function disable() {
    setError(null)
    tap()
    setStatus('working')
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await removeSubscription(sub.endpoint)
        await sub.unsubscribe().catch(() => {})
      }
      setStatus('off')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not disable reminders')
      setStatus('on')
    }
  }

  // ---- render --------------------------------------------------------------

  if (status === 'loading') {
    return <div className="h-32 rounded-xl animate-shimmer border border-border" />
  }

  if (status === 'unsupported') {
    return (
      <div className="bg-surface border border-border rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-fg-muted">
          <BellOff size={18} />
          <p className="text-sm font-semibold">Reminders unavailable</p>
        </div>
        <p className="text-xs text-fg-muted leading-relaxed">
          Push reminders need the installed app (Add to Home Screen) and aren&apos;t
          available in the local dev server. Install the app or open the deployed
          site, then come back here.
        </p>
      </div>
    )
  }

  if (status === 'denied') {
    return (
      <div className="bg-surface border border-border rounded-xl p-5 space-y-2">
        <div className="flex items-center gap-2 text-red-400">
          <BellOff size={18} />
          <p className="text-sm font-semibold">Notifications blocked</p>
        </div>
        <p className="text-xs text-fg-muted leading-relaxed">
          You&apos;ve blocked notifications for this site. Re-enable them in your
          browser&apos;s site settings, then reload this page.
        </p>
      </div>
    )
  }

  const on = status === 'on'
  const working = status === 'working'

  return (
    <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className={`rounded-full p-2 shrink-0 ${on ? 'bg-accent/10' : 'bg-bg border border-border'}`}>
          {on ? <Bell size={20} className="text-accent" /> : <BellOff size={20} className="text-fg-muted" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Daily check-in reminder</p>
          <p className="mt-0.5 text-xs text-fg-muted leading-relaxed">
            {on
              ? 'On — we’ll nudge you in the evening if you haven’t finished your check-ins.'
              : 'Get one gentle evening reminder on days you haven’t logged everything.'}
          </p>
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-400 border border-red-500/30 rounded-md p-2 bg-red-500/5">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={on ? disable : enable}
        disabled={working}
        className={`w-full rounded-md py-2.5 font-semibold transition-all active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 ${
          on
            ? 'bg-bg border border-border hover:border-red-500/50 text-fg'
            : 'bg-accent text-bg hover:opacity-90'
        }`}
      >
        {working && <Loader2 size={16} className="animate-spin" />}
        {working ? 'Working…' : on ? 'Turn off reminders' : 'Enable reminders'}
      </button>
    </div>
  )
}
