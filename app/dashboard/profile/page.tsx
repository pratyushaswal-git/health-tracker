import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronRight, User, Target, Activity, RefreshCw, AlertTriangle, Bell, Download } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../_components/tracker-header'
import { SignOutButton } from './sign-out-button'

/**
 * Profile index — a menu of sub-pages. Each sub-page handles a focused
 * section of profile state. Splitting these out keeps any one page short,
 * makes form submissions touch only the relevant columns, and lets us
 * surface a clean overview when the user first lands on /profile.
 */
export default async function ProfileIndexPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const items: { href: string; icon: typeof User; label: string; desc: string }[] = [
    {
      href: '/dashboard/profile/account',
      icon: User,
      label: 'Account',
      desc: 'Name and email',
    },
    {
      href: '/dashboard/profile/targets',
      icon: Target,
      label: 'Daily targets',
      desc: 'Calories, macros, micros, water',
    },
    {
      href: '/dashboard/profile/body',
      icon: Activity,
      label: 'Body stats',
      desc: 'Height, starting weight, goal',
    },
    {
      href: '/dashboard/profile/goals',
      icon: RefreshCw,
      label: 'Recalculate goals',
      desc: 'Re-run BMR/TDEE to reset targets',
    },
    {
      href: '/dashboard/profile/notifications',
      icon: Bell,
      label: 'Reminders',
      desc: 'Daily check-in push notification',
    },
    {
      href: '/dashboard/profile/danger',
      icon: AlertTriangle,
      label: 'Danger zone',
      desc: 'Clear all tracker data',
    },
  ]

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Profile" subtitle={<>Signed in as {user.email}</>} />

        <nav className="space-y-2">
          {items.map(({ href, icon: Icon, label, desc }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-4 bg-surface border border-border rounded-xl px-4 py-4 hover:border-accent/40 active:scale-[0.98] transition-all"
            >
              <Icon size={20} className="text-accent flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-fg-muted truncate">{desc}</p>
              </div>
              <ChevronRight size={18} className="text-fg-muted flex-shrink-0" />
            </Link>
          ))}

          {/* Export is a file download, so it's a plain anchor (full navigation
              to the API route) rather than a client-side <Link>. */}
          <a
            href="/api/export"
            download
            className="flex items-center gap-4 bg-surface border border-border rounded-xl px-4 py-4 hover:border-accent/40 active:scale-[0.98] transition-all"
          >
            <Download size={20} className="text-accent flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">Export my data</p>
              <p className="text-xs text-fg-muted truncate">Download all your logs as JSON</p>
            </div>
            <ChevronRight size={18} className="text-fg-muted flex-shrink-0" />
          </a>
        </nav>

        <SignOutButton />
      </div>
    </main>
  )
}
