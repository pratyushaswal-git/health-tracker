import { Field, TextInput } from '@/app/_components/ui'

type Props = {
  weightKg: string
  heightCm: string
  onChange: (field: 'weightKg' | 'heightCm', value: string) => void
  errors: Partial<Record<'weightKg' | 'heightCm', string>>
}

export function StepBody({ weightKg, heightCm, onChange, errors }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Body stats</h2>
        <p className="text-sm text-fg-muted mt-1">Used to calculate your calorie needs accurately.</p>
      </div>

      <div className="space-y-4">
        <Field label="Current weight (kg)" caps error={errors.weightKg}>
          <TextInput
            type="number"
            mono
            inputMode="decimal"
            value={weightKg}
            onChange={e => onChange('weightKg', e.target.value)}
            placeholder="e.g. 95"
            min="20"
            max="500"
            step="0.1"
          />
        </Field>

        <Field label="Height (cm)" caps error={errors.heightCm}>
          <TextInput
            type="number"
            mono
            inputMode="decimal"
            value={heightCm}
            onChange={e => onChange('heightCm', e.target.value)}
            placeholder="e.g. 174"
            min="50"
            max="300"
            step="0.1"
          />
        </Field>
      </div>
    </div>
  )
}
