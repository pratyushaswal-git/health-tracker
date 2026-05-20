'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { LogOut } from 'lucide-react'
import { signout } from '@/app/(auth)/actions'
import { drain, pending } from '@/lib/offline/queue'
import { wipeAll } from '@/lib/offline/db'

export function SignOutButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function close() {
    if (isPending) return
    setOpen(false)
  }

  function handleConfirm() {
    startTransition(async () => {
      // Try to flush any pending offline writes BEFORE we lose the session.
      // If we can't flush them now (offline / partial fail), wipe to avoid
      // leaking one user's queued data into another account on the device.
      try {
        const before = await pending()
        if (before > 0) await drain()
        await wipeAll()
      } catch {
        // ignore — proceed with sign-out regardless
      }
      // Purge the SW's cached HTML + RSC payloads — they hold this user's
      // rendered data. Static assets + images are not user-specific, so we
      // leave those for a fast next load.
      try {
        if (typeof caches !== 'undefined') {
          const keys = await caches.keys()
          await Promise.all(
            keys
              .filter((k) => k.includes('-pages-') || k.includes('-rsc-'))
              .map((k) => caches.delete(k)),
          )
        }
      } catch {
        // ignore — sign-out proceeds regardless
      }
      await signout()
      // signout() redirects to /login, so this line is never reached
    })
  }

  function onBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) close()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full bg-bg border border-border hover:border-red-400 hover:text-red-400 rounded-md py-2.5 font-medium transition-colors flex items-center justify-center gap-1.5"
      >
        <LogOut size={16} />
        Sign out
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
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-full p-2 shrink-0">
              <LogOut size={20} className="text-amber-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold leading-tight">Sign out?</h3>
              <p className="mt-1 text-sm text-fg-muted">
                You'll be taken back to the login page.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={close}
              disabled={isPending}
              className="flex-1 bg-bg border border-border hover:border-fg-muted rounded-md py-2.5 font-medium transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white rounded-md py-2.5 font-medium transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Signing out…
                </>
              ) : (
                <>
                  <LogOut size={15} />
                  Sign out
                </>
              )}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
