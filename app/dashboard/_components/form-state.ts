export type FormState = {
  ok: boolean | null
  message: string | null
  /** Bumped on every result so SavedToast re-mounts even when message is identical. */
  key: number
}

export const initialFormState: FormState = { ok: null, message: null, key: 0 }

export function ok(message: string): FormState {
  return { ok: true, message, key: Date.now() }
}

export function fail(error: unknown): FormState {
  const message = error instanceof Error ? error.message : 'Something went wrong'
  return { ok: false, message, key: Date.now() }
}
