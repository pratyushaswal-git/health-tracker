import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { todayIST } from '@/lib/date'
import { TrackerHeader } from '../_components/tracker-header'
import { WaterGrid } from './water-grid'

export default async function WaterPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = todayIST()

  const [{ data: log }, { data: profile }] = await Promise.all([
    supabase
      .from('water_logs')
      .select('glasses_count')
      .eq('user_id', user.id)
      .eq('date', today)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('daily_water_glasses_target')
      .eq('id', user.id)
      .single(),
  ])

  const count = log?.glasses_count ?? 0
  const target = profile?.daily_water_glasses_target ?? 16

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Water" />
        <WaterGrid initialCount={count} target={target} />
      </div>
    </main>
  )
}
