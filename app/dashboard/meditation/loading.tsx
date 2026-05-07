function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function MeditationLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div>
          <Sk className="h-10 w-36 rounded-full" />
          <Sk className="h-9 w-32 mt-5" />
        </div>
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Sk key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        {/* Timer circle */}
        <Sk className="h-64 rounded-xl" />
        {/* History */}
        <div className="space-y-2">
          <Sk className="h-3 w-16 mb-3" />
          {[1, 2, 3].map((i) => (
            <Sk key={i} className="h-12 rounded-lg" />
          ))}
        </div>
      </div>
    </main>
  )
}
