import { LoginForm } from './login-form'

type SearchParams = Promise<{ error?: string; message?: string }>

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams
}) {
  const { error, message } = await searchParams

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-bg text-fg">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Sign in</h1>
        <p className="text-fg-muted text-sm mb-8">Welcome back.</p>
        <LoginForm error={error} message={message} />
      </div>
    </main>
  )
}
