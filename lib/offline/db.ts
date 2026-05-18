/**
 * Offline IndexedDB store for Health Tracker.
 *
 * Two object stores:
 *   • pending_mutations — queued writes when offline (or when a server action
 *     fails with a network error). Drained by SyncManager when online.
 *   • meta — small key/value store. Tracks the user_id this cache belongs to
 *     so we can wipe pending mutations if a different account signs in.
 *
 * Scope guard (per Task-6 plan):
 *   We only queue inserts/upserts. Deletes and edits require connectivity
 *   in v1 — the corresponding UI surfaces them as "needs connection" errors.
 */

import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

export type Op = 'insert' | 'upsert'

/** One queued write. Drain replays these in created_at order. */
export type PendingMutation = {
  /** Local UUID — primary key. */
  id: string
  /** Table name in Supabase (e.g. 'sleep_logs'). */
  table: string
  op: Op
  /** Row to insert/upsert. `user_id` is intentionally NOT stored here — the
   *  drain step adds it at flush time from the current auth session, so a
   *  cache that "leaked" across users still can't write to the wrong row. */
  payload: Record<string, unknown>
  /** Conflict columns for upserts, e.g. 'user_id,date'. */
  conflict?: string
  /** Wall-clock time the mutation was queued, ms. */
  created_at: number
  /** Optional label for UI badges. */
  description?: string
}

interface OfflineDB extends DBSchema {
  pending_mutations: {
    key: string
    value: PendingMutation
    indexes: { by_created: number }
  }
  meta: {
    key: string
    value: string | number | null
  }
}

const DB_NAME = 'healthtracker'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<OfflineDB>> | null = null

function getDB(): Promise<IDBPDatabase<OfflineDB>> {
  if (typeof window === 'undefined') {
    // Safety: this module must never be touched server-side. The error
    // makes debugging easier if a `'use client'` directive is missed.
    throw new Error('Offline DB accessed on the server')
  }
  if (!dbPromise) {
    dbPromise = openDB<OfflineDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const mutations = db.createObjectStore('pending_mutations', { keyPath: 'id' })
        mutations.createIndex('by_created', 'created_at')
        db.createObjectStore('meta')
      },
    })
  }
  return dbPromise
}

/* ─── Meta helpers ──────────────────────────────────────────────────────── */

export async function getMeta(key: string): Promise<string | number | null> {
  const db = await getDB()
  const v = await db.get('meta', key)
  return v ?? null
}

export async function setMeta(key: string, value: string | number | null): Promise<void> {
  const db = await getDB()
  await db.put('meta', value, key)
}

/* ─── Mutation queue ────────────────────────────────────────────────────── */

export async function addPending(mutation: PendingMutation): Promise<void> {
  const db = await getDB()
  await db.add('pending_mutations', mutation)
}

export async function listPending(): Promise<PendingMutation[]> {
  const db = await getDB()
  return db.getAllFromIndex('pending_mutations', 'by_created')
}

export async function removePending(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('pending_mutations', id)
}

export async function clearPending(): Promise<void> {
  const db = await getDB()
  await db.clear('pending_mutations')
}

export async function pendingCount(): Promise<number> {
  const db = await getDB()
  return db.count('pending_mutations')
}

/** Wipes everything when the signed-in user changes. */
export async function wipeAll(): Promise<void> {
  const db = await getDB()
  await Promise.all([db.clear('pending_mutations'), db.clear('meta')])
}
