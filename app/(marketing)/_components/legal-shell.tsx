import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export function LegalShell({
  title,
  effective,
  children,
}: {
  title: string
  effective: string
  children: React.ReactNode
}) {
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-accent transition mb-8"
      >
        <ChevronLeft className="w-4 h-4" /> Back to home
      </Link>

      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">{title}</h1>
      <p className="text-fg-muted text-sm mb-12">Effective {effective}</p>

      <div className="space-y-10 text-fg leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:mb-3 [&_h2]:mt-0 [&_p]:text-fg-muted [&_p]:leading-relaxed [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-fg-muted [&_ul]:space-y-1.5 [&_li]:marker:text-accent/60">
        {children}
      </div>

      <div className="mt-16 pt-8 border-t border-border text-sm text-fg-muted">
        Questions? Email{' '}
        <a href="mailto:pratyush.aswal@gmail.com" className="text-accent underline">
          pratyush.aswal@gmail.com
        </a>
        .
      </div>
    </article>
  )
}

export function Section({ children }: { children: React.ReactNode }) {
  return <section>{children}</section>
}
