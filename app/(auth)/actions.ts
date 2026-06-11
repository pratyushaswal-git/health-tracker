'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export async function login(formData: FormData) {
  const email = String(formData.get('email') ?? '')
  const password = String(formData.get('password') ?? '')

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const name = String(formData.get('name') ?? '').trim().slice(0, 100)

  const fail = (msg: string) =>
    redirect(`/signup?error=${encodeURIComponent(msg)}`)

  if (!email.includes('@')) fail('Enter a valid email')
  // bcrypt truncates at 72 bytes; enforce a sane floor + that ceiling.
  if (password.length < 8) fail('Password must be at least 8 characters')
  if (password.length > 72) fail('Password must be 72 characters or fewer')

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  })

  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`)
  }

  // If email confirmation is enabled in Supabase, the user must verify before logging in.
  redirect('/login?message=Check%20your%20email%20to%20confirm%20your%20account')
}

export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

/**
 * Send a password-reset email. The link routes through /auth/confirm (which
 * establishes a recovery session) and on to /reset-password. We always report
 * success regardless of whether the email exists, to avoid account enumeration.
 */
export async function requestPasswordReset(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  if (email) {
    const supabase = await createClient()
    const h = await headers()
    const origin = h.get('origin') ?? `https://${h.get('host')}`
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/confirm?next=/reset-password`,
    })
  }
  redirect(
    '/login?message=' +
      encodeURIComponent('If that email is registered, a reset link is on its way.'),
  )
}

/**
 * Set a new password. Requires the recovery session established by clicking the
 * email link (handled by /auth/confirm). After success the user is signed in,
 * so we land them on the dashboard.
 */
export async function updatePassword(formData: FormData) {
  const password = String(formData.get('password') ?? '')
  if (password.length < 8) {
    redirect('/reset-password?error=' + encodeURIComponent('Password must be at least 8 characters'))
  }
  if (password.length > 72) {
    redirect('/reset-password?error=' + encodeURIComponent('Password must be 72 characters or fewer'))
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/reset-password?error=' + encodeURIComponent('Reset link expired — request a new one'))
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    redirect('/reset-password?error=' + encodeURIComponent(error.message))
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}
