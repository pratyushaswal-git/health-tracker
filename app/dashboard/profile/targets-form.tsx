'use client'

import { useActionState } from 'react'
import { updateTargets } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { Card, Field, NumberInput, SubmitButton } from './_form-ui'

export type Targets = {
  daily_calorie_target: number
  daily_protein_target: number
  daily_carbs_target: number
  daily_fat_target: number
  daily_fiber_target: number
  daily_water_glasses_target: number
}

export function TargetsForm({ targets }: { targets: Targets }) {
  const [state, formAction, isPending] = useActionState(updateTargets, initialFormState)

  return (
    <form action={formAction} className="space-y-6">
      <Card title="Daily targets · macros">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories (kcal)">
            <NumberInput name="daily_calorie_target" value={targets.daily_calorie_target} />
          </Field>
          <Field label="Water (glasses × 250ml)">
            <NumberInput name="daily_water_glasses_target" value={targets.daily_water_glasses_target} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Protein (g)">
            <NumberInput name="daily_protein_target" value={targets.daily_protein_target} />
          </Field>
          <Field label="Carbs (g)">
            <NumberInput name="daily_carbs_target" value={targets.daily_carbs_target} />
          </Field>
          <Field label="Fat (g)">
            <NumberInput name="daily_fat_target" value={targets.daily_fat_target} />
          </Field>
          <Field label="Fibre (g)">
            <NumberInput name="daily_fiber_target" value={targets.daily_fiber_target} />
          </Field>
        </div>
      </Card>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />
      <SubmitButton isPending={isPending} label="Save targets" />
    </form>
  )
}
