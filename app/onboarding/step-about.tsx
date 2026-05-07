import type { Sex } from '@/lib/calculations'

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
        <Field label="Your name">
          <input
            type="text"
            value={name}
            onChange={e => onChange('name', e.target.value)}
            placeholder="e.g. Pratyush"
            className="w-full bg-bg border border-border rounded-md px-3 py-3 text-fg focus:outline-none focus:border-accent"
          />
          {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
        </Field>

        <Field label="Age">
          <input
            type="number"
            inputMode="numeric"
            value={age}
            onChange={e => onChange('age', e.target.value)}
            placeholder="e.g. 28"
            min="10"
            max="120"
            className="w-full bg-bg border border-border rounded-md px-3 py-3 text-fg font-mono focus:outline-none focus:border-accent"
          />
          {errors.age && <p className="text-xs text-red-400 mt-1">{errors.age}</p>}
        </Field>

        <Field label="Biological sex">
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
          {errors.sex && <p className="text-xs text-red-400 mt-1">{errors.sex}</p>}
        </Field>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-fg-muted mb-1.5 uppercase tracking-widest">{label}</label>
      {children}
    </div>
  )
}
