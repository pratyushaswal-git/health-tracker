'use client'

import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import { DeleteConfirm } from '../_components/delete-confirm'
import { clearAllData } from './actions'

export function DangerZone() {
  const router = useRouter()

  async function handleClear() {
    const result = await clearAllData()
    if (result.ok) {
      // Hard-refresh dashboard so all counters reset
      router.refresh()
    }
    return result
  }

  return (
    <section className="bg-red-500/5 border border-red-500/30 rounded-xl p-4 space-y-3">
      <h2 className="text-xs uppercase tracking-widest text-red-400">Danger zone</h2>
      <p className="text-sm text-fg-muted">
        Permanently delete all your tracking data — water, meals, workouts, sleep, weight,
        measurements, energy and meditation logs. Your profile and custom foods are kept.
      </p>
      <DeleteConfirm
        title="Clear all data?"
        description="Every log entry will be deleted. Your profile settings and custom foods are not affected. This cannot be undone."
        onConfirm={handleClear}
        triggerLabel="Clear all data"
        triggerClassName="w-full bg-red-500/10 border border-red-500/40 hover:bg-red-500/20 hover:border-red-500 text-red-400 rounded-md py-3 font-medium transition-colors text-sm flex items-center justify-center gap-2"
        iconOnly={false}
      />
    </section>
  )
}
