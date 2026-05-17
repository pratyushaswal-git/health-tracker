import { Suspense } from 'react'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import {
  WaterCard, CaloriesCard, WorkoutCard, SleepCard,
  WeightCard, BodyCard, EnergyCard, MeditationCard,
  SupplementsCard, CardSkeleton, WideCardSkeleton,
} from './_components/dashboard-cards'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  // Profile is awaited eagerly — needed for the onboarding redirect and the
  // greeting header. It's a fast single-row lookup so this doesn't delay
  // the page shell. All 8 card fetches then run in parallel behind Suspense.
  const { data: profile } = await supabase
    .from('profiles')
    .select('name, daily_calorie_target, daily_water_glasses_target, setup_complete')
    .eq('id', user.id)
    .single()

  if (profile?.setup_complete === false) redirect('/onboarding')

  const waterTarget = profile?.daily_water_glasses_target ?? 16
  const calorieTarget = profile?.daily_calorie_target ?? 2290
  const greetingName = profile?.name ?? user.email?.split('@')[0] ?? 'there'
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
          <div>
            <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{todayLabel}</p>
            <h1 className="text-3xl font-bold tracking-tight">Hey, {greetingName}.</h1>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-3">
          {/* Water spans full width */}
          <div className="col-span-2">
            <Suspense fallback={<WideCardSkeleton />}>
              <WaterCard userId={user.id} today={today} waterTarget={waterTarget} />
            </Suspense>
          </div>
          <Suspense fallback={<CardSkeleton />}>
            <CaloriesCard userId={user.id} today={today} calorieTarget={calorieTarget} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <WorkoutCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <SleepCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <WeightCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <BodyCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <EnergyCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <MeditationCard userId={user.id} today={today} />
          </Suspense>
          <Suspense fallback={<CardSkeleton />}>
            <SupplementsCard userId={user.id} today={today} />
          </Suspense>
        </section>

        <p className="mt-10 text-xs text-fg-muted text-center">
          More trackers coming soon.
        </p>
      </div>
    </main>
  )
}
