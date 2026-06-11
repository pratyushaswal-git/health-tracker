'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { requestPasswordReset } from '../actions'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton isPending={pending} label="Send reset link" pendingLabel="Sending…" />
  )
}

export function ForgotPasswordForm() {
  return (
    <>
      <form action={requestPasswordReset} className="space-y-4">
        <Field label="Email" caps>
          <TextInput tone="page" name="email" type="email" required autoComplete="email" />
        </Field>
        <SubmitBtn />
      </form>

      <p className="mt-6 text-sm text-fg-muted text-center">
        Remembered it?{' '}
        <Link href="/login" className="text-accent hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  )
}
