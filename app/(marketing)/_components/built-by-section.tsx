import Image from 'next/image'
import Link from 'next/link'
import { Mail, Globe, ArrowUpRight } from 'lucide-react'
import { CONTACT, XIcon, LinkedinIcon } from './marketing-footer'

const STACK = [
  'Next.js 16', 'TypeScript', 'Tailwind v4',
  'Supabase', 'Postgres + RLS', 'Vercel',
  'PWA', 'Web Push', 'Recharts',
]

export function BuiltBySection({ isAuthed }: { isAuthed: boolean }) {
  return (
    <section id="built-by" className="max-w-5xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
      <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(60% 80% at 100% 0%, rgba(200,255,0,0.10) 0%, transparent 60%)',
          }}
          aria-hidden
        />

        <div className="relative grid lg:grid-cols-[auto_1fr] gap-8 items-start">
          <div className="flex lg:block items-center gap-4">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-accent/40 bg-bg flex-shrink-0">
              <Image
                src="/HealthTrackerIcon.png"
                alt="Pratyush"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            <div className="lg:hidden">
              <p className="text-xs uppercase tracking-[0.2em] text-accent">Built by</p>
              <p className="text-lg font-bold tracking-tight">Pratyush Aswal</p>
            </div>
          </div>

          <div>
            <p className="hidden lg:block text-xs uppercase tracking-[0.2em] text-accent mb-2">Built by</p>
            <h2 className="hidden lg:block text-3xl font-bold tracking-tight mb-4">
              Pratyush Aswal · Software Developer
            </h2>

            <p className="text-fg-muted leading-relaxed mb-6">
              I designed, built, and ship this app solo — every screen, every query,
              every animation. If you&apos;re a founder or a team that needs a clean,
              fast, mobile-first SaaS or internal tool delivered end-to-end,
              I&apos;d love to help.
            </p>

            <div className="flex flex-wrap gap-1.5 mb-7">
              {STACK.map((tech) => (
                <span
                  key={tech}
                  className="text-[11px] font-mono px-2 py-1 rounded-md bg-bg/60 border border-border text-fg-muted"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-bg text-sm font-semibold hover:opacity-90 active:scale-95 transition"
              >
                <Mail className="w-4 h-4" /> {CONTACT.email}
              </a>
              <a
                href={CONTACT.website}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-accent/60 text-sm font-medium active:scale-95 transition"
              >
                <Globe className="w-4 h-4" /> Portfolio <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-accent/60 text-sm font-medium active:scale-95 transition"
              >
                <LinkedinIcon className="w-4 h-4" /> LinkedIn <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
              <a
                href={CONTACT.x}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border hover:border-accent/60 text-sm font-medium active:scale-95 transition"
              >
                <XIcon className="w-4 h-4" /> @PratyTech <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-border">
              <p className="text-xs text-fg-muted mb-3">For users who just came here to track their health:</p>
              <Link
                href={isAuthed ? '/dashboard' : '/signup'}
                className="inline-flex items-center gap-2 text-accent font-semibold hover:opacity-80 transition"
              >
                {isAuthed ? 'Open your dashboard' : 'Start tracking — free'}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
