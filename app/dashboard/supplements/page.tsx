import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { SupplementChecklist } from './supplement-checklist'

export default async function SupplementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  const [{ data: supplements }, { data: logs }] = await Promise.all([
    supabase
      .from('supplement_definitions')
      .select('id, name, dosage, notes')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: true }),
    supabase
      .from('supplement_logs')
      .select('supplement_id')
      .eq('user_id', user.id)
      .eq('date', today),
  ])

  const takenIds = (logs ?? []).map((r) => r.supplement_id)

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Supplements"
          subtitle="Tap each pill to mark it taken for today"
        />

        <SupplementChecklist
          supplements={supplements ?? []}
          takenIds={takenIds}
          today={today}
        />
      </div>
    </main>
  )
}
