'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { login } from '../actions'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton isPending={pending} label="Sign in" pendingLabel="Signing in…" />
  )
}

export function LoginForm({
  error,
  message,
}: {
  error?: string
  message?: string
}) {
  return (
    <>
      {message && (
        <p className="mb-4 text-sm text-accent border border-accent/30 rounded-md p-3">
          {message}
        </p>
      )}
      {error && (
        <p className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3">
          {error}
        </p>
      )}

      <form action={login} className="space-y-4">
        <Field label="Email" caps>
          <TextInput tone="page" name="email" type="email" required autoComplete="email" />
        </Field>
        <Field
          label="Password"
          caps
          labelRight={
            <Link href="/forgot-password" className="text-xs text-fg-muted hover:text-accent transition-colors">
              Forgot?
            </Link>
          }
        >
          <TextInput tone="page" name="password" type="password" required autoComplete="current-password" />
        </Field>
        <SubmitBtn />
      </form>

      <p className="mt-6 text-sm text-fg-muted text-center">
        No account?{' '}
        <Link href="/signup" className="text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </>
  )
}
