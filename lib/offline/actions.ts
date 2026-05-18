'use client'

/**
 * Thin client-side wrapper around a server action.
 *
 * Strategy:
 *  • If we're online, just invoke the server action and return its result.
 *  • If we're offline (navigator.onLine === false), skip the network and
 *    enqueue the equivalent mutation locally, returning a synthetic "ok"
 *    state. The SyncManager flushes the queue when connectivity returns.
 *  • If the server call throws (e.g. the request actually failed mid-flight),
 *    treat it the same as offline — queue the mutation and report ok.
 *
 * Used only by tracker forms whose payloads can be reconstructed entirely
 * client-side (no server-side enrichment). The meals form is excluded
 * because it needs to look up nutrient values from the foods table.
 */

import { enqueueWrite, isOnline, type EnqueueArgs } from './queue'
import { ok, type FormState } from '@/app/dashboard/_components/form-state'

type ServerAction<P> = (prev: FormState, payload: P) => Promise<FormState>

export async function runWithOfflineFallback<P>(
  serverAction: ServerAction<P>,
  prev: FormState,
  payload: P,
  enqueueArgs: EnqueueArgs,
  okMessage = 'Saved offline'
): Promise<FormState> {
  if (!isOnline()) {
    await enqueueWrite(enqueueArgs)
    return ok(okMessage)
  }
  try {
    return await serverAction(prev, payload)
  } catch {
    // True network failure mid-flight (rare with server actions but possible).
    await enqueueWrite(enqueueArgs)
    return ok(okMessage)
  }
}
