import type { Metadata } from 'next'
import { getUser } from '@/lib/supabase/server'
import { Hero } from './_components/hero'
import { FeatureGrid } from './_components/feature-grid'
import { OnboardingSection } from './_components/onboarding-section'
import { InsightsSection } from './_components/insights-section'
import { PwaSection } from './_components/pwa-section'
import { PrivacySection } from './_components/privacy-section'
import { PricingSection } from './_components/pricing-section'
import { BuiltBySection } from './_components/built-by-section'

export const metadata: Metadata = {
  title: 'Health Tracker — Your health, one tap at a time.',
  description:
    'A mobile-first PWA that tracks nine daily health signals — water, meals, workouts, sleep, weight, energy, meditation, and supplements. Free, offline-first, no ads.',
  openGraph: {
    title: 'Health Tracker — Your health, one tap at a time.',
    description:
      'Mobile-first PWA for daily health tracking. Free, offline-first, private.',
    images: ['/HealthTrackerIcon.png'],
    type: 'website',
  },
}

export default async function LandingPage() {
  const user = await getUser()
  const isAuthed = !!user

  return (
    <>
      <Hero isAuthed={isAuthed} />
      <FeatureGrid />
      <OnboardingSection />
      <InsightsSection />
      <PwaSection />
      <PrivacySection />
      <PricingSection isAuthed={isAuthed} />
      <BuiltBySection isAuthed={isAuthed} />
    </>
  )
}
