'use client'

import { useEffect, useState } from 'react'
import { Check, AlertCircle } from 'lucide-react'

/**
 * Inline saved/error message. Auto-clears after 2.5s on success.
 * Pass the result key from useActionState — when it changes, we re-show.
 */
export function SavedToast({
  ok,
  message,
  resultKey,
}: {
  ok: boolean | null
  message: string | null
  resultKey: number
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (ok === null) return
    setVisible(true)
    if (ok) {
      const t = setTimeout(() => setVisible(false), 2500)
      return () => clearTimeout(t)
    }
  }, [ok, resultKey])

  if (!visible || ok === null) return null

  return (
    <div
      role="status"
      className={`flex items-center gap-2 text-sm rounded-md p-2.5 ${
        ok
          ? 'bg-accent/10 border border-accent/30 text-accent'
          : 'bg-red-500/10 border border-red-500/30 text-red-400'
      }`}
    >
      {ok ? <Check size={16} /> : <AlertCircle size={16} />}
      <span>{message}</span>
    </div>
  )
}
