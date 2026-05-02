import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { EnergyForm } from './energy-form'

export default async function EnergyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  const [{ data: today_log }, { data: history }] = await Promise.all([
    supabase
      .from('energy_logs')
      .select('level')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('energy_logs')
      .select('date, level')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(14),
  ])

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Energy" />

        <EnergyForm current={today_log?.level ?? null} />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Last 14 days</h2>
          {(history ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No energy logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {history!.map((h) => (
                <li
                  key={h.date}
                  className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between"
                >
                  <span className="text-sm">{h.date}</span>
                  <span
                    className={`text-xs uppercase tracking-widest font-semibold ${
                      h.level === 'high'   ? 'text-accent' :
                      h.level === 'medium' ? 'text-fg' :
                                              'text-fg-muted'
                    }`}
                  >
                    {h.level}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
