'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { addMeal } from './actions'
import { initialFormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'

type Food = {
  id: string
  name: string
  brand: string | null
  serving_description: string | null
  calories: number
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'supplement'] as const

function foodMatches(f: Food, q: string): boolean {
  const haystack = `${f.name} ${f.brand ?? ''}`.toLowerCase()
  return q.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word))
}

export function AddMealForm({ foods }: { foods: Food[] }) {
  const [state, formAction, isPending] = useActionState(addMeal, initialFormState)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Food | null>(null)
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]>('snack')
  const [servings, setServings] = useState('1')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return [] as Food[]
    return foods.filter((f) => foodMatches(f, q)).slice(0, 8)
  }, [query, foods])

  const projected = selected ? selected.calories * Number(servings || 0) : 0

  // Reset on success
  useEffect(() => {
    if (state.ok) {
      setSelected(null)
      setQuery('')
      setServings('1')
    }
  }, [state.ok, state.key])

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">Log a meal</h2>

      {/* Food picker */}
      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Food</label>
        {selected ? (
          <div className="flex items-center justify-between bg-bg border border-accent rounded-md px-3 py-2.5">
            <div className="min-w-0">
              <p className="text-sm truncate">
                {selected.brand ? `${selected.brand} — ` : ''}{selected.name}
              </p>
              <p className="text-xs text-fg-muted truncate">
                {selected.serving_description ?? `${selected.calories} kcal/serving`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-fg-muted hover:text-fg p-1"
              aria-label="Change food"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="relative">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pintola, dal, paratha…"
                autoComplete="off"
                className="w-full bg-bg border border-border rounded-md pl-9 pr-3 py-2.5 text-fg focus:outline-none focus:border-accent"
              />
            </div>
            {filtered.length > 0 && (
              <ul className="mt-2 bg-bg border border-border rounded-md overflow-hidden max-h-64 overflow-y-auto">
                {filtered.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(f)
                        setQuery('')
                      }}
                      className="w-full text-left px-3 py-2.5 hover:bg-surface transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm truncate">
                          {f.brand ? `${f.brand} — ` : ''}{f.name}
                        </p>
                        {f.serving_description && (
                          <p className="text-xs text-fg-muted truncate">{f.serving_description}</p>
                        )}
                      </div>
                      <span className="font-mono text-xs text-fg-muted shrink-0">
                        {Math.round(f.calories)} kcal
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {query.trim() && filtered.length === 0 && (
              <p className="mt-2 text-xs text-fg-muted px-1">No foods match "{query}".</p>
            )}
          </div>
        )}
        <input type="hidden" name="food_id" value={selected?.id ?? ''} />
      </div>

      {/* Servings + meal type */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-fg-muted mb-1.5">Servings</label>
          <input
            type="number"
            name="serving_multiplier"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            min="0.1"
            step="0.1"
            inputMode="decimal"
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg font-mono focus:outline-none focus:border-accent"
          />
        </div>
        <div>
          <label className="block text-xs text-fg-muted mb-1.5">Type</label>
          <select
            name="meal_type"
            value={mealType}
            onChange={(e) => setMealType(e.target.value as typeof MEAL_TYPES[number])}
            className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent capitalize"
          >
            {MEAL_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-fg-muted">
        <span>Projected</span>
        <span className="font-mono text-fg">{Math.round(projected)} kcal</span>
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <button
        type="submit"
        disabled={isPending || !selected}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1.5"
      >
        <Plus size={16} />
        {isPending ? 'Adding…' : 'Add meal'}
      </button>
    </form>
  )
}
