import { Check } from 'lucide-react'

const STEPS = ['About', 'Body', 'Goal', 'Activity', 'Confirm']

export function OnboardingMockup() {
  const active = 4
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 w-full">
      <div className="flex items-center justify-between mb-5">
        <span className="text-xs uppercase tracking-wider text-fg-muted">Setup</span>
        <span className="text-xs font-mono text-fg-muted">Step {active}/5</span>
      </div>
      <div className="flex items-center gap-1.5 mb-6">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i < active ? 'bg-accent' : 'bg-border'}`}
          />
        ))}
      </div>
      <p className="text-sm text-fg-muted mb-4">Lose fat at a comfortable pace</p>
      <div className="space-y-2.5">
        {[
          { label: 'Calories', value: '2,200', unit: 'kcal' },
          { label: 'Protein', value: '180', unit: 'g' },
          { label: 'Carbs', value: '240', unit: 'g' },
          { label: 'Fat', value: '70', unit: 'g' },
          { label: 'Water', value: '14', unit: 'glasses' },
        ].map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-lg border border-border bg-bg/40 px-3 py-2 text-sm"
          >
            <span className="inline-flex items-center gap-2 text-fg-muted">
              <Check className="w-3.5 h-3.5 text-accent" />
              {row.label}
            </span>
            <span className="font-mono">
              {row.value} <span className="text-fg-muted">{row.unit}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
