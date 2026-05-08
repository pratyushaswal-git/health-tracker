function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function SupplementsLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div>
          <Sk className="h-10 w-36 rounded-full" />
          <Sk className="h-9 w-36 mt-5" />
          <Sk className="h-3 w-48 mt-2" />
        </div>
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <Sk className="h-3 w-12" />
            <Sk className="h-3 w-16" />
          </div>
          <Sk className="h-1 w-full rounded-full" />
        </div>
        {/* Checklist rows */}
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Sk key={i} className="h-16 rounded-xl" />
          ))}
        </div>
        {/* Add button */}
        <Sk className="h-12 rounded-xl" />
      </div>
    </main>
  )
}
