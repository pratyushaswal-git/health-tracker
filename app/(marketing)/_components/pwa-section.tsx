import { Smartphone, WifiOff, BellRing } from 'lucide-react'
import { PhoneMockup } from './mockups/phone-mockup'
import { WaterMockup } from './mockups/water-mockup'

export function PwaSection() {
  return (
    <section className="bg-surface/30 border-y border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center">
        <div className="order-2 lg:order-1">
          <PhoneMockup>
            <WaterMockup glasses={14} />
            <div className="rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 flex items-center gap-2">
              <BellRing className="w-3.5 h-3.5 text-accent flex-shrink-0" />
              <p className="text-[11px] leading-snug">
                <span className="font-semibold">Health Tracker</span>
                <br />
                <span className="text-fg-muted">3 check-ins left for today.</span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-surface px-3 py-2 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-fg-muted">
                <WifiOff className="w-3 h-3" /> Offline · 2 pending
              </span>
              <span className="text-accent">Will sync</span>
            </div>
          </PhoneMockup>
        </div>

        <div className="order-1 lg:order-2">
          <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">PWA</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-5">
            Installs like an app.
            <br />
            Works without internet.
          </h2>
          <p className="text-fg-muted leading-relaxed mb-8">
            Add to home screen on iOS or Android in two taps. Logs queue locally
            via IndexedDB when you&apos;re offline and sync the moment you&apos;re back online.
            A gentle daily push reminder keeps you honest.
          </p>

          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <Smartphone className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">Install in two taps</h4>
                <p className="text-sm text-fg-muted">Safari → Share → Add to Home Screen. Chrome shows a native prompt.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <WifiOff className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">Offline-first writes</h4>
                <p className="text-sm text-fg-muted">Tap a glass on the subway; it syncs when you&apos;re back on Wi-Fi.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <BellRing className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">One daily reminder</h4>
                <p className="text-sm text-fg-muted">VAPID web push at 7 PM IST. No spam, opt-in only.</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
