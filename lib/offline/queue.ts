/**
 * Offline mutation queue API for tracker forms.
 *
 *   enqueueWrite()  — call from a client form when the network fails or
 *                     navigator.onLine is false. Returns instantly.
 *   drain()         — flush every queued mutation to Supabase in order.
 *                     Called by SyncManager on mount and on `online`.
 *   isOnline()      — single source of truth for the form wrappers.
 *
 * NOT a service-worker Background Sync — that API is unreliable on iOS and
 * also doesn't have direct Supabase credentials anyway. Drain runs in the
 * page's JS context where the auth session is already established.
 */

import { createClient } from '@/lib/supabase/client'
import {
  addPending,
  clearPending,
  listPending,
  pendingCount,
  removePending,
  setMeta,
  getMeta,
  wipeAll,
  type Op,
  type PendingMutation,
} from './db'

/** Crypto.randomUUID is available in modern browsers; this is a safe fallback. */
function uuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function isOnline(): boolean {
  if (typeof navigator === 'undefined') return true
  return navigator.onLine
}

// Defense in depth: a queued mutation is read from IndexedDB, which a
// determined user could hand-edit. RLS already confines any write to the
// signed-in user's own rows, but we also refuse to replay anything outside the
// known tracker tables / ops so a tampered entry can't target, say, `profiles`.
const ALLOWED_TABLES: ReadonlySet<string> = new Set([
  'water_logs',
  'sleep_logs',
  'energy_logs',
  'meditation_logs',
  'weight_logs',
  'measurements',
  'workouts',
  'supplement_logs',
])
const ALLOWED_OPS: ReadonlySet<Op> = new Set<Op>(['insert', 'upsert'])

export type EnqueueArgs = {
  table: string
  op: Op
  payload: Record<string, unknown>
  /** Required for upsert ops. e.g. 'user_id,date'. */
  conflict?: string
  /** Short human-readable label for the pending badge. */
  description?: string
}

/** Push a write into IDB. Resolves immediately. */
export async function enqueueWrite(args: EnqueueArgs): Promise<void> {
  await addPending({
    id: uuid(),
    table: args.table,
    op: args.op,
    payload: args.payload,
    conflict: args.conflict,
    created_at: Date.now(),
    description: args.description,
  })
  // Best-effort: ask the SyncManager (if mounted) to redraw the pending badge.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('offline-queue-changed'))
  }
}

/**
 * Drain the queue to Supabase. Adds `user_id` to every payload from the
 * currently-signed-in user — guarantees that a queued mutation written
 * during a previous session can't post to a new user's data.
 *
 * Returns the number of mutations successfully flushed.
 */
export async function drain(): Promise<{ flushed: number; failed: number }> {
  if (!isOnline()) return { flushed: 0, failed: 0 }

  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { flushed: 0, failed: 0 }

  // Check the cached user_id — if it doesn't match the current session, wipe
  // the entire queue rather than risk writing one user's data to another.
  const cachedUserId = await getMeta('user_id')
  if (cachedUserId && cachedUserId !== user.id) {
    await wipeAll()
    await setMeta('user_id', user.id)
    return { flushed: 0, failed: 0 }
  }
  if (!cachedUserId) await setMeta('user_id', user.id)

  const pending = await listPending()
  let flushed = 0
  let failed = 0

  for (const m of pending) {
    // Drop anything not on the known-good table/op allowlist — a tampered or
    // stale-schema entry should never be replayed.
    if (!ALLOWED_TABLES.has(m.table) || !ALLOWED_OPS.has(m.op)) {
      console.warn(`Dropping disallowed queued mutation: ${m.op} ${m.table}`)
      await removePending(m.id)
      continue
    }
    try {
      const payload = { ...m.payload, user_id: user.id }
      let result
      if (m.op === 'upsert') {
        result = await supabase
          .from(m.table)
          .upsert(payload, m.conflict ? { onConflict: m.conflict } : undefined)
      } else {
        result = await supabase.from(m.table).insert(payload)
      }
      if (result.error) {
        // Some errors are permanent (e.g. unique violation on insert because
        // a duplicate exists). Drop those so they don't block the queue.
        const code = (result.error as { code?: string }).code
        if (code === '23505' /* unique_violation */) {
          await removePending(m.id)
          continue
        }
        failed += 1
        // Network-ish error → stop draining and try again later.
        break
      }
      await removePending(m.id)
      flushed += 1
    } catch {
      failed += 1
      break
    }
  }

  if (flushed > 0 && typeof window !== 'undefined') {
    window.dispatchEvent(new Event('offline-queue-changed'))
  }

  return { flushed, failed }
}

/** Total pending writes. */
export async function pending(): Promise<number> {
  return pendingCount()
}

/** Clear queue (used on confirmed sign-out after a successful final drain). */
export async function clearAll(): Promise<void> {
  await clearPending()
}

export type { PendingMutation }
