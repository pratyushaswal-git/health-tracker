import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OnboardingWizard } from './onboarding-wizard'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, setup_complete')
    .eq('id', user.id)
    .single()

  // Already set up — skip wizard
  if (profile?.setup_complete) redirect('/dashboard')

  return <OnboardingWizard initialName={profile?.name ?? ''} />
}
