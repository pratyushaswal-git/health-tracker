import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../../_components/tracker-header'
import { RecalculateSection } from '../recalculate-section'

export default async function GoalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('age, sex, weight_kg_starting, height_cm, fitness_goal, activity_level')
    .eq('id', user.id)
    .single()

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Recalculate goals"
          backHref="/dashboard/profile"
          backLabel="Profile"
          subtitle={
            <>
              Re-run the BMR / TDEE calculator. Your daily macro + water
              targets will be overwritten with the new values.
            </>
          }
        />
        <RecalculateSection
          alwaysOpen
          currentAge={profile?.age ?? null}
          currentSex={(profile?.sex as 'male' | 'female' | null) ?? null}
          currentWeight={
            profile?.weight_kg_starting != null
              ? Number(profile.weight_kg_starting)
              : null
          }
          currentHeight={profile?.height_cm != null ? Number(profile.height_cm) : null}
          currentGoal={
            (profile?.fitness_goal as
              | 'lose_fast'
              | 'lose_slow'
              | 'maintain'
              | 'gain_muscle'
              | null) ?? null
          }
          currentActivity={
            (profile?.activity_level as
              | 'sedentary'
              | 'lightly_active'
              | 'moderately_active'
              | 'very_active'
              | 'extra_active'
              | null) ?? null
          }
        />
      </div>
    </main>
  )
}
