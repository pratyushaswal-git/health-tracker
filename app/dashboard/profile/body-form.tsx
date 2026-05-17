'use client'

import { useActionState } from 'react'
import { updateBody } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { Card, Field, NumberInput, SubmitButton } from './_form-ui'

export type Body = {
  height_cm: number | null
  weight_kg_starting: number | null
  goal_weight_kg: number | null
}

export function BodyForm({ body }: { body: Body }) {
  const [state, formAction, isPending] = useActionState(updateBody, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      <Card title="Body stats">
        <div className="grid grid-cols-3 gap-3">
          <Field label="Height (cm)">
            <NumberInput name="height_cm" value={body.height_cm} step="0.1" />
          </Field>
          <Field label="Start (kg)">
            <NumberInput name="weight_kg_starting" value={body.weight_kg_starting} step="0.1" />
          </Field>
          <Field label="Goal (kg)">
            <NumberInput name="goal_weight_kg" value={body.goal_weight_kg} step="0.1" />
          </Field>
        </div>
        <p className="text-xs text-fg-muted">
          Starting weight anchors your weight chart. Update goal to change the
          reference line on the Weight analytics graph.
        </p>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
      <SubmitButton isPending={isPending} />
    </form>
  )
}
