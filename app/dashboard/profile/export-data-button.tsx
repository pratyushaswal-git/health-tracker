'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, ChevronRight } from 'lucide-react'

/**
 * Profile menu row for "Export my data". Instead of downloading immediately
 * (easy to tap by accident), it opens a confirmation dialog; only on confirm
 * does it trigger the /api/export download.
 */
export function ExportDataButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      confirmRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  function handleDownload() {
    // Programmatic same-origin download; the server's Content-Disposition
    // attachment header supplies the filename.
    const a = document.createElement('a')
    a.href = '/api/export'
    a.download = ''
    document.body.appendChild(a)
    a.click()
    a.remove()
    setOpen(false)
  }

  function onBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full text-left flex items-center gap-4 bg-surface border border-border rounded-xl px-4 py-4 hover:border-accent/40 active:scale-[0.98] transition-all"
      >
        <Download size={20} className="text-accent flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Export my data</p>
          <p className="text-xs text-fg-muted truncate">Download all your logs as JSON</p>
        </div>
        <ChevronRight size={18} className="text-fg-muted flex-shrink-0" />
      </button>

      <dialog
        ref={dialogRef}
        onClick={onBackdropClick}
        onClose={() => setOpen(false)}
        className="m-0 p-0 max-w-sm w-[calc(100%-2rem)] bg-transparent text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm rounded-xl"
        style={{ position: 'fixed', inset: 0, margin: 'auto' }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-surface border border-border rounded-xl p-5 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="bg-accent/10 border border-accent/30 rounded-full p-2 shrink-0">
              <Download size={20} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold leading-tight">Export your data?</h3>
              <p className="mt-1 text-sm text-fg-muted">
                This downloads all your logs (water, meals, workouts, sleep, weight,
                measurements, energy, meditation, supplements) as a JSON file.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex-1 bg-bg border border-border hover:border-fg-muted rounded-md py-2.5 font-medium transition-colors focus:outline-none focus:border-accent"
            >
              Cancel
            </button>
            <button
              ref={confirmRef}
              type="button"
              onClick={handleDownload}
              className="flex-1 bg-accent text-bg rounded-md py-2.5 font-semibold hover:opacity-90 transition-opacity focus:outline-none"
            >
              Download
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
