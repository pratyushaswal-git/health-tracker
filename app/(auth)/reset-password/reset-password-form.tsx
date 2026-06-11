'use client'

import { useFormStatus } from 'react-dom'
import { updatePassword } from '../actions'
import { Field, TextInput, SubmitButton } from '@/app/_components/ui'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton isPending={pending} label="Update password" pendingLabel="Updating…" />
  )
}

export function ResetPasswordForm() {
  return (
    <form action={updatePassword} className="space-y-4">
      <Field label="New password" caps>
        <TextInput
          tone="page"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="At least 6 characters"
        />
      </Field>
      <SubmitBtn />
    </form>
  )
}
