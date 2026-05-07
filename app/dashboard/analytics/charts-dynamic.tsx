'use client'

// Dynamic imports live in a 'use client' file — Turbopack requires this.
// next/dynamic with ssr:false is a client-side concern and belongs here.
import dynamic from 'next/dynamic'

const ChartSkeleton = () => (
  <div className="h-44 animate-pulse bg-white/5 rounded-lg" />
)

export const WeightTrendChart = dynamic(
  () => import('./charts').then(m => ({ default: m.WeightTrendChart })),
  { ssr: false, loading: ChartSkeleton },
)

export const CaloriesChart = dynamic(
  () => import('./charts').then(m => ({ default: m.CaloriesChart })),
  { ssr: false, loading: ChartSkeleton },
)

export const SleepChart = dynamic(
  () => import('./charts').then(m => ({ default: m.SleepChart })),
  { ssr: false, loading: ChartSkeleton },
)
