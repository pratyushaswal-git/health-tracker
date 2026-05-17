// Shared presentational primitives used across the profile sub-page forms
// (account / targets / body). Extracted so each sub-form can stay lean.

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">{title}</h2>
      {children}
    </section>
  )
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-fg-muted mb-1.5">{label}</label>
      {children}
    </div>
  )
}

export function NumberInput({
  name,
  value,
  step = '1',
}: {
  name: string
  value: number | null
  step?: string
}) {
  return (
    <input
      type="number"
      name={name}
      defaultValue={value ?? ''}
      step={step}
      min="0"
      inputMode="decimal"
      placeholder="—"
      className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
    />
  )
}

export function SubmitButton({
  isPending,
  label = 'Save',
}: {
  isPending: boolean
  label?: string
}) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-1.5"
    >
      {isPending ? (
        <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
      ) : null}
      {isPending ? 'Saving…' : label}
    </button>
  )
}
