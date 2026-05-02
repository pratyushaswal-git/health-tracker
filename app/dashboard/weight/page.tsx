import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { deleteWeight } from './actions'
import { WeightForm } from './weight-form'
import { WeightChart } from './weight-chart'

type SearchParams = Promise<{ date?: string }>

export default async function WeightPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { date: dateParam } = await searchParams
  const today = todayIST()
  const editDate = dateParam || today
  const isToday = editDate === today

  const [{ data: profile }, { data: edit_log }, { data: history }] = await Promise.all([
    supabase
      .from('profiles')
      .select('weight_kg_starting, goal_weight_kg')
      .eq('id', user.id)
      .single(),
    supabase
      .from('weight_logs')
      .select('weight_kg')
      .eq('user_id', user.id)
      .eq('date', editDate)
      .maybeSingle(),
    supabase
      .from('weight_logs')
      .select('date, weight_kg')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(60),
  ])

  const points = (history ?? []).map((h) => ({
    date: h.date,
    weight_kg: Number(h.weight_kg),
  }))

  const latest = points[0]?.weight_kg
  const goal = profile?.goal_weight_kg != null ? Number(profile.goal_weight_kg) : null
  const start = profile?.weight_kg_starting != null ? Number(profile.weight_kg_starting) : null
  const toGoal = latest != null && goal != null ? latest - goal : null

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Weight" />

        {latest != null && (
          <section className="grid grid-cols-3 gap-3">
            <Stat label="Latest" value={`${latest.toFixed(1)} kg`} />
            {start != null && (
              <Stat
                label="From start"
                value={`${(latest - start >= 0 ? '+' : '') + (latest - start).toFixed(1)} kg`}
                tone={latest < start ? 'positive' : 'neutral'}
              />
            )}
            {goal != null && toGoal != null && (
              <Stat
                label="To goal"
                value={`${toGoal > 0 ? toGoal.toFixed(1) : '0'} kg`}
                tone={toGoal <= 0 ? 'positive' : 'neutral'}
              />
            )}
          </section>
        )}

        <WeightChart data={points} goal={goal} />

        {/* key={editDate} forces remount so defaultValue refreshes on date change */}
        <WeightForm
          key={editDate}
          date={editDate}
          defaultValue={edit_log?.weight_kg != null ? Number(edit_log.weight_kg) : null}
          isToday={isToday}
        />

        {!isToday && (
          <Link
            href="/dashboard/weight"
            className="block text-center text-xs text-accent hover:underline"
          >
            ← Back to today
          </Link>
        )}

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">History · tap to edit</h2>
          {points.length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No weight logged yet.</p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto">
              {(history ?? []).map((h, i) => {
                const next = (history ?? [])[i + 1]
                const change =
                  next != null
                    ? Number(h.weight_kg) - Number(next.weight_kg)
                    : null
                const isEditing = h.date === editDate
                return (
                  <li
                    key={h.date}
                    className={`bg-surface border rounded-lg p-3 flex items-center justify-between gap-3 ${
                      isEditing ? 'border-accent' : 'border-border'
                    }`}
                  >
                    <Link
                      href={`/dashboard/weight?date=${h.date}`}
                      className="flex-1 min-w-0 hover:text-accent transition-colors"
                    >
                      <span className="text-sm">{h.date}</span>
                    </Link>
                    <div className="flex items-center gap-3">
                      {change != null && (
                        <span
                          className={`text-xs font-mono ${
                            change < 0 ? 'text-accent' : change > 0 ? 'text-red-400' : 'text-fg-muted'
                          }`}
                        >
                          {change > 0 ? '+' : ''}{change.toFixed(1)}
                        </span>
                      )}
                      <span className="font-mono text-sm">{Number(h.weight_kg).toFixed(1)} kg</span>
                      <form action={deleteWeight}>
                        <input type="hidden" name="date" value={h.date} />
                        <button
                          type="submit"
                          aria-label="Delete"
                          className="text-fg-muted hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={14} />
                        </button>
                      </form>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}

function Stat({
  label,
  value,
  tone = 'neutral',
}: {
  label: string
  value: string
  tone?: 'positive' | 'neutral'
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-3">
      <p className="text-xs uppercase tracking-widest text-fg-muted mb-1">{label}</p>
      <p
        className={`font-mono text-lg font-bold ${
          tone === 'positive' ? 'text-accent' : 'text-fg'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
