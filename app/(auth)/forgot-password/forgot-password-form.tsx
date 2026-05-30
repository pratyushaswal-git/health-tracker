'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { requestPasswordReset } from '../actions'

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
          Sending…
        </>
      ) : (
        'Send reset link'
      )}
    </button>
  )
}

export function ForgotPasswordForm() {
  return (
    <>
      <form action={requestPasswordReset} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-xs uppercase tracking-wider text-fg-muted mb-2">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full bg-surface border border-border rounded-md px-4 py-3 text-fg focus:outline-none focus:border-accent"
          />
        </div>
        <SubmitBtn />
      </form>

      <p className="mt-6 text-sm text-fg-muted text-center">
        Remembered it?{' '}
        <Link href="/login" className="text-accent hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  )
}
