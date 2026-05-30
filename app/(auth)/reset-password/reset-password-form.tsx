'use client'

import { useFormStatus } from 'react-dom'
import { updatePassword } from '../actions'

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
    >
      {pending ? (
        <>
          <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin inline-block" />
          Updating…
        </>
      ) : (
        'Update password'
      )}
    </button>
  )
}

export function ResetPasswordForm() {
  return (
    <form action={updatePassword} className="space-y-4">
      <div>
        <label htmlFor="password" className="block text-xs uppercase tracking-wider text-fg-muted mb-2">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          className="w-full bg-surface border border-border rounded-md px-4 py-3 text-fg focus:outline-none focus:border-accent"
        />
      </div>
      <SubmitBtn />
    </form>
  )
}
