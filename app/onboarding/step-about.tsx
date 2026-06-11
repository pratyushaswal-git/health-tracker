import type { Sex } from '@/lib/calculations'
import { Field, TextInput } from '@/app/_components/ui'

type Props = {
  name: string
  age: string
  sex: Sex | ''
  onChange: (field: 'name' | 'age' | 'sex', value: string) => void
  errors: Partial<Record<'name' | 'age' | 'sex', string>>
}

export function StepAbout({ name, age, sex, onChange, errors }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">About you</h2>
        <p className="text-sm text-fg-muted mt-1">Let's start with the basics.</p>
      </div>

      <div className="space-y-4">
        <Field label="Your name" caps error={errors.name}>
          <TextInput
            type="text"
            value={name}
            onChange={e => onChange('name', e.target.value)}
            placeholder="e.g. Pratyush"
          />
        </Field>

        <Field label="Age" caps error={errors.age}>
          <TextInput
            type="number"
            mono
            inputMode="numeric"
            value={age}
            onChange={e => onChange('age', e.target.value)}
            placeholder="e.g. 28"
            min="10"
            max="120"
          />
        </Field>

        <Field label="Biological sex" caps error={errors.sex}>
          <div className="grid grid-cols-2 gap-3">
            {(['male', 'female'] as const).map(s => (
              <label
                key={s}
                className={`flex items-center justify-center gap-2 rounded-md border py-3 cursor-pointer transition-colors ${
                  sex === s
                    ? 'border-accent bg-accent/10 text-fg'
                    : 'border-border bg-surface text-fg-muted hover:border-accent/40'
                }`}
              >
                <input
                  type="radio"
                  name="sex"
                  value={s}
                  checked={sex === s}
                  onChange={() => onChange('sex', s)}
                  className="sr-only"
                />
                <span className="font-medium capitalize">{s}</span>
              </label>
            ))}
          </div>
        </Field>
      </div>
    </div>
  )
}
