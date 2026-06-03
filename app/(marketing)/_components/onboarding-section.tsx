import { Calculator, Target, Zap } from 'lucide-react'
import { OnboardingMockup } from './mockups/onboarding-mockup'

export function OnboardingSection() {
  return (
    <section className="bg-surface/30 border-y border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-accent mb-3">Smart onboarding</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-5">
            We set your targets. You just log.
          </h2>
          <p className="text-fg-muted leading-relaxed mb-8">
            Tell us about you once — age, sex, height, weight, activity level, goal.
            We run Mifflin-St Jeor + TDEE to calculate your personal calorie, macro,
            and water targets in seconds. Change them anytime.
          </p>

          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <Calculator className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">Mifflin-St Jeor BMR</h4>
                <p className="text-sm text-fg-muted">The most accurate equation for healthy adults.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <Target className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">Goal-aware targets</h4>
                <p className="text-sm text-fg-muted">Cut, maintain, or bulk — calories and macros adjust to match.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/30 flex items-center justify-center flex-shrink-0">
                <Zap className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h4 className="font-semibold mb-0.5">Five steps, under a minute</h4>
                <p className="text-sm text-fg-muted">No questionnaire fatigue. Skip what doesn&apos;t apply.</p>
              </div>
            </li>
          </ul>
        </div>

        <div className="lg:max-w-md lg:ml-auto w-full">
          <OnboardingMockup />
        </div>
      </div>
    </section>
  )
}
