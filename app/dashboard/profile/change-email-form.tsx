'use client'

import { useActionState } from 'react'
import { updateEmail } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { Card, Field, SubmitButton } from './_form-ui'

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [state, formAction, isPending] = useActionState(updateEmail, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      <Card title="Change email">
        <Field label="Current">
          <input
            type="email"
            value={currentEmail}
            readOnly
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg-muted cursor-not-allowed"
          />
        </Field>
        <Field label="New email">
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent"
          />
        </Field>
        <p className="text-xs text-fg-muted">
          We&apos;ll email a confirmation link. The change applies once you confirm.
        </p>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
      <SubmitButton isPending={isPending} label="Send confirmation" />
    </form>
  )
}
