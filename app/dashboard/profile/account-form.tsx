'use client'

import { useActionState } from 'react'
import { updateAccount } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { Card, Field, SubmitButton } from './_form-ui'

export function AccountForm({ name }: { name: string | null }) {
  const [state, formAction, isPending] = useActionState(updateAccount, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      <Card title="Account">
        <Field label="Display name">
          <input
            type="text"
            name="name"
            defaultValue={name ?? ''}
            placeholder="Your name"
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent"
          />
        </Field>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
      <SubmitButton isPending={isPending} />
    </form>
  )
}
