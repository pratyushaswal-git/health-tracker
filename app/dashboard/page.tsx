import { Suspense } from 'react'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { getDashboardProfile } from './_components/get-profile'
import { DashboardCards, DashboardCardsSkeleton } from './_components/dashboard-cards'
import { CelebrationBanner } from './_components/celebration-banner'
import { DailyTip } from './_components/daily-tip'
import { ShareButton } from './_components/share-button'
import { StreakBadge } from './_components/streak-badge'

// Streams the greeting once the profile query resolves. Also owns the
// onboarding gate — kept here (rather than blocking the whole page) so the
// card grid shell paints immediately instead of waiting on the profile fetch.
async function Greeting({ userId }: { userId: string }) {
  const profile = await getDashboardProfile(userId)
  if (profile?.setup_complete === false) redirect('/onboarding')
  const name = profile?.name ?? 'there'
  return <h1 className="text-3xl font-bold tracking-tight">Hey, {name}.</h1>
}

export default async function DashboardPage() {
  const user = await getUser()
  if (!user) redirect('/login')

  const today = todayIST()
  const todayLabel = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  })

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <header className="mb-10 flex items-center gap-4">
          <Image
            src="/HealthTrackerIcon.png"
            alt=""
            width={48}
            height={48}
            priority
            className="h-12 w-12 rounded-xl"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{todayLabel}</p>
            <Suspense
              fallback={<div className="h-9 w-44 rounded-md animate-shimmer" />}
            >
              <Greeting userId={user.id} />
            </Suspense>
          </div>
          <Suspense fallback={null}>
            <StreakBadge userId={user.id} />
          </Suspense>
        </header>

        {/* The whole grid streams from one cached getDailyStatus batch. */}
        <Suspense fallback={<DashboardCardsSkeleton />}>
          <DashboardCards userId={user.id} today={today} />
        </Suspense>

        {/* Tip and celebration are mutually exclusive (inverse on allDone) and
            read the same cached status — one boundary, they resolve together. */}
        <Suspense fallback={null}>
          <DailyTip userId={user.id} today={today} />
          <CelebrationBanner userId={user.id} today={today} />
        </Suspense>

        <ShareButton />
      </div>
    </main>
  )
}
