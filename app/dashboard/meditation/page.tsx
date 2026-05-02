import { redirect } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { MeditationTimer } from './meditation-timer'
import { ManualLogForm } from './manual-log-form'
import { deleteMeditation } from './actions'

export default async function MeditationPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10)

  const [{ data: today_logs }, { data: recent }] = await Promise.all([
    supabase
      .from('meditation_logs')
      .select('id, minutes, source, created_at')
      .eq('user_id', user.id)
      .eq('date', today)
      .order('created_at', { ascending: false }),
    supabase
      .from('meditation_logs')
      .select('date, minutes')
      .eq('user_id', user.id)
      .gte('date', sevenDaysAgoStr),
  ])

  const todayTotal = (today_logs ?? []).reduce((s, r) => s + r.minutes, 0)
  const weekTotal = (recent ?? []).reduce((s, r) => s + r.minutes, 0)
  const distinctDates = new Set((recent ?? []).map((r) => r.date))
  const streak = distinctDates.size

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Meditation"
          subtitle={
            <>
              Today: <span className="font-mono text-fg">{todayTotal}</span> min ·
              {' '}This week: <span className="font-mono text-fg">{weekTotal}</span> min ·
              {' '}<span className="font-mono text-fg">{streak}</span> day{streak === 1 ? '' : 's'}
            </>
          }
        />

        <MeditationTimer />

        <ManualLogForm />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">Today's sessions</h2>
          {(today_logs ?? []).length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No sessions yet.</p>
          ) : (
            <ul className="space-y-2">
              {today_logs!.map((s) => {
                const time = new Date(s.created_at).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  timeZone: 'Asia/Kolkata',
                })
                return (
                  <li
                    key={s.id}
                    className="bg-surface border border-border rounded-lg p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm">
                        <span className="font-mono">{s.minutes}</span> min
                        <span className="text-fg-muted"> · {time}</span>
                      </p>
                      <p className="text-xs text-fg-muted capitalize">{s.source}</p>
                    </div>
                    <form action={deleteMeditation}>
                      <input type="hidden" name="id" value={s.id} />
                      <button
                        type="submit"
                        aria-label="Delete session"
                        className="text-fg-muted hover:text-red-400 transition-colors p-2"
                      >
                        <Trash2 size={16} />
                      </button>
                    </form>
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
