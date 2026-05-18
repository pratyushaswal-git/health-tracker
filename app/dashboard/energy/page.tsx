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

  // Single query — only today's entry. Trends live on /dashboard/analytics.
  const { data: today_log } = await supabase
    .from('energy_logs')
    .select('level')
    .eq('user_id', user.id)
    .eq('date', today)
    .maybeSingle()

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Energy" />

        <EnergyForm current={today_log?.level ?? null} />
      </div>
    </main>
  )
}
