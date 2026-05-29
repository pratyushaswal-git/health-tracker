import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { WorkoutToday } from './workout-today'

export default async function WorkoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10)

  const [{ data: today_workouts }, { data: recent }] = await Promise.all([
    supabase
      .from('workouts')
      .select('id, type, duration_mins, notes, created_at')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('created_at', { ascending: false }),
    supabase
      .from('workouts')
      .select('date, type')
      .eq('user_id', user.id)
      .gte('date', sevenDaysAgoStr)
      .order('date', { ascending: false }),
  ])

  const distinctDates = new Set(
    (recent ?? []).filter((r) => r.type !== 'rest').map((r) => r.date),
  )
  const streak = distinctDates.size

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Workout"
          subtitle={
            <>
              <span className="font-mono text-fg">{streak}</span> active day{streak === 1 ? '' : 's'} this week
            </>
          }
        />

        <WorkoutToday initial={today_workouts ?? []} />
      </div>
    </main>
  )
}
