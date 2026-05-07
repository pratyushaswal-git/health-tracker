import { SignupForm } from './signup-form'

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
        <SignupForm error={error} />
      </div>
    </main>
  )
}
