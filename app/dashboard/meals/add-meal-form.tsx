'use client'

import { useState, useTransition } from 'react'
import { Plus } from 'lucide-react'
import { addMeal } from './actions'

type Food = {
  id: string
  name: string
  brand: string | null
  serving_description: string | null
  calories: number
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'supplement'] as const

export function AddMealForm({ foods }: { foods: Food[] }) {
  const [foodId, setFoodId] = useState(foods[0]?.id ?? '')
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]>('snack')
  const [servings, setServings] = useState('1')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const selected = foods.find((f) => f.id === foodId)
  const projected = selected ? selected.calories * Number(servings || 0) : 0

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await addMeal(fd)
        setServings('1')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">Log a meal</h2>

      <div>
        <label className="block text-xs text-fg-muted mb-1.5">Food</label>
        <select
          name="food_id"
          value={foodId}
          onChange={(e) => setFoodId(e.target.value)}
          className="w-full bg-bg border border-border rounded-md px-3 py-2.5 text-fg focus:outline-none focus:border-accent"
        >
          {foods.map((f) => (
            <option key={f.id} value={f.id}>
              {f.brand ? `${f.brand} — ` : ''}{f.name}
              {f.serving_description ? ` (${f.serving_description})` : ''}
            </option>
          ))}
        </select>
      </div>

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

      {error && (
        <p className="text-xs text-red-400 border border-red-500/30 rounded-md p-2">{error}</p>
      )}

      <button
        type="submit"
        disabled={isPending || !foodId}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2.5 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1.5"
      >
        <Plus size={16} />
        {isPending ? 'Adding…' : 'Add meal'}
      </button>
    </form>
  )
}
