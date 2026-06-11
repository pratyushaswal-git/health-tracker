'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { Plus, X, Star } from 'lucide-react'
import { addMeal } from './actions'
import { toggleFavorite, type SimpleFood } from './foods-actions'
import { Chip, Field, SearchInput, Select, SubmitButton, TextInput } from '@/app/_components/ui'
import { initialFormState, type FormState } from '../_components/form-state'
import { SavedToast } from '../_components/saved-toast'
import { NewFoodPanel } from './new-food-panel'
import { tap } from '@/lib/haptics'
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

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Relevance score for a food against a query. 0 = no match (filtered out).
 * prefix-of-name (3) > word-boundary in name (2) > substring anywhere (1).
 * `boost` lifts foods the user logs often (recents / frequents).
 */
function scoreFood(f: Food, q: string, boost: number): number {
  const name = f.name.toLowerCase()
  const haystack = `${f.name} ${f.brand ?? ''}`.toLowerCase()
  const words = q.split(/\s+/).filter(Boolean)
  if (!words.every((w) => haystack.includes(w))) return 0
  let score = 1
  if (name.startsWith(q)) score = 3
  else if (new RegExp(`\\b${escapeRegex(q)}`).test(name)) score = 2
  return score + boost
}

export function AddMealForm({
  foods: initialFoods,
  favorites = [],
  favoriteIds = [],
  recents = [],
  frequents = [],
  defaultMealType = 'snack',
  onOptimisticAdd,
}: {
  foods: Food[]
  favorites?: Food[]
  favoriteIds?: string[]
  recents?: Food[]
  frequents?: Food[]
  defaultMealType?: string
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
  const [mealType, setMealType] = useState<string>(defaultMealType)
  const [servings, setServings] = useState('1')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  // Distinct, sorted categories present in the library
  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const f of foods) if (f.category) set.add(f.category)
    return Array.from(set).sort()
  }, [foods])

  // Optimistic favorite set — starred ids update instantly on tap; the server
  // reconciles via revalidation. Re-syncs if the server prop changes.
  const [favSet, setFavSet] = useState<Set<string>>(() => new Set(favoriteIds))
  useEffect(() => { setFavSet(new Set(favoriteIds)) }, [favoriteIds])

  function toggleFav(foodId: string) {
    tap()
    const next = !favSet.has(foodId)
    setFavSet((prev) => {
      const s = new Set(prev)
      if (next) s.add(foodId)
      else s.delete(foodId)
      return s
    })
    // Fire-and-forget; roll the optimistic state back if the server rejects.
    toggleFavorite(foodId, next).then((res) => {
      if (!res.ok) {
        setFavSet((prev) => {
          const s = new Set(prev)
          if (next) s.delete(foodId)
          else s.add(foodId)
          return s
        })
      }
    })
  }

  // Foods the user logs often (or has starred) get a ranking boost in search.
  const priorityIds = useMemo(
    () => new Set([...recents, ...frequents].map((f) => f.id)),
    [recents, frequents],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let pool = foods
    if (activeCategory) pool = pool.filter((f) => f.category === activeCategory)
    if (q) {
      const boost = (id: string) =>
        (favSet.has(id) ? 1 : 0) + (priorityIds.has(id) ? 0.5 : 0)
      return pool
        .map((f) => ({ f, s: scoreFood(f, q, boost(f.id)) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || a.f.name.localeCompare(b.f.name))
        .slice(0, 12)
        .map((x) => x.f)
    }
    // With a category active and no query, show top 12 in that category
    if (activeCategory) return pool.slice(0, 12)
    return [] as Food[]
  }, [query, foods, activeCategory, priorityIds, favSet])

  // Idle = no search text and no category filter → show Recent / Frequent.
  const isIdle = !query.trim() && !activeCategory

  const projected = selected ? selected.calories * Number(servings || 0) : 0

  // Reset on success
  useEffect(() => {
    if (state.ok) {
      setSelected(null)
      setQuery('')
      setServings('1')
    }
  }, [state.ok, state.key])

  function pick(f: Food) {
    setSelected(f)
    setQuery('')
  }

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
                <Chip
                  active={activeCategory === null}
                  onClick={() => setActiveCategory(null)}
                  label="All"
                />
                {categories.map((c) => (
                  <Chip
                    key={c}
                    active={activeCategory === c}
                    onClick={() => setActiveCategory(activeCategory === c ? null : c)}
                    label={c}
                  />
                ))}
              </div>
            )}

            <SearchInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeCategory
                  ? `Search ${activeCategory}…`
                  : 'Search Pintola, dal, paratha…'
              }
            />

            {isIdle ? (
              <>
                {favorites.length > 0 && (
                  <FoodSection
                    label="Favorites"
                    foods={favorites}
                    onSelect={pick}
                    favSet={favSet}
                    onToggleFavorite={toggleFav}
                  />
                )}
                {recents.length > 0 && (
                  <FoodSection
                    label="Recent"
                    foods={recents}
                    onSelect={pick}
                    favSet={favSet}
                    onToggleFavorite={toggleFav}
                  />
                )}
                {frequents.length > 0 && (
                  <FoodSection
                    label="Frequent"
                    foods={frequents}
                    onSelect={pick}
                    favSet={favSet}
                    onToggleFavorite={toggleFav}
                  />
                )}
                {favorites.length === 0 && recents.length === 0 && frequents.length === 0 && (
                  <p className="text-xs text-fg-muted px-1">
                    Search the library or add a new food below.
                  </p>
                )}
              </>
            ) : (
              <>
                {filtered.length > 0 && (
                  <ul className="bg-bg border border-border rounded-md overflow-hidden max-h-64 overflow-y-auto">
                    {filtered.map((f) => (
                      <FoodRow
                        key={f.id}
                        food={f}
                        onSelect={pick}
                        isFavorite={favSet.has(f.id)}
                        onToggleFavorite={toggleFav}
                      />
                    ))}
                  </ul>
                )}
                {query.trim() && filtered.length === 0 && (
                  <p className="text-xs text-fg-muted px-1">No foods match &quot;{query}&quot;.</p>
                )}
              </>
            )}

            <NewFoodPanel onCreated={handleNewFood} />
          </>
        )}
        <input type="hidden" name="food_id" value={selected?.id ?? ''} />
      </div>

      {/* Servings + meal type */}
      <div className="grid grid-cols-2 gap-3">
        <Field label="Servings">
          <TextInput
            type="number"
            name="serving_multiplier"
            mono
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            min="0.1"
            step="0.1"
            inputMode="decimal"
          />
        </Field>
        <Field label="Type">
          <Select
            name="meal_type"
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="capitalize"
          >
            {MEAL_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="flex items-center justify-between text-xs text-fg-muted">
        <span>Projected</span>
        <span className="font-mono text-fg">{Math.round(projected)} kcal</span>
      </div>

      <SavedToast ok={state.ok} message={state.message} resultKey={state.key} />

      <SubmitButton
        isPending={isPending}
        disabled={!selected}
        size="md"
        icon={<Plus size={16} />}
        label="Add meal"
        pendingLabel="Adding…"
      />
    </form>
  )
}

