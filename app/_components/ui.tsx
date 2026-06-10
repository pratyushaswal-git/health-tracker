'use client'

import { cloneElement, isValidElement, useId } from 'react'
import { Search } from 'lucide-react'

/**
 * Shared UI primitives — the single source of truth for form controls and
 * buttons across auth, onboarding, trackers, meals, and profile.
 *
 * Class strings intentionally mirror the styles that were previously
 * duplicated inline (~25 call sites), so migrating a call site produces an
 * equivalent rendered result. Tones:
 *   card    — input sits inside a bg-surface card  → bg-bg,      px-3  py-2.5
 *   page    — input sits directly on the page bg   → bg-surface, px-4  py-3
 *   compact — dense panels (e.g. new-food form)    → bg-surface, px-2.5 py-2 text-sm
 */

type Tone = 'card' | 'page' | 'compact'

const INPUT_BASE =
  'w-full border border-border rounded-md text-fg focus:outline-none focus:border-accent'

const TONE: Record<Tone, string> = {
  card: 'bg-bg px-3 py-2.5',
  page: 'bg-surface px-4 py-3',
  compact: 'bg-surface px-2.5 py-2 text-sm',
}

function inputCls(tone: Tone, mono?: boolean, extra?: string) {
  return [INPUT_BASE, TONE[tone], mono ? 'font-mono' : '', extra ?? '']
    .filter(Boolean)
    .join(' ')
}

// ---- Layout ------------------------------------------------------------------

export function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-fg-muted">{title}</h2>
      {children}
    </section>
  )
}

/**
 * Label + control + optional error. When `error` is set, the single element
 * child is cloned with id / aria-invalid / aria-describedby so screen readers
 * announce the error with the field.
 */
export function Field({
  label,
  error,
  caps = false,
  labelRight,
  children,
}: {
  label: string
  error?: string
  /** Uppercase wide-tracking label style (auth pages). */
  caps?: boolean
  /** Optional element rendered right of the label (e.g. "Forgot?" link). */
  labelRight?: React.ReactNode
  children: React.ReactNode
}) {
  const id = useId()
  const errorId = `${id}-error`

  const control =
    isValidElement(children)
      ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
          id,
          ...(error
            ? { 'aria-invalid': true, 'aria-describedby': errorId }
            : {}),
        })
      : children

  const labelEl = (
    <label
      htmlFor={id}
      className={
        caps
          ? 'block text-xs uppercase tracking-wider text-fg-muted'
          : 'block text-xs text-fg-muted'
      }
    >
      {label}
    </label>
  )

  return (
    <div>
      {labelRight ? (
        <div className={`flex items-center justify-between ${caps ? 'mb-2' : 'mb-1.5'}`}>
          {labelEl}
          {labelRight}
        </div>
      ) : (
        <div className={caps ? 'mb-2' : 'mb-1.5'}>{labelEl}</div>
      )}
      {control}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}

// ---- Inputs ------------------------------------------------------------------

type NativeInputProps = React.InputHTMLAttributes<HTMLInputElement>

export function TextInput({
  tone = 'card',
  mono = false,
  className,
  ...props
}: NativeInputProps & { tone?: Tone; mono?: boolean }) {
  return <input className={inputCls(tone, mono, className)} {...props} />
}

/**
 * Uncontrolled numeric input (profile forms pattern): `value` is the initial
 * value (defaultValue), shows an em-dash placeholder when empty.
 */
export function NumberInput({
  name,
  value,
  step = '1',
  tone = 'card',
}: {
  name: string
  value: number | null
  step?: string
  tone?: Tone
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
      className={inputCls(tone, true)}
    />
  )
}

export function TextArea({
  tone = 'card',
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { tone?: Tone }) {
  return (
    <textarea
      className={inputCls(tone, false, `resize-none ${className ?? ''}`)}
      {...props}
    />
  )
}

export function Select({
  tone = 'card',
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { tone?: Tone }) {
  return <select className={inputCls(tone, false, className)} {...props} />
}

/** Search input with the leading magnifier icon. */
export function SearchInput({
  tone = 'card',
  className,
  iconSize = 16,
  ...props
}: NativeInputProps & { tone?: Tone; iconSize?: number }) {
  return (
    <div className="relative">
      <Search
        size={iconSize}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
      />
      <input
        type="search"
        autoComplete="off"
        className={inputCls(tone, false, `pl-9 ${className ?? ''}`)}
        {...props}
      />
    </div>
  )
}

// ---- Buttons -----------------------------------------------------------------

export function Spinner({
  className = 'border-bg/30 border-t-bg',
}: {
  /** Ring color classes — default suits an accent (dark-text) background. */
  className?: string
}) {
  return (
    <span
      className={`h-4 w-4 rounded-full border-2 animate-spin inline-block ${className}`}
    />
  )
}

type ButtonVariant = 'primary' | 'ghost' | 'danger'
type ButtonSize = 'md' | 'lg'

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-bg font-semibold hover:opacity-90 disabled:opacity-60',
  ghost:
    'bg-bg border border-border text-fg font-medium hover:border-fg-muted disabled:opacity-60',
  danger:
    'bg-red-500 text-white font-semibold hover:opacity-90 disabled:opacity-60',
}

const BUTTON_SIZE: Record<ButtonSize, string> = {
  md: 'py-2.5',
  lg: 'py-3',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}) {
  return (
    <button
      className={[
        'w-full rounded-md transition-all active:scale-95 flex items-center justify-center gap-1.5',
        BUTTON_VARIANT[variant],
        BUTTON_SIZE[size],
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}

/**
 * Standard submit button with spinner state. `icon` renders left of the label
 * when idle (tracker forms show their tracker icon there).
 */
export function SubmitButton({
  isPending,
  label = 'Save',
  pendingLabel = 'Saving…',
  icon,
  variant = 'primary',
  size = 'lg',
  disabled,
  onClick,
}: {
  isPending: boolean
  label?: string
  pendingLabel?: string
  icon?: React.ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  /** e.g. haptic tap() — fires on press, before the action runs. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>
}) {
  // The spinner sits on an accent (dark text) or dark (light text) background
  // depending on variant — pick contrasting ring colors.
  const spinnerCls =
    variant === 'primary' ? undefined : 'border-border/50 border-t-fg'
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      disabled={isPending || disabled}
      onClick={onClick}
    >
      {isPending ? <Spinner className={spinnerCls} /> : icon}
      {isPending ? pendingLabel : label}
    </Button>
  )
}

// ---- Chips -------------------------------------------------------------------

export function Chip({
  active,
  onClick,
  label,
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
