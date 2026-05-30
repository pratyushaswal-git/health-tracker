import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ResetPasswordForm } from './reset-password-form'

type SearchParams = Promise<{ error?: string }>

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { error } = await searchParams

  // The recovery session is set by /auth/confirm when the email link is opened.
  // No session → the user reached this page without a valid link.
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-bg text-fg">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Image
            src="/HealthTrackerLogo.png"
            alt="Health Tracker"
            width={240}
            height={131}
            priority
            className="h-auto w-48"
          />
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-1">New password</h1>

        {!user ? (
          <>
            <p className="text-fg-muted text-sm mb-8">
              This reset link is invalid or has expired.
            </p>
            <Link
              href="/forgot-password"
              className="block text-center w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 active:scale-95 transition-all"
            >
              Request a new link
            </Link>
          </>
        ) : (
          <>
            <p className="text-fg-muted text-sm mb-8">Choose a new password for your account.</p>
            {error && (
              <p className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3">
                {error}
              </p>
            )}
            <ResetPasswordForm />
          </>
        )}
      </div>
    </main>
  )
}
