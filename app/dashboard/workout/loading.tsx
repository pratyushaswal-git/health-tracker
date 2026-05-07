function Sk({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface ${className ?? ''}`} />
}

export default function WorkoutLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        <div>
          <Sk className="h-10 w-36 rounded-full" />
          <Sk className="h-9 w-28 mt-5" />
          <Sk className="h-3 w-40 mt-2" />
        </div>
        <Sk className="h-52 rounded-xl" />
        <div className="space-y-2">
          <Sk className="h-3 w-12 mb-3" />
          {[1, 2].map((i) => (
            <Sk key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      </div>
    </main>
  )
}
