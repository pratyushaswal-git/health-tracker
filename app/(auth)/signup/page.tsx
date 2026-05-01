import Link from 'next/link'
import { signup } from '../actions'

type SearchParams = Promise<{ error?: string }>

export default async function SignupPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { error } = await searchParams

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-bg text-fg">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Create account</h1>
        <p className="text-fg-muted text-sm mb-8">Start tracking.</p>

        {error && (
          <p className="mb-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3">
            {error}
          </p>
        )}

        <form action={signup} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-xs uppercase tracking-wider text-fg-muted mb-2">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              className="w-full bg-surface border border-border rounded-md px-4 py-3 text-fg focus:outline-none focus:border-accent"
            />
          </div>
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
            <label htmlFor="password" className="block text-xs uppercase tracking-wider text-fg-muted mb-2">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full bg-surface border border-border rounded-md px-4 py-3 text-fg focus:outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-accent text-bg font-semibold rounded-md py-3 hover:opacity-90 transition-opacity"
          >
            Create account
          </button>
        </form>

        <p className="mt-6 text-sm text-fg-muted text-center">
          Already have one?{' '}
          <Link href="/login" className="text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
