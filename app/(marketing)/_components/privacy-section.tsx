import { ShieldCheck, Lock, Download, EyeOff } from 'lucide-react'

const POINTS = [
  {
    icon: ShieldCheck,
    title: 'Row-level isolation',
    desc: 'Every database query is scoped to your user ID via Postgres RLS. Other users cannot read your rows — period.',
  },
  {
    icon: EyeOff,
    title: 'No ads. No analytics. No tracking.',
    desc: 'Zero third-party SDKs in your browser. The only cookie is your auth session.',
  },
  {
    icon: Download,
    title: 'Export anytime',
    desc: 'One click downloads your complete history as JSON. Take it with you whenever.',
  },
  {
    icon: Lock,
    title: 'Encrypted in transit',
    desc: 'HTTPS everywhere. Passwords hashed by Supabase Auth. Push notifications VAPID-signed.',
  },
]

export function PrivacySection() {
  return (
    <section id="privacy" className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="text-center mb-14 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">Privacy</p>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
          Your data, not the product.
        </h2>
        <p className="text-fg-muted leading-relaxed">
          Health data is personal. We don&apos;t sell it, share it, or train on it.
          Hosted in Mumbai (ap-south-1). Yours to export or delete anytime.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {POINTS.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border border-border bg-surface p-6 hover:border-accent/40 transition"
          >
            <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center mb-4">
              <Icon className="w-5 h-5 text-accent" />
            </div>
            <h3 className="font-semibold tracking-tight mb-2">{title}</h3>
            <p className="text-sm text-fg-muted leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
