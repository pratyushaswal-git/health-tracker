import { redirect } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { signout } from '@/app/(auth)/actions'
import { TrackerHeader } from '../_components/tracker-header'
import { ProfileForm, type Profile } from './profile-form'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select(
      'name, daily_calorie_target, daily_protein_target, daily_carbs_target, daily_fat_target, daily_fiber_target, daily_water_glasses_target, daily_iron_target_mg, daily_calcium_target_mg, daily_b12_target_mcg, daily_zinc_target_mg, height_cm, weight_kg_starting, goal_weight_kg',
    )
    .eq('id', user.id)
    .single()

  const fallback: Profile = {
    name: null,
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
    height_cm: null,
    weight_kg_starting: null,
    goal_weight_kg: null,
  }

  const data: Profile = {
    name: profile?.name ?? null,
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
    height_cm:          profile?.height_cm          != null ? Number(profile.height_cm)          : null,
    weight_kg_starting: profile?.weight_kg_starting != null ? Number(profile.weight_kg_starting) : null,
    goal_weight_kg:     profile?.goal_weight_kg     != null ? Number(profile.goal_weight_kg)     : null,
  }

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Profile"
          subtitle={<>Signed in as {user.email}</>}
        />

        <ProfileForm profile={data} />

        <form action={signout}>
          <button
            type="submit"
            className="w-full bg-bg border border-border hover:border-red-400 hover:text-red-400 rounded-md py-2.5 font-medium transition-colors flex items-center justify-center gap-1.5"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </form>
      </div>
    </main>
  )
}
