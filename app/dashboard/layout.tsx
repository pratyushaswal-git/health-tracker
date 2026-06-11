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
      {/* Keyboard skip link — first focusable element, hidden until focused. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-accent focus:text-bg focus:px-3 focus:py-2 focus:rounded-md focus:font-semibold"
      >
        Skip to content
      </a>
      <NavProgress />
      {/* pb leaves room above the fixed bottom nav (~64px tall + safe area) */}
      <div id="main-content" tabIndex={-1} className="pb-24 outline-none">{children}</div>
      {/* Floating pill that surfaces queued offline writes + a drain button.
          Mounted once for the entire dashboard, hidden when online + empty. */}
      <SyncManager />
      <BottomNav />
    </>
  )
}
