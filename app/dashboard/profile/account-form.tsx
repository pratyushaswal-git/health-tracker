'use client'

import { useActionState } from 'react'
import { updateAccount } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { Card, Field, TextInput, SubmitButton } from '@/app/_components/ui'

export function AccountForm({ name }: { name: string | null }) {
  const [state, formAction, isPending] = useActionState(updateAccount, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      <Card title="Account">
        <Field label="Display name">
          <TextInput
            type="text"
            name="name"
            defaultValue={name ?? ''}
            placeholder="Your name"
          />
        </Field>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
      <SubmitButton isPending={isPending} />
    </form>
  )
}
