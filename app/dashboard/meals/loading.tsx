function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function MealsLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div>
          <Sk className="h-10 w-36 rounded-full" />
          <Sk className="h-9 w-28 mt-5" />
        </div>
        {/* Totals card */}
        <Sk className="h-36 rounded-xl" />
        {/* Macro bars */}
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Sk key={i} className="h-10 rounded-lg" />
          ))}
        </div>
        {/* Meal list */}
        <div className="space-y-2">
          <Sk className="h-3 w-16 mb-3" />
          {[1, 2, 3].map((i) => (
            <Sk key={i} className="h-16 rounded-lg" />
          ))}
        </div>
        {/* Add form */}
        <Sk className="h-48 rounded-xl" />
      </div>
    </main>
  )
}
