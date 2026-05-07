export type Sex = 'male' | 'female'

export type ActivityLevel =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active'
  | 'extra_active'

export type FitnessGoal = 'lose_fast' | 'lose_slow' | 'maintain' | 'gain_muscle'

export type CalculatorInput = {
  weightKg: number
  heightCm: number
  age: number
  sex: Sex
  activityLevel: ActivityLevel
  fitnessGoal: FitnessGoal
}

export type CalculatorResult = {
  bmi: number
  bmr: number
  tdee: number
  calories: number
  proteinG: number
  fatG: number
  carbsG: number
  waterGlasses: number
}

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary:          1.2,
  lightly_active:     1.375,
  moderately_active:  1.55,
  very_active:        1.725,
  extra_active:       1.9,
}

const GOAL_ADJUSTMENTS: Record<FitnessGoal, number> = {
  lose_fast:    -500,
  lose_slow:    -250,
  maintain:        0,
  gain_muscle:  +300,
}

export function calculate(input: CalculatorInput): CalculatorResult {
  const { weightKg, heightCm, age, sex, activityLevel, fitnessGoal } = input

  // Mifflin-St Jeor BMR
  const bmr = Math.round(
    sex === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161,
  )

  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel])
  const calories = Math.max(1200, tdee + GOAL_ADJUSTMENTS[fitnessGoal])

  const proteinG = Math.round(weightKg * 2)
  const fatG = Math.round((calories * 0.25) / 9)
  const carbsG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4))

  const bmi = Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1))

  // 35 ml per kg body weight, 250 ml per glass — rounded to nearest glass
  const waterGlasses = Math.round((weightKg * 35) / 250)

  return { bmi, bmr, tdee, calories, proteinG, fatG, carbsG, waterGlasses }
}

export function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25)   return 'Normal'
  if (bmi < 30)   return 'Overweight'
  return 'Obese'
}
