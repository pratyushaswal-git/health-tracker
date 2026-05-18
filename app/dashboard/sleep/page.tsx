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

  // Single query — only today's entry. Trends live on /dashboard/analytics.
  const { data: today_log } = await supabase
    .from('sleep_logs')
    .select('hours, quality')
    .eq('user_id', user.id)
    .eq('date', today)
    .maybeSingle()

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader title="Sleep" />

        <SleepForm
          defaults={{
            hours: today_log?.hours != null ? Number(today_log.hours) : null,
            quality: today_log?.quality ?? null,
          }}
        />
      </div>
    </main>
  )
}
