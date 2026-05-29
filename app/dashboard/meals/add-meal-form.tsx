'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { addMeal } from './actions'
import type { SimpleFood } from './foods-actions'
import { initialFormState, type FormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { NewFoodPanel } from './new-food-panel'
import type { MealRow } from './meals-today'

export type Food = {
  id: string
  name: string
  brand: string | null
  category: string | null
  serving_description: string | null
  calories: number
}

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack', 'supplement'] as const

function foodMatches(f: Food, q: string): boolean {
  const haystack = `${f.name} ${f.brand ?? ''}`.toLowerCase()
  return q.split(/\s+/).filter(Boolean).every((word) => haystack.includes(word))
}

export function AddMealForm({
  foods: initialFoods,
  onOptimisticAdd,
}: {
  foods: Food[]
  onOptimisticAdd?: (row: MealRow) => void
}) {
  const [state, formAction, isPending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      // Optimistically insert the row before the server enriches + persists it.
      // (Meals stay online-only — no offline queue — because the server
      // recomputes macros/micros from the foods table on insert.)
      if (selected && onOptimisticAdd) {
        const mult = Number(servings) || 0
        onOptimisticAdd({
          id: `optimistic-${crypto.randomUUID()}`,
          meal_type: mealType,
          serving_multiplier: mult,
          calories: selected.calories * mult,
          foods: { name: selected.name, brand: selected.brand },
          optimistic: true,
        })
      }
      return addMeal(prev, formData)
    },
    initialFormState,
  )
  // Locally-mirrored food list so a freshly-created food appears immediately
  // without waiting for the page revalidation round-trip.
  const [foods, setFoods] = useState<Food[]>(initialFoods)
  useEffect(() => { setFoods(initialFoods) }, [initialFoods])

  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Food | null>(null)
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]>('snack')
  const [servings, setServings] = useState('1')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  // Distinct, sorted categories present in the library
  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const f of foods) if (f.category) set.add(f.category)
    return Array.from(set).sort()
  }, [foods])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let pool = foods
    if (activeCategory) pool = pool.filter((f) => f.category === activeCategory)
    if (q) {
      return pool.filter((f) => foodMatches(f, q)).slice(0, 12)
    }
    // With a category active and no query, show top 12 in that category
    if (activeCategory) return pool.slice(0, 12)
    return [] as Food[]
  }, [query, foods, activeCategory])

  const projected = selected ? selected.calories * Number(servings || 0) : 0

  // Reset on success
  useEffect(() => {
    if (state.ok) {
      setSelected(null)
      setQuery('')
      setServings('1')
    }
  }, [state.ok, state.key])

  function handleNewFood(food: SimpleFood) {
    // Inject into the local list and auto-select. Page revalidation will reconcile.
    const asFood: Food = {
      id: food.id,
      name: food.name,
      brand: food.brand,
      category: food.category,
      serving_description: food.serving_description,
      calories: Number(food.calories),
    }
    setFoods((prev) => [asFood, ...prev.filter((f) => f.id !== asFood.id)])
    setSelected(asFood)
    setQuery('')
  }

  return (
    <form action={formAction} className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">Log a meal</h2>

      {/* Food picker */}
      <div className="space-y-2">
        <label className="block text-xs text-fg-muted">Food</label>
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
          <>
            {categories.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
                <CategoryChip
                  active={activeCategory === null}
                  onClick={() => setActiveCategory(null)}
                  label="All"
                />
                {categories.map((c) => (
                  <CategoryChip
                    key={c}
                    active={activeCategory === c}
                    onClick={() => setActiveCategory(activeCategory === c ? null : c)}
                    label={c}
                  />
                ))}
              </div>
            )}

            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  activeCategory
                    ? `Search ${activeCategory}…`
                    : 'Search Pintola, dal, paratha…'
                }
                autoComplete="off"
                className="w-full bg-bg border border-border rounded-md pl-9 pr-3 py-2.5 text-fg focus:outline-none focus:border-accent"
              />
            </div>

            {filtered.length > 0 && (
              <ul className="bg-bg border border-border rounded-md overflow-hidden max-h-64 overflow-y-auto">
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
              <p className="text-xs text-fg-muted px-1">No foods match "{query}".</p>
            )}

            <NewFoodPanel onCreated={handleNewFood} />
          </>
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
        {isPending
          ? <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
          : <Plus size={16} />}
        {isPending ? 'Adding…' : 'Add meal'}
      </button>
    </form>
  )
}

function CategoryChip({
  active, onClick, label,
}: {
  active: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 px-3 py-1 rounded-full text-xs capitalize border transition-colors ${
        active
          ? 'bg-accent text-bg border-accent font-semibold'
          : 'bg-bg text-fg-muted border-border hover:text-fg hover:border-fg-muted'
      }`}
    >
      {label}
    </button>
  )
}
