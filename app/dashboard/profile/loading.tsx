function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function ProfileLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <Sk className="h-9 w-28" />
        <Sk className="h-48 rounded-xl" />
        <Sk className="h-48 rounded-xl" />
        <Sk className="h-48 rounded-xl" />
        <Sk className="h-12 rounded-lg" />
      </div>
    </main>
  )
}
