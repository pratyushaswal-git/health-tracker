import { BottomNav } from './_components/bottom-nav'
import { NavProgress } from './_components/nav-progress'
import { SyncManager } from '@/lib/offline/sync'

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
      {/* Floating pill that surfaces queued offline writes + a drain button.
          Mounted once for the entire dashboard, hidden when online + empty. */}
      <SyncManager />
      <BottomNav />
    </>
  )
}
