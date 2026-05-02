import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { SleepForm } from './sleep-form'

export default async function SleepPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10)

  const [{ data: today_log }, { data: recent }] = await Promise.all([
    supabase
      .from('sleep_logs')
      .select('hours, quality')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('sleep_logs')
      .select('date, hours, quality')
      .eq('user_id', user.id)
      .gte('date', sevenDaysAgoStr)
      .order('date', { ascending: false }),
  ])

  const avg = recent && recent.length
    ? recent.reduce((s, r) => s + Number(r.hours), 0) / recent.length
    : 0

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Sleep"
          subtitle={
            avg > 0 ? (
              <>
                7-day avg: <span className="font-mono text-fg">{avg.toFixed(1)}</span>h
              </>
            ) : null
          }
        />

        <SleepForm
          defaults={{
            hours: today_log?.hours != null ? Number(today_log.hours) : null,
            quality: today_log?.quality ?? null,
          }}
        />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Last 7 days</h2>
          {(recent ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No sleep logged yet.</p>
          ) : (
            <ul className="space-y-2">
              {recent!.map((r) => (
                <li
                  key={r.date}
                  className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between"
                >
                  <span className="text-sm">{r.date}</span>
                  <div className="flex items-center gap-3">
                    {r.quality && (
                      <span className="text-xs text-fg-muted capitalize">{r.quality}</span>
                    )}
                    <span className="font-mono text-sm">{Number(r.hours).toFixed(1)}h</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
