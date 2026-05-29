'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { Trash2, AlertTriangle } from 'lucide-react'

type DeleteResult = { ok: boolean; error?: string } | void

export function DeleteConfirm({
  title,
  description,
  onConfirm,
  triggerLabel,
  triggerClassName,
  iconOnly = true,
}: {
  title: string
  description: string
  /** Server action (or any async fn). Should ideally return { ok, error? }. */
  onConfirm: () => Promise<DeleteResult>
  /** Custom trigger content (e.g. text + icon). Defaults to <Trash2 />. */
  triggerLabel?: React.ReactNode
  triggerClassName?: string
  iconOnly?: boolean
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  // Sync <dialog> open state with React state so we can do exit animations
  // and trap clicks on the backdrop reliably.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Land focus on the safe (Cancel) action rather than the destructive
      // Delete button, so an accidental Enter doesn't delete anything.
      cancelRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  function close() {
    if (isPending) return
    setOpen(false)
  }

  function handleConfirm() {
    setError(null)
    startTransition(async () => {
      try {
        const result = await onConfirm()
        if (result && typeof result === 'object' && 'ok' in result && !result.ok) {
          setError(result.error ?? 'Delete failed')
          return
        }
        setOpen(false)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Delete failed')
      }
    })
  }

  function onBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    // Native <dialog> fires click events on itself when the backdrop is clicked;
    // the inner content stops propagation so this only fires for backdrop clicks.
    if (e.target === dialogRef.current) close()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
        aria-label={typeof triggerLabel === 'string' ? triggerLabel : 'Delete'}
        className={
          triggerClassName ??
          'text-fg-muted hover:text-red-400 transition-colors p-2'
        }
      >
        {iconOnly ? <Trash2 size={16} /> : (triggerLabel ?? <Trash2 size={16} />)}
      </button>

      <dialog
        ref={dialogRef}
        onClick={onBackdropClick}
        onClose={() => setOpen(false)}
        className="m-0 p-0 max-w-sm w-[calc(100%-2rem)] bg-transparent text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm rounded-xl"
        style={{ position: 'fixed', inset: 0, margin: 'auto' }}
      >
        {/* Inner stops backdrop click from bubbling to dialog */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-surface border border-border rounded-xl p-5 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="bg-red-500/10 border border-red-500/30 rounded-full p-2 shrink-0">
              <AlertTriangle size={20} className="text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold leading-tight">{title}</h3>
              <p className="mt-1 text-sm text-fg-muted">{description}</p>
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400 border border-red-500/30 rounded-md p-2 bg-red-500/5">
              {error}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              ref={cancelRef}
              type="button"
              onClick={close}
              disabled={isPending}
              className="flex-1 bg-bg border border-border hover:border-fg-muted rounded-md py-2.5 font-medium transition-colors disabled:opacity-60 focus:outline-none focus:border-accent"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white rounded-md py-2.5 font-medium transition-colors disabled:opacity-60"
            >
              {isPending ? 'Deleting…' : 'Delete'}
            </button>
          </div>

          <p className="text-center text-[11px] text-fg-muted">
            Press <kbd className="font-mono">Esc</kbd> to cancel
          </p>
        </div>
      </dialog>
    </>
  )
}
