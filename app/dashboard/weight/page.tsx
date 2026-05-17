import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { DeleteConfirm } from '../_components/delete-confirm'
import { deleteWeight } from './actions'
import { WeightForm, type WeightEntry } from './weight-form'
import { WeightChart } from './weight-chart'

export default async function WeightPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  const [{ data: profile }, { data: history }] = await Promise.all([
    supabase
      .from('profiles')
      .select('weight_kg_starting, goal_weight_kg')
      .eq('id', user.id)
      .single(),
    supabase
      .from('weight_logs')
      .select('date, weight_kg')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(60),
  ])

  const entries: WeightEntry[] = (history ?? []).map((h) => ({
    date: h.date,
    weight_kg: Number(h.weight_kg),
  }))

  // Chart wants ascending; history list shows descending.
  const chartPoints = [...entries].reverse()

  const latest = entries[0]?.weight_kg
  const goal = profile?.goal_weight_kg != null ? Number(profile.goal_weight_kg) : null
  const start = profile?.weight_kg_starting != null ? Number(profile.weight_kg_starting) : null
  const toGoal = latest != null && goal != null ? latest - goal : null

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Weight" backHref="/dashboard/analytics" backLabel="Analytics" />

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

        <WeightChart data={chartPoints} goal={goal} />

        <WeightForm history={entries} today={today} />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">History</h2>
          {entries.length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No weight logged yet.</p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto">
              {entries.map((h, i) => {
                const next = entries[i + 1]
                const change = next != null ? h.weight_kg - next.weight_kg : null
                return (
                  <li
                    key={h.date}
                    className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3"
                  >
                    <span className="text-sm">{h.date}</span>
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
                      <span className="font-mono text-sm">{h.weight_kg.toFixed(1)} kg</span>
                      <DeleteConfirm
                        title="Delete weight entry?"
                        description={`Remove the ${h.weight_kg.toFixed(1)} kg log from ${h.date}.`}
                        onConfirm={deleteWeight.bind(null, h.date)}
                        triggerClassName="text-fg-muted hover:text-red-400 transition-colors p-1"
                      />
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
