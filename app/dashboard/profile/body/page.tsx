import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../../_components/tracker-header'
import { BodyForm, type Body } from '../body-form'

export default async function BodyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('height_cm, weight_kg_starting, goal_weight_kg')
    .eq('id', user.id)
    .single()

  const body: Body = {
    height_cm:          profile?.height_cm          != null ? Number(profile.height_cm)          : null,
    weight_kg_starting: profile?.weight_kg_starting != null ? Number(profile.weight_kg_starting) : null,
    goal_weight_kg:     profile?.goal_weight_kg     != null ? Number(profile.goal_weight_kg)     : null,
  }

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Body stats"
          backHref="/dashboard/profile"
          backLabel="Profile"
        />
        <BodyForm body={body} />
      </div>
    </main>
  )
}
