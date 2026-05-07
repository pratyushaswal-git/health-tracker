function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function WaterLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div>
          <Sk className="h-10 w-36 rounded-full" />
          <Sk className="h-9 w-28 mt-5" />
        </div>
        {/* Glass grid skeleton */}
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 16 }).map((_, i) => (
            <Sk key={i} className="h-16 rounded-xl" />
          ))}
        </div>
        {/* Progress bar */}
        <Sk className="h-2 w-full rounded-full" />
      </div>
    </main>
  )
}
