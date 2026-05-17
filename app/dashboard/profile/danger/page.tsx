import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../../_components/tracker-header'
import { DangerZone } from '../danger-zone'

export default async function DangerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Danger zone"
          backHref="/dashboard/profile"
          backLabel="Profile"
          subtitle={
            <>
              Wipes every tracker log for your account. Profile, custom foods,
              and supplement definitions are kept.
            </>
          }
        />
        <DangerZone />
      </div>
    </main>
  )
}
