/**
 * Health & Fitness Calculation Utilities
 */

/**
 * Calculate BMI
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @returns {{ bmi: number, category: string, color: string }}
 */
export function calculateBMI(weight, height) {
  const h = height / 100
  const bmi = weight / (h * h)
  const rounded = Math.round(bmi * 10) / 10

  let category, color
  if (bmi < 18.5)       { category = 'Underweight'; color = '#3b82f6' }
  else if (bmi < 25)    { category = 'Normal weight'; color = '#22c55e' }
  else if (bmi < 30)    { category = 'Overweight'; color = '#f97316' }
  else                  { category = 'Obese'; color = '#ef4444' }

  return { bmi: rounded, category, color }
}

/**
 * Calculate BMR using Mifflin-St Jeor formula
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {number} age - Age in years
 * @param {'male'|'female'} gender
 * @returns {number} BMR in calories
 */
export function calculateBMR(weight, height, age, gender = 'male') {
  const bmr = 10 * weight + 6.25 * height - 5 * age
  return gender === 'male' ? Math.round(bmr + 5) : Math.round(bmr - 161)
}

/**
 * Calculate TDEE
 * @param {number} bmr
 * @param {string} activityLevel
 * @returns {number} TDEE in calories
 */
export function calculateTDEE(bmr, activityLevel) {
  const factors = {
    'sedentary':          1.2,
    'lightly active':     1.375,
    'moderately active':  1.55,
    'very active':        1.725,
    'extra active':       1.9,
  }
  const key = activityLevel.toLowerCase().split(' ')[0] === 'sedentary' ? 'sedentary'
    : activityLevel.toLowerCase().includes('lightly') ? 'lightly active'
    : activityLevel.toLowerCase().includes('moderately') ? 'moderately active'
    : activityLevel.toLowerCase().includes('very') ? 'very active'
    : 'extra active'

  const factor = factors[key] || 1.55
  return Math.round(bmr * factor)
}

/**
 * Calculate recommended macros based on goal and calories
 * @param {number} calories
 * @param {'muscle_gain'|'weight_loss'|'maintenance'} goal
 * @returns {{ protein: number, carbs: number, fats: number }}
 */
export function calculateMacros(calories, goal = 'maintenance') {
  let proteinPct, carbsPct, fatsPct
  switch (goal) {
    case 'muscle_gain':
      proteinPct = 0.30; carbsPct = 0.45; fatsPct = 0.25; break
    case 'weight_loss':
      proteinPct = 0.35; carbsPct = 0.35; fatsPct = 0.30; break
    default:
      proteinPct = 0.25; carbsPct = 0.50; fatsPct = 0.25
  }
  return {
    protein: Math.round((calories * proteinPct) / 4),
    carbs:   Math.round((calories * carbsPct) / 4),
    fats:    Math.round((calories * fatsPct) / 9),
  }
}

/**
 * Format large numbers with K/M suffix
 */
export function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1000)      return (n / 1000).toFixed(1) + 'K'
  return n.toString()
}

/**
 * Get percentage (capped at 100)
 */
export function pct(value, goal) {
  return Math.min(100, Math.round((value / (goal || 1)) * 100))
}

/**
 * Calculate ideal weight range (Hamwi formula)
 * @param {number} height - cm
 * @param {'male'|'female'} gender
 * @returns {{ min: number, max: number }}
 */
export function idealWeightRange(height, gender = 'male') {
  const inches = height / 2.54
  const baseInches = 60
  const extraInches = Math.max(0, inches - baseInches)
  const base = gender === 'male' ? 48 : 45.5
  const perInch = gender === 'male' ? 2.7 : 2.3
  const mid = base + extraInches * perInch
  return { min: Math.round(mid * 0.9), max: Math.round(mid * 1.1) }
}
