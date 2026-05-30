import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TrackerHeader } from '../../_components/tracker-header'
import { AccountForm } from '../account-form'
import { ChangeEmailForm } from '../change-email-form'

export default async function AccountPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('name')
    .eq('id', user.id)
    .single()

  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <TrackerHeader
          title="Account"
          backHref="/dashboard/profile"
          backLabel="Profile"
        />
        <AccountForm name={profile?.name ?? null} />
        <ChangeEmailForm currentEmail={user.email ?? ''} />
      </div>
    </main>
  )
}
