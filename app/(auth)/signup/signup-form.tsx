'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { signup } from '../actions'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton isPending={pending} label="Create account" pendingLabel="Creating account…" />
  )
}

export function SignupForm({ error }: { error?: string }) {
  return (
    <>
      {error && (
        <p className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3">
          {error}
        </p>
      )}

      <form action={signup} className="space-y-4">
        <Field label="Name" caps>
          <TextInput tone="page" name="name" type="text" autoComplete="name" />
        </Field>
        <Field label="Email" caps>
          <TextInput tone="page" name="email" type="email" required autoComplete="email" />
        </Field>
        <Field label="Password" caps>
          <TextInput tone="page" name="password" type="password" required minLength={8} autoComplete="new-password" />
        </Field>
        <SubmitBtn />
      </form>

      <p className="mt-6 text-sm text-fg-muted text-center">
        Already have one?{' '}
        <Link href="/login" className="text-accent hover:underline">
          Sign in
        </Link>
      </p>
    </>
  )
}
