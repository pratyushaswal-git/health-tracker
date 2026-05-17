import Image from 'next/image'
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
        <div className="flex justify-center mb-8">
          <Image
            src="/HealthTrackerLogo.png"
            alt="Health Tracker"
            width={240}
            height={131}
            priority
            className="h-auto w-48"
          />
        </div>
        <h1 className="text-3xl font-bold tracking-tight mb-1">Create account</h1>
        <p className="text-fg-muted text-sm mb-8">Start tracking.</p>
        <SignupForm error={error} />
      </div>
    </main>
  )
}
