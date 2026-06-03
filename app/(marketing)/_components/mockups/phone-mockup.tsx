export function PhoneMockup({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto" style={{ width: 280 }}>
      <div className="absolute inset-0 -m-3 rounded-[3rem] bg-gradient-to-br from-accent/20 via-transparent to-accent/10 blur-2xl" />
      <div className="relative rounded-[2.4rem] border border-border bg-surface p-2 shadow-2xl">
        <div className="rounded-[2rem] bg-bg overflow-hidden">
          <div className="h-6 flex items-center justify-center">
            <div className="w-20 h-4 rounded-full bg-black" />
          </div>
          <div className="px-3 pb-4 pt-1 space-y-3">{children}</div>
        </div>
      </div>
    </div>
  )
}
