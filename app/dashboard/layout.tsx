import { BottomNav } from './_components/bottom-nav'
import { NavProgress } from './_components/nav-progress'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <NavProgress />
      {/* pb leaves room above the fixed bottom nav (~64px tall + safe area) */}
      <div className="pb-24">{children}</div>
      <BottomNav />
    </>
  )
}
