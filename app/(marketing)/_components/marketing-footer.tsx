import Image from 'next/image'
import Link from 'next/link'
import { Mail, Globe } from 'lucide-react'

const CONTACT = {
  email: 'pratyush.aswal@gmail.com',
  website: 'https://pratyush-software-portfolio.vercel.app/',
  linkedin: 'https://www.linkedin.com/in/pratyush-aswal/',
  x: 'https://x.com/PratyTech',
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.91l-5.41-7.07L4.5 22H1.244l8.04-9.19L1 2h7.09l4.89 6.46L18.244 2Zm-1.21 18h1.93L7.06 4H5.04l11.99 16Z" />
    </svg>
  )
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.95v5.66H9.36V9h3.41v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0z" />
    </svg>
  )
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2.5 mb-3">
            <Image
              src="/HealthTrackerIcon.png"
              alt=""
              width={32}
              height={32}
              className="rounded-md"
            />
            <span className="font-semibold tracking-tight">Health Tracker</span>
          </div>
          <p className="text-sm text-fg-muted leading-relaxed">
            A mobile-first PWA for tracking nine daily health signals. Free, private, offline-first.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider text-fg-muted mb-3">Product</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/#features" className="text-fg hover:text-accent transition">Features</a></li>
            <li><a href="/#insights" className="text-fg hover:text-accent transition">Insights</a></li>
            <li><a href="/#pricing" className="text-fg hover:text-accent transition">Pricing</a></li>
            <li><Link href="/signup" className="text-fg hover:text-accent transition">Sign up</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider text-fg-muted mb-3">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/terms" className="text-fg hover:text-accent transition">Terms of Use</Link></li>
            <li><Link href="/privacy" className="text-fg hover:text-accent transition">Privacy Policy</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider text-fg-muted mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2 text-fg hover:text-accent transition">
                <Mail className="w-4 h-4" /> Email
              </a>
            </li>
            <li>
              <a href={CONTACT.website} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-fg hover:text-accent transition">
                <Globe className="w-4 h-4" /> Portfolio
              </a>
            </li>
            <li>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-fg hover:text-accent transition">
                <LinkedinIcon className="w-4 h-4" /> LinkedIn
              </a>
            </li>
            <li>
              <a href={CONTACT.x} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-fg hover:text-accent transition">
                <XIcon className="w-4 h-4" /> X / Twitter
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-fg-muted">
          <p>© {new Date().getFullYear()} Pratyush Aswal · Built with Next.js + Supabase</p>
          <p className="flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            All systems operational
          </p>
        </div>
      </div>
    </footer>
  )
}

export { CONTACT, XIcon, LinkedinIcon }
