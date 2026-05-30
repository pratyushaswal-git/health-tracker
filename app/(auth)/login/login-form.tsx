'use client'

import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { login } from '../actions'

function Spinner() {
  return (
    <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin inline-block" />
  )
}

function SubmitBtn() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
    >
      {pending ? <><Spinner /> Signing in…</> : 'Sign in'}
    </button>
  )
}

export function LoginForm({
  error,
  message,
}: {
  error?: string
  message?: string
}) {
  return (
    <>
      {message && (
        <p className="mb-4 text-sm text-accent border border-accent/30 rounded-md p-3">
          {message}
        </p>
      )}
      {error && (
        <p className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3">
          {error}
        </p>
      )}

      <form action={login} className="space-y-4">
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
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="password" className="block text-xs uppercase tracking-wider text-fg-muted">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-fg-muted hover:text-accent transition-colors">
              Forgot?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="w-full bg-surface border border-border rounded-md px-4 py-3 text-fg focus:outline-none focus:border-accent"
          />
        </div>
        <SubmitBtn />
      </form>

      <p className="mt-6 text-sm text-fg-muted text-center">
        No account?{' '}
        <Link href="/signup" className="text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </>
  )
}