// ---- Food picker rows --------------------------------------------------------

/** A single tappable food row with a favorite star (search + recent/frequent). */
function FoodRow({
  food,
  onSelect,
  isFavorite,
  onToggleFavorite,
}: {
  food: Food
  onSelect: (f: Food) => void
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
}) {
  return (
    <li className="flex items-center">
      <button
        type="button"
        onClick={() => onSelect(food)}
        className="flex-1 min-w-0 text-left px-3 py-2.5 hover:bg-surface transition-colors flex items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <p className="text-sm truncate">
            {food.brand ? `${food.brand} — ` : ''}{food.name}
          </p>
          {food.serving_description && (
            <p className="text-xs text-fg-muted truncate">{food.serving_description}</p>
          )}
        </div>
        <span className="font-mono text-xs text-fg-muted shrink-0">
          {Math.round(food.calories)} kcal
        </span>
      </button>
      <button
        type="button"
        onClick={() => onToggleFavorite(food.id)}
        aria-label={isFavorite ? `Unfavorite ${food.name}` : `Favorite ${food.name}`}
        aria-pressed={isFavorite}
        className={`px-3 self-stretch flex items-center transition-colors ${
          isFavorite ? 'text-accent' : 'text-fg-muted/50 hover:text-fg-muted'
        }`}
      >
        <Star size={16} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>
    </li>
  )
}

/** A labelled group of food rows (Favorites / Recent / Frequent). */
function FoodSection({
  label,
  foods,
  onSelect,
  favSet,
  onToggleFavorite,
}: {
  label: string
  foods: Food[]
  onSelect: (f: Food) => void
  favSet: Set<string>
  onToggleFavorite: (id: string) => void
}) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] uppercase tracking-widest text-fg-muted px-1">{label}</p>
      <ul className="bg-bg border border-border rounded-md overflow-hidden">
        {foods.map((f) => (
          <FoodRow
            key={f.id}
            food={f}
            onSelect={onSelect}
            isFavorite={favSet.has(f.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </ul>
    </div>
  )
}
