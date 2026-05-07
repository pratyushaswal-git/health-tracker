'use client'

import { useActionState, useTransition, useState } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react'
import { completeOnboarding, type OnboardingState } from './actions'
import { calculate, type Sex, type ActivityLevel, type FitnessGoal } from '@/lib/calculations'
import { StepAbout } from './step-about'
import { StepBody } from './step-body'
import { StepGoal } from './step-goal'
import { StepActivity } from './step-activity'
import { StepReview } from './step-review'

const TOTAL_STEPS = 5

type WizardState = {
  name: string
  age: string
  sex: Sex | ''
  weightKg: string
  heightCm: string
  fitnessGoal: FitnessGoal | ''
  activityLevel: ActivityLevel | ''
}

const initial: WizardState = {
  name: '',
  age: '',
  sex: '',
  weightKg: '',
  heightCm: '',
  fitnessGoal: '',
  activityLevel: '',
}

const initialServerState: OnboardingState = { error: null }

export function OnboardingWizard({ initialName }: { initialName: string }) {
  const [step, setStep] = useState(1)
  const [wizard, setWizard] = useState<WizardState>({ ...initial, name: initialName })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverState, formAction, isPending] = useActionState(completeOnboarding, initialServerState)

  function update(field: keyof WizardState, value: string) {
    setWizard(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: '' }))
  }

  function validate(): boolean {
    const errs: Record<string, string> = {}
    if (step === 1) {
      if (!wizard.name.trim()) errs.name = 'Please enter your name'
      const age = parseInt(wizard.age, 10)
      if (!wizard.age || isNaN(age) || age < 10 || age > 120) errs.age = 'Enter a valid age (10–120)'
      if (!wizard.sex) errs.sex = 'Please select one'
    }
    if (step === 2) {
      const w = parseFloat(wizard.weightKg)
      const h = parseFloat(wizard.heightCm)
      if (!wizard.weightKg || isNaN(w) || w < 20 || w > 500) errs.weightKg = 'Enter a valid weight (20–500 kg)'
      if (!wizard.heightCm || isNaN(h) || h < 50 || h > 300) errs.heightCm = 'Enter a valid height (50–300 cm)'
    }
    if (step === 3 && !wizard.fitnessGoal) errs.fitnessGoal = 'Please pick a goal'
    if (step === 4 && !wizard.activityLevel) errs.activityLevel = 'Please pick an activity level'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  function handleNext() {
    if (validate()) setStep(s => Math.min(TOTAL_STEPS, s + 1) as typeof step)
  }

  function handleBack() {
    setErrors({})
    setStep(s => Math.max(1, s - 1) as typeof step)
  }

  // Compute results for the review step (client-side preview only — server recalculates on submit)
  const reviewResult =
    step === 5 &&
    wizard.sex &&
    wizard.activityLevel &&
    wizard.fitnessGoal &&
    parseFloat(wizard.weightKg) > 0 &&
    parseFloat(wizard.heightCm) > 0 &&
    parseInt(wizard.age, 10) > 0
      ? calculate({
          weightKg:      parseFloat(wizard.weightKg),
          heightCm:      parseFloat(wizard.heightCm),
          age:           parseInt(wizard.age, 10),
          sex:           wizard.sex,
          activityLevel: wizard.activityLevel,
          fitnessGoal:   wizard.fitnessGoal,
        })
      : null

  return (
    <div className="min-h-screen flex flex-col max-w-lg mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs uppercase tracking-widest text-fg-muted">Setup</p>
        <h1 className="text-xl font-bold mt-1">Let&apos;s personalise your plan</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {Array.from({ length: TOTAL_STEPS }, (_, i) => (
          <div
            key={i}
            className={`h-1.5 rounded-full flex-1 transition-colors ${
              i + 1 <= step ? 'bg-accent' : 'bg-border'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <div className="flex-1">
        {step === 1 && (
          <StepAbout
            name={wizard.name}
            age={wizard.age}
            sex={wizard.sex}
            onChange={(f, v) => update(f, v)}
            errors={errors}
          />
        )}
        {step === 2 && (
          <StepBody
            weightKg={wizard.weightKg}
            heightCm={wizard.heightCm}
            onChange={(f, v) => update(f, v)}
            errors={errors}
          />
        )}
        {step === 3 && (
          <StepGoal
            fitnessGoal={wizard.fitnessGoal}
            onChange={v => update('fitnessGoal', v)}
            error={errors.fitnessGoal}
          />
        )}
        {step === 4 && (
          <StepActivity
            activityLevel={wizard.activityLevel}
            onChange={v => update('activityLevel', v)}
            error={errors.activityLevel}
          />
        )}
        {step === 5 && reviewResult && (
          <StepReview result={reviewResult} isPending={isPending} />
        )}
      </div>

      {/* Server error */}
      {serverState.error && (
        <p className="mt-4 text-sm text-red-400 border border-red-500/30 rounded-md p-3 bg-red-500/5">
          {serverState.error}
        </p>
      )}

      {/* Navigation */}
      <div className={`flex gap-3 mt-8 ${step === 1 ? 'justify-end' : 'justify-between'}`}>
        {step > 1 && (
          <button
            type="button"
            onClick={handleBack}
            disabled={isPending}
            className="flex items-center gap-1.5 bg-surface border border-border rounded-md px-5 py-3 font-medium hover:border-fg-muted transition-colors disabled:opacity-60"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        )}

        {step < TOTAL_STEPS ? (
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 bg-accent text-bg font-semibold rounded-md px-6 py-3 hover:opacity-90 transition-opacity ml-auto"
          >
            Next
            <ChevronRight size={16} />
          </button>
        ) : (
          // Final step — submit via server action
          <form action={formAction} className="ml-auto">
            <input type="hidden" name="name"          value={wizard.name} />
            <input type="hidden" name="age"           value={wizard.age} />
            <input type="hidden" name="sex"           value={wizard.sex} />
            <input type="hidden" name="weightKg"      value={wizard.weightKg} />
            <input type="hidden" name="heightCm"      value={wizard.heightCm} />
            <input type="hidden" name="fitnessGoal"   value={wizard.fitnessGoal} />
            <input type="hidden" name="activityLevel" value={wizard.activityLevel} />
            <button
              type="submit"
              disabled={isPending}
              className="flex items-center gap-2 bg-accent text-bg font-semibold rounded-md px-6 py-3 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {isPending ? (
                <span className="h-4 w-4 rounded-full border-2 border-bg/30 border-t-bg animate-spin" />
              ) : (
                <CheckCircle2 size={18} />
              )}
              {isPending ? 'Saving…' : 'Looks good!'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
