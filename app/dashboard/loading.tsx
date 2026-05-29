function Sk({ className }: { className?: string }) {
  return <div className={`animate-shimmer rounded border border-border ${className ?? ''}`} />
}

export default function DashboardLoading() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <header className="mb-10">
          <Sk className="h-3 w-24 mb-2" />
          <Sk className="h-9 w-52" />
        </header>
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Sk key={i} className="h-[110px] rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  )
}
