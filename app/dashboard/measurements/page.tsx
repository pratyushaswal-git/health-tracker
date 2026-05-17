import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { MeasurementsForm, type MeasurementEntry } from './measurements-form'

export default async function MeasurementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: history } = await supabase
    .from('measurements')
    .select('date, waist_cm, chest_cm, arms_cm')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(60)

  const entries: MeasurementEntry[] = (history ?? []).map((h) => ({
    date: h.date,
    waist_cm: h.waist_cm != null ? Number(h.waist_cm) : null,
    chest_cm: h.chest_cm != null ? Number(h.chest_cm) : null,
    arms_cm:  h.arms_cm  != null ? Number(h.arms_cm)  : null,
  }))

  const today = todayIST()

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Body"
          backHref="/dashboard/analytics"
          backLabel="Analytics"
          subtitle={
            <>All in cm. Pick a date in the form to log or update that day's entry.</>
          }
        />

        <MeasurementsForm history={entries} today={today} />

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">History</h2>
          {entries.length === 0 ? (
            <p className="text-sm text-fg-muted py-4 text-center">No measurements yet.</p>
          ) : (
            <div className="bg-surface border border-border rounded-xl overflow-hidden">
              <div className="grid grid-cols-4 px-3 py-2 text-xs uppercase tracking-widest text-fg-muted border-b border-border">
                <span>Date</span>
                <span className="text-right">Waist</span>
                <span className="text-right">Chest</span>
                <span className="text-right">Arms</span>
              </div>
              <ul>
                {entries.map((h) => (
                  <li
                    key={h.date}
                    className="grid grid-cols-4 px-3 py-3 border-b border-border last:border-0"
                  >
                    <span className="text-sm">{h.date}</span>
                    <span className="text-right font-mono text-sm">
                      {h.waist_cm != null ? h.waist_cm.toFixed(1) : '—'}
                    </span>
                    <span className="text-right font-mono text-sm">
                      {h.chest_cm != null ? h.chest_cm.toFixed(1) : '—'}
                    </span>
                    <span className="text-right font-mono text-sm">
                      {h.arms_cm != null ? h.arms_cm.toFixed(1) : '—'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
