function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function AnalyticsLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <Sk className="h-9 w-28" />
        {/* Range selector pills */}
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <Sk key={i} className="h-8 w-16 rounded-full" />
          ))}
        </div>
        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Sk key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        {/* Charts */}
        <Sk className="h-52 rounded-xl" />
        <Sk className="h-52 rounded-xl" />
        <Sk className="h-52 rounded-xl" />
        {/* Workout grid */}
        <Sk className="h-40 rounded-xl" />
      </div>
    </main>
  )
}
