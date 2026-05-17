import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../../_components/tracker-header'
import { TargetsForm, type Targets } from '../targets-form'

const fallback: Targets = {
  daily_calorie_target: 2290,
  daily_protein_target: 120,
  daily_carbs_target: 245,
  daily_fat_target: 70,
  daily_fiber_target: 30,
  daily_water_glasses_target: 16,
  daily_iron_target_mg: 8,
  daily_calcium_target_mg: 1000,
  daily_b12_target_mcg: 2.4,
  daily_zinc_target_mg: 11,
}

export default async function TargetsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select(
      'daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_fiber_target, daily_water_glasses_target, daily_iron_target_mg, daily_calcium_target_mg, daily_b12_target_mcg, daily_zinc_target_mg',
    )
    .eq('id', user.id)
    .single()

  const targets: Targets = {
    daily_calorie_target:       Number(profile?.daily_calorie_target       ?? fallback.daily_calorie_target),
    daily_protein_target:       Number(profile?.daily_protein_target       ?? fallback.daily_protein_target),
    daily_carbs_target:         Number(profile?.daily_carbs_target         ?? fallback.daily_carbs_target),
    daily_fat_target:           Number(profile?.daily_fat_target           ?? fallback.daily_fat_target),
    daily_fiber_target:         Number(profile?.daily_fiber_target         ?? fallback.daily_fiber_target),
    daily_water_glasses_target: Number(profile?.daily_water_glasses_target ?? fallback.daily_water_glasses_target),
    daily_iron_target_mg:       Number(profile?.daily_iron_target_mg       ?? fallback.daily_iron_target_mg),
    daily_calcium_target_mg:    Number(profile?.daily_calcium_target_mg    ?? fallback.daily_calcium_target_mg),
    daily_b12_target_mcg:       Number(profile?.daily_b12_target_mcg       ?? fallback.daily_b12_target_mcg),
    daily_zinc_target_mg:       Number(profile?.daily_zinc_target_mg       ?? fallback.daily_zinc_target_mg),
  }

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Daily targets"
          backHref="/dashboard/profile"
          backLabel="Profile"
          subtitle={<>Tweak directly, or use Recalculate goals to derive from BMR/TDEE.</>}
        />
        <TargetsForm targets={targets} />
      </div>
    </main>
  )
}
