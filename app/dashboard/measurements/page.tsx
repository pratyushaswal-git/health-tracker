import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { MeasurementsForm } from './measurements-form'

type SearchParams = Promise<{ date?: string }>

export default async function MeasurementsPage({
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

  const [{ data: edit_log }, { data: history }] = await Promise.all([
    supabase
      .from('measurements')
      .select('waist_cm, chest_cm, arms_cm')
      .eq('user_id', user.id)
      .eq('date', editDate)
      .maybeSingle(),
    supabase
      .from('measurements')
      .select('date, waist_cm, chest_cm, arms_cm')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(20),
  ])

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Body"
          subtitle={<>All in cm. Skip any you didn't measure.</>}
        />

        <MeasurementsForm
          date={editDate}
          isToday={isToday}
          defaults={{
            waist_cm: edit_log?.waist_cm != null ? Number(edit_log.waist_cm) : null,
            chest_cm: edit_log?.chest_cm != null ? Number(edit_log.chest_cm) : null,
            arms_cm:  edit_log?.arms_cm  != null ? Number(edit_log.arms_cm)  : null,
          }}
        />

        {!isToday && (
          <Link
            href="/dashboard/measurements"
            className="block text-center text-xs text-accent hover:underline"
          >
            ← Back to today
          </Link>
        )}

        <section className="space-y-2">
          <h2 className="text-xs uppercase tracking-widest text-fg-muted">History · tap to edit</h2>
          {(history ?? []).length === 0 ? (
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
                {history!.map((h) => {
                  const isEditing = h.date === editDate
                  return (
                    <li key={h.date} className="border-b border-border last:border-0">
                      <Link
                        href={`/dashboard/measurements?date=${h.date}`}
                        className={`grid grid-cols-4 px-3 py-3 hover:bg-bg active:bg-bg transition-colors ${
                          isEditing ? 'bg-bg' : ''
                        }`}
                      >
                        <span className={`text-sm ${isEditing ? 'text-accent font-medium' : ''}`}>
                          {h.date}
                        </span>
                        <span className="text-right font-mono text-sm">
                          {h.waist_cm != null ? Number(h.waist_cm).toFixed(1) : '—'}
                        </span>
                        <span className="text-right font-mono text-sm">
                          {h.chest_cm != null ? Number(h.chest_cm).toFixed(1) : '—'}
                        </span>
                        <span className="text-right font-mono text-sm">
                          {h.arms_cm != null ? Number(h.arms_cm).toFixed(1) : '—'}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
