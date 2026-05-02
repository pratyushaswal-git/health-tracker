import { redirect } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { WorkoutForm } from './workout-form'
import { deleteWorkout } from './actions'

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

        <WorkoutForm />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today</h2>
          {(today_workouts ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">Nothing logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {today_workouts!.map((w) => (
                <li
                  key={w.id}
                  className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm capitalize">
                      {w.type}
                      {w.duration_mins != null && (
                        <span className="text-fg-muted"> · {w.duration_mins} mins</span>
                      )}
                    </p>
                    {w.notes && <p className="text-xs text-fg-muted truncate">{w.notes}</p>}
                  </div>
                  <form action={deleteWorkout}>
                    <input type="hidden" name="id" value={w.id} />
                    <button
                      type="submit"
                      aria-label="Delete workout"
                      className="text-fg-muted hover:text-red-400 transition-colors p-2"
                    >
                      <Trash2 size={16} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
