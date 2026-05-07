'use client'

import { useState, useTransition } from 'react'
import { Globe, Loader2, Pencil, Plus, Search, X } from 'lucide-react'
import {
  createCustomFood,
  importUsdaFood,
  searchUsda,
  type SimpleFood,
  type UsdaSearchHit,
} from './foods-actions'

const CATEGORIES = [
  'grain', 'dal', 'dairy', 'supplement', 'beverage',
  'fruit', 'vegetable', 'snack', 'condiment', 'other',
] as const

type Mode = 'manual' | 'usda'

export function NewFoodPanel({ onCreated }: { onCreated: (food: SimpleFood) => void }) {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('manual')

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full border border-dashed border-border rounded-md px-3 py-2.5 text-xs text-fg-muted hover:text-fg hover:border-fg-muted transition-colors flex items-center justify-center gap-1.5"
      >
        <Plus size={14} />
        New food (custom or USDA)
      </button>
    )
  }

  return (
    <div className="bg-bg border border-border rounded-md p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 text-xs">
          <ModeTab active={mode === 'manual'} onClick={() => setMode('manual')} icon={<Pencil size={12} />}>
            Manual
          </ModeTab>
          <ModeTab active={mode === 'usda'} onClick={() => setMode('usda')} icon={<Globe size={12} />}>
            USDA
          </ModeTab>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-fg-muted hover:text-fg p-1"
          aria-label="Close"
        >
          <X size={14} />
        </button>
      </div>

      {mode === 'manual' ? (
        <ManualForm
          onSaved={(food) => {
            onCreated(food)
            setOpen(false)
          }}
        />
      ) : (
        <UsdaSearch
          onImported={(food) => {
            onCreated(food)
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}

function ModeTab({
  active, onClick, icon, children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1 rounded-md flex items-center gap-1 transition-colors ${
        active
          ? 'bg-accent text-bg font-semibold'
          : 'text-fg-muted hover:text-fg'
      }`}
    >
      {icon}
      {children}
    </button>
  )
}

// ============================================================================
// Manual entry
// ============================================================================
function ManualForm({ onSaved }: { onSaved: (food: SimpleFood) => void }) {
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState<string>('other')
  const [servingSize, setServingSize] = useState('100')
  const [servingDescription, setServingDescription] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [fiber, setFiber] = useState('')
  const [showMicros, setShowMicros] = useState(false)
  const [iron, setIron] = useState('')
  const [calcium, setCalcium] = useState('')
  const [b12, setB12] = useState('')
  const [zinc, setZinc] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function submit() {
    if (!name || !servingSize || !calories) return
    setError(null)
    startTransition(async () => {
      const res = await createCustomFood({
        name,
        brand: brand || null,
        category,
        serving_size_g: Number(servingSize),
        serving_description: servingDescription || null,
        calories: Number(calories || 0),
        protein_g: Number(protein || 0),
        carbs_g: Number(carbs || 0),
        fat_g: Number(fat || 0),
        fiber_g: Number(fiber || 0),
        iron_mg: Number(iron || 0),
        calcium_mg: Number(calcium || 0),
        b12_mcg: Number(b12 || 0),
        zinc_mg: Number(zinc || 0),
      })
      if (res.ok && res.food) onSaved(res.food)
      else setError(res.error ?? 'Failed to save')
    })
  }

  return (
    <div
      className="space-y-3"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
          e.preventDefault()
          submit()
        }
      }}
    >
      <Field label="Name *">
        <input
          type="text" required value={name} onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Methi Paratha" className={inputCls}
        />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Brand">
          <input
            type="text" value={brand} onChange={(e) => setBrand(e.target.value)}
            placeholder="optional" className={inputCls}
          />
        </Field>
        <Field label="Category">
          <select
            value={category} onChange={(e) => setCategory(e.target.value)}
            className={`${inputCls} capitalize`}
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Serving size (g) *">
          <input
            type="number" required min="0.1" step="0.1" inputMode="decimal"
            value={servingSize} onChange={(e) => setServingSize(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
        <Field label="Serving description">
          <input
            type="text" value={servingDescription} onChange={(e) => setServingDescription(e.target.value)}
            placeholder='e.g. "1 piece"' className={inputCls}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Calories *">
          <input
            type="number" required min="0" step="0.1" inputMode="decimal"
            value={calories} onChange={(e) => setCalories(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
        <Field label="Protein (g)">
          <input
            type="number" min="0" step="0.1" inputMode="decimal"
            value={protein} onChange={(e) => setProtein(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
        <Field label="Carbs (g)">
          <input
            type="number" min="0" step="0.1" inputMode="decimal"
            value={carbs} onChange={(e) => setCarbs(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
        <Field label="Fat (g)">
          <input
            type="number" min="0" step="0.1" inputMode="decimal"
            value={fat} onChange={(e) => setFat(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
        <Field label="Fibre (g)">
          <input
            type="number" min="0" step="0.1" inputMode="decimal"
            value={fiber} onChange={(e) => setFiber(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </Field>
      </div>

      <button
        type="button"
        onClick={() => setShowMicros((v) => !v)}
        className="text-xs text-fg-muted hover:text-fg"
      >
        {showMicros ? '− Hide micros' : '+ Add micros (iron / calcium / B12 / zinc)'}
      </button>
      {showMicros && (
        <div className="grid grid-cols-2 gap-2">
          <Field label="Iron (mg)">
            <input type="number" min="0" step="0.01" inputMode="decimal"
              value={iron} onChange={(e) => setIron(e.target.value)} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="Calcium (mg)">
            <input type="number" min="0" step="0.1" inputMode="decimal"
              value={calcium} onChange={(e) => setCalcium(e.target.value)} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="B12 (mcg)">
            <input type="number" min="0" step="0.01" inputMode="decimal"
              value={b12} onChange={(e) => setB12(e.target.value)} className={`${inputCls} font-mono`} />
          </Field>
          <Field label="Zinc (mg)">
            <input type="number" min="0" step="0.01" inputMode="decimal"
              value={zinc} onChange={(e) => setZinc(e.target.value)} className={`${inputCls} font-mono`} />
          </Field>
        </div>
      )}

      {error && <p className="text-xs text-red-400">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={pending || !name || !servingSize || !calories}
        className="w-full bg-accent text-bg font-semibold rounded-md py-2 hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-1.5 text-sm"
      >
        {pending ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
        {pending ? 'Saving…' : 'Save food'}
      </button>
    </div>
  )
}

// ============================================================================
// USDA search
// ============================================================================
function UsdaSearch({ onImported }: { onImported: (food: SimpleFood) => void }) {
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<UsdaSearchHit[]>([])
  const [searching, startSearch] = useTransition()
  const [importing, startImport] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [importingId, setImportingId] = useState<number | null>(null)
  const [searched, setSearched] = useState(false)

  function doSearch() {
    if (!query.trim()) return
    setError(null)
    setSearched(true)
    startSearch(async () => {
      const res = await searchUsda(query)
      if (res.ok && res.hits) setHits(res.hits)
      else { setHits([]); setError(res.error ?? 'Search failed') }
    })
  }

  function doImport(hit: UsdaSearchHit) {
    setError(null)
    setImportingId(hit.fdcId)
    startImport(async () => {
      const res = await importUsdaFood(hit)
      setImportingId(null)
      if (res.ok && res.food) onImported(res.food)
      else setError(res.error ?? 'Import failed')
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                doSearch()
              }
            }}
            placeholder="Search USDA: chicken, almond, banana…"
            className="w-full bg-surface border border-border rounded-md pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-accent"
          />
        </div>
        <button
          type="button"
          onClick={doSearch}
          disabled={searching || !query.trim()}
          className="px-3 bg-accent text-bg font-semibold rounded-md text-sm hover:opacity-90 disabled:opacity-50 flex items-center gap-1"
        >
          {searching ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
          Search
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {!searching && searched && hits.length === 0 && !error && (
        <p className="text-xs text-fg-muted">No matches. Try a simpler query.</p>
      )}

      {hits.length > 0 && (
        <ul className="space-y-2 max-h-80 overflow-y-auto">
          {hits.map((h) => (
            <li
              key={h.fdcId}
              className="bg-surface border border-border rounded-md p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm truncate">
                  {h.brandName ? `${h.brandName} — ` : ''}{h.description}
                </p>
                <p className="text-xs text-fg-muted">
                  <span className="font-mono">{Math.round(h.calories)}</span> kcal /100g
                  {' · '}
                  <span className="font-mono">P{h.protein_g.toFixed(1)}</span>
                  {' '}
                  <span className="font-mono">C{h.carbs_g.toFixed(1)}</span>
                  {' '}
                  <span className="font-mono">F{h.fat_g.toFixed(1)}</span>
                  {' · '}
                  <span className="lowercase">{h.dataType}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => doImport(h)}
                disabled={importing}
                className="shrink-0 px-2.5 py-1.5 bg-accent text-bg text-xs font-semibold rounded-md hover:opacity-90 disabled:opacity-50 flex items-center gap-1"
              >
                {importing && importingId === h.fdcId
                  ? <Loader2 size={12} className="animate-spin" />
                  : <Plus size={12} />}
                Import
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="text-[10px] text-fg-muted leading-relaxed">
        USDA values are per 100g. Imported foods become custom entries you can re-use later;
        adjust serving multiplier when logging.
      </p>
    </div>
  )
}

// ============================================================================
// Helpers
// ============================================================================
const inputCls =
  'w-full bg-surface border border-border rounded-md px-2.5 py-2 text-sm text-fg focus:outline-none focus:border-accent'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[10px] uppercase tracking-widest text-fg-muted mb-1">{label}</span>
      {children}
    </label>
  )
}
