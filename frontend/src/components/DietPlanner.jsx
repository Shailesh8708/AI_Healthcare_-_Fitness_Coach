import { useState } from 'react'
import axios from 'axios'
import { FiChevronDown, FiChevronUp, FiPlus, FiCheck, FiPrinter, FiShoppingBag, FiRotateCw, FiClock, FiHeart, FiX } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const GOALS = ['Muscle Gain 💪', 'Weight Loss 🔥', 'Maintenance ⚖️', 'Athletic Stamina 🏃']
const ACTIVITIES = ['Sedentary 🛋️', 'Lightly Active 🚶', 'Moderately Active 🏋️', 'Very Active 🏃', 'Extra Active ⚡']
const DIET_TYPES = ['Balanced / Mediterranean', 'Vegan', 'Keto / Low Carb', 'Pescatarian', 'High Protein']
const DIET_CHOICES = ['Vegetarian', 'Non-Vegetarian']
const HEIGHT_UNITS = ['cm', 'ft-in', 'in']
const PREFERENCE_GROUPS = {
  milk: ['Milk', 'Dairy', 'Cheese', 'Butter', 'Cream', 'Yogurt'],
  nut: ['Peanuts', 'Almonds', 'Cashews', 'Walnuts', 'Tree nuts'],
  gluten: ['Wheat', 'Barley', 'Rye', 'Gluten'],
  seafood: ['Fish', 'Shrimp', 'Crab', 'Prawns', 'Shellfish'],
  egg: ['Eggs', 'Egg-based products'],
  soy: ['Soybeans', 'Tofu', 'Soy milk']
}

function heightInCentimeters(form) {
  if (form.heightUnit === 'cm') return Number(form.heightCm)
  if (form.heightUnit === 'in') return Number(form.heightInches) * 2.54

  const feet = Number(form.heightFeet)
  const inches = Number(form.heightRemainderInches)
  if (!Number.isInteger(feet) || !Number.isFinite(inches) || inches < 0 || inches >= 12) return NaN
  return (feet * 12 + inches) * 2.54
}

function switchHeightUnit(form, unit) {
  const heightCm = heightInCentimeters(form)
  if (!Number.isFinite(heightCm)) {
    return {
      ...form,
      heightUnit: unit,
      ...(unit === 'cm' ? { heightCm: '' } : {}),
      ...(unit === 'in' ? { heightInches: '' } : {}),
      ...(unit === 'ft-in' ? { heightFeet: '', heightRemainderInches: '' } : {})
    }
  }

  const totalInches = heightCm / 2.54
  const feet = Math.floor(totalInches / 12)
  return {
    ...form,
    heightUnit: unit,
    heightCm,
    heightInches: totalInches,
    heightFeet: feet,
    heightRemainderInches: totalInches - feet * 12
  }
}

function validateForm(form) {
  const errors = {}
  const age = Number(form.age)
  const weight = Number(form.weight)
  const heightCm = heightInCentimeters(form)

  if (!String(form.age).trim() || !Number.isInteger(age) || age < 18 || age > 100) {
    errors.age = age > 0 && age < 18
      ? 'This planner is intended for adults 18 and older. Minors should seek age-appropriate nutritional guidance from a qualified healthcare professional.'
      : 'Enter a whole-number age from 18 to 100 years.'
  }
  if (!String(form.weight).trim() || !Number.isFinite(weight) || weight < 25 || weight > 300) {
    errors.weight = 'Enter a weight from 25 to 300 kg.'
  }
  if (!HEIGHT_UNITS.includes(form.heightUnit)) {
    errors.height = 'Choose a supported height unit.'
  } else if (form.heightUnit === 'ft-in' && !Number.isInteger(Number(form.heightFeet))) {
    errors.height = 'Enter a whole number of feet.'
  } else if (!Number.isFinite(heightCm) || heightCm < 100 || heightCm > 250) {
    errors.height = 'Enter a height equivalent to 100–250 cm. Feet and inches must be valid.'
  }
  if (!DIET_CHOICES.includes(form.dietType)) errors.dietType = 'Choose a dietary preference.'
  if (!DIET_TYPES.includes(form.dietPreference)) errors.dietPreference = 'Choose a valid diet style.'
  for (const key of ['allergies', 'exclusions']) {
    if (!Array.isArray(form[key]) || form[key].length > 30 || form[key].some(value =>
      typeof value !== 'string' || !value.trim() || value.trim().length > 80 || /[\u0000-\u001f]/.test(value)
    )) {
      errors[key] = 'Enter up to 30 food preferences, each 1–80 characters.'
    }
  }
  return errors
}

function getPreferenceSuggestions(query) {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return []

  const matchingGroup = Object.entries(PREFERENCE_GROUPS).find(([key, values]) =>
    key.includes(normalized) || values.some(value => value.toLowerCase().includes(normalized))
  )
  const suggestions = matchingGroup
    ? matchingGroup[1]
    : Object.values(PREFERENCE_GROUPS).flat().filter(value => value.toLowerCase().includes(normalized))
  return [...new Set(suggestions)].slice(0, 6)
}

function PreferenceField({ title, values, onAdd, onRemove, error }) {
  const [input, setInput] = useState('')
  const [activeSuggestion, setActiveSuggestion] = useState(-1)
  const suggestions = getPreferenceSuggestions(input).filter(suggestion =>
    !values.some(value => value.toLowerCase() === suggestion.toLowerCase())
  )
  const canAddCustom = input.trim() && !values.some(value => value.toLowerCase() === input.trim().toLowerCase())

  const add = value => {
    onAdd(value)
    setInput('')
    setActiveSuggestion(-1)
  }

  return (
    <div>
      <label className="text-xs font-bold text-slate-600 block mb-1.5">{title}</label>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {values.map(value => (
          <button
            key={value}
            type="button"
            onClick={() => onRemove(value)}
            aria-label={`Remove ${value}`}
            className="px-3 py-1 rounded-xl text-xs font-semibold bg-rose-500 text-white shadow-sm inline-flex items-center gap-1"
          >
            {value} <FiX />
          </button>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={event => { setInput(event.target.value); setActiveSuggestion(-1) }}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' && suggestions.length) {
            event.preventDefault()
            setActiveSuggestion(index => (index + 1) % suggestions.length)
          } else if (event.key === 'ArrowUp' && suggestions.length) {
            event.preventDefault()
            setActiveSuggestion(index => (index <= 0 ? suggestions.length - 1 : index - 1))
          } else if (event.key === 'Escape') {
            setActiveSuggestion(-1)
          } else if (event.key === 'Enter' && input.trim()) {
            event.preventDefault()
            add(activeSuggestion >= 0 ? suggestions[activeSuggestion] : input)
          } else if (event.key === 'Backspace' && !input && values.length) {
            onRemove(values[values.length - 1])
          }
        }}
        aria-label={`Type ${title.toLowerCase()}`}
        aria-autocomplete="list"
        aria-expanded={suggestions.length > 0 || !!canAddCustom}
        aria-invalid={!!error}
        className={`input-futuristic w-full text-xs ${error ? 'border-rose-500' : ''}`}
        placeholder={`Type ${title.toLowerCase()}`}
      />
      {error && <p role="alert" className="text-[11px] text-rose-600 mt-1">{error}</p>}
      {(suggestions.length > 0 || canAddCustom) && (
        <div className="flex flex-wrap gap-1.5 mt-2" role="listbox" aria-label={`Suggested ${title.toLowerCase()}`}>
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              type="button"
              role="option"
              aria-selected={index === activeSuggestion}
              onClick={() => add(suggestion)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold ${index === activeSuggestion ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              <FiPlus className="inline" /> {suggestion}
            </button>
          ))}
          {canAddCustom && (
            <button
              type="button"
              role="option"
              aria-selected="false"
              onClick={() => add(input)}
              className="px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            >
              <FiPlus className="inline" /> Add “{input.trim()}”
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function DietPlanner() {
  const { profile, activeDietPlan, setActiveDietPlan, addMeal } = useApp()

  const [form, setForm] = useState({
    age: profile.age || 28,
    weight: profile.weight || 74,
    heightCm: profile.height || 178,
    heightInches: (profile.height || 178) / 2.54,
    heightFeet: Math.floor(((profile.height || 178) / 2.54) / 12),
    heightRemainderInches: (((profile.height || 178) / 2.54) % 12),
    heightUnit: 'cm',
    goal: profile.goal === 'weight_loss' ? 'Weight Loss 🔥'
      : profile.goal === 'maintenance' ? 'Maintenance ⚖️'
      : profile.goal === 'stamina' ? 'Athletic Stamina 🏃'
      : 'Muscle Gain 💪',
    activityLevel: 'Moderately Active 🏋️',
    dietPreference: 'Balanced / Mediterranean',
    dietType: profile.dietPreference === 'vegetarian' ? 'Vegetarian' : 'Non-Vegetarian',
    allergies: Array.isArray(profile.allergies) ? profile.allergies : [],
    exclusions: [],
    prepTime: '20-30 min',
    budget: 'Standard Balanced'
  })

  const [plan, setPlan] = useState(activeDietPlan || null)
  const [loading, setLoading] = useState(false)
  const [activeDayIndex, setActiveDayIndex] = useState(0)
  const [loggedMealIds, setLoggedMealIds] = useState({})
  const [showGroceryList, setShowGroceryList] = useState(false)
  const [checkedGrocery, setCheckedGrocery] = useState({})
  const [formError, setFormError] = useState('')
  const [validationErrors, setValidationErrors] = useState({})

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setValidationErrors(prev => ({ ...prev, [key]: '' }))
    setFormError('')
  }

  const addPreference = (key, value) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setForm(prev => {
      if (prev[key].some(item => item.toLowerCase() === trimmed.toLowerCase())) return prev
      return { ...prev, [key]: [...prev[key], trimmed] }
    })
  }

  const removePreference = (key, value) => {
    setForm(prev => ({ ...prev, [key]: prev[key].filter(item => item !== value) }))
  }

  const generatePlan = async () => {
    const errors = validateForm(form)
    setValidationErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      return
    }

    setFormError('')
    setLoading(true)
    try {
      const res = await axios.post('/api/diet/plan', {
        ...form,
        height: heightInCentimeters(form),
        heightInput: form.heightUnit === 'cm' ? form.heightCm : form.heightUnit === 'in' ? form.heightInches : undefined,
        heightFeet: form.heightUnit === 'ft-in' ? form.heightFeet : undefined,
        heightRemainderInches: form.heightUnit === 'ft-in' ? form.heightRemainderInches : undefined,
        goal: form.goal.toLowerCase().includes('loss') ? 'weight_loss'
          : form.goal.toLowerCase().includes('maintenance') ? 'maintenance'
          : form.goal.toLowerCase().includes('stamina') ? 'stamina'
          : 'muscle_gain'
      })

      const generatedPlan = res.data
      setPlan(generatedPlan)
      setActiveDietPlan(generatedPlan)
      setActiveDayIndex(0)
    } catch (err) {
      console.error('Diet plan error:', err)
      setFormError(err.response?.data?.error || 'Unable to generate a diet plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogMeal = (meal, uniqueKey) => {
    addMeal({
      name: meal.name,
      category: meal.type,
      calories: meal.calories,
      protein: meal.protein,
      carbs: Math.round((meal.calories * 0.45) / 4),
      fats: Math.round((meal.calories * 0.25) / 9),
      fiber: 4,
      servingSize: 'Diet Plan Meal'
    })

    setLoggedMealIds(prev => ({ ...prev, [uniqueKey]: true }))
  }

  const handlePrintGrocery = () => {
    window.print()
  }

  // Generate Grocery List from all meals in active plan
  const generateGroceryItems = () => {
    if (!plan || !plan.weekPlan) return []
    const itemsSet = new Set()
    plan.weekPlan.forEach(day => {
      day.meals?.forEach(meal => {
        meal.items?.forEach(item => itemsSet.add(item))
      })
    })
    return Array.from(itemsSet)
  }

  const groceryItems = generateGroceryItems()

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            AI Precision Nutrition Engine
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Personalized 7-Day AI Diet Planner
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1">
            Science-backed meal scheduling aligned with your metabolic rate, macros, food restrictions, and cooking time.
          </p>
        </div>

        {plan && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGroceryList(!showGroceryList)}
              className="btn-outline-glass px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <FiShoppingBag /> {showGroceryList ? 'Hide Grocery List' : 'Smart Grocery List'}
            </button>
            <button
              onClick={handlePrintGrocery}
              className="btn-vibrant-mint px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <FiPrinter /> Print Meal Plan
            </button>
          </div>
        )}
      </div>

      {/* Smart Grocery List Drawer (if open) */}
      {showGroceryList && plan && (
        <div className="glass-card rounded-3xl p-6 border border-emerald-200 bg-white/95 animate-slide-up space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🛒</span>
              <div>
                <h3 className="font-display font-bold text-slate-900 text-sm">Weekly Smart Grocery List</h3>
                <p className="text-slate-400 text-[11px]">Auto-aggregated from all 7 days of your meal plan</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              {groceryItems.length} Ingredients
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
            {groceryItems.map((item, i) => {
              const isChecked = !!checkedGrocery[item]
              return (
                <div 
                  key={i} 
                  onClick={() => setCheckedGrocery(prev => ({ ...prev, [item]: !prev[item] }))}
                  className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    isChecked ? 'bg-emerald-50 border-emerald-200 text-emerald-800 line-through opacity-70' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] font-bold border ${
                    isChecked ? 'bg-emerald-500 text-white border-emerald-600' : 'border-slate-300 bg-white'
                  }`}>
                    {isChecked ? '✓' : ''}
                  </span>
                  <span>{item}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Personalization Setup Panel */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2">
          <span>⚙️</span> Metabolic & Dietary Preferences
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Age</label>
            <input
              type="number"
              min="18"
              max="100"
              step="1"
              value={form.age}
              onChange={e => updateForm('age', e.target.value)}
              aria-invalid={!!validationErrors.age}
              className={`input-futuristic w-full text-xs ${validationErrors.age ? 'border-rose-500' : ''}`}
            />
            {validationErrors.age && <p role="alert" className="text-[11px] text-rose-600 mt-1">{validationErrors.age}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Weight (kg)</label>
            <input
              type="number"
              min="25"
              max="300"
              step="0.1"
              value={form.weight}
              onChange={e => updateForm('weight', e.target.value)}
              aria-invalid={!!validationErrors.weight}
              className={`input-futuristic w-full text-xs ${validationErrors.weight ? 'border-rose-500' : ''}`}
            />
            {validationErrors.weight && <p role="alert" className="text-[11px] text-rose-600 mt-1">{validationErrors.weight}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 flex items-center justify-between mb-1">
              <span>Height</span>
              <select
                aria-label="Height unit"
                value={form.heightUnit}
                onChange={e => setForm(prev => switchHeightUnit(prev, e.target.value))}
                className="input-futuristic text-xs"
              >
                <option value="cm">cm</option>
                <option value="ft-in">ft + in</option>
                <option value="in">inches</option>
              </select>
            </label>
            {form.heightUnit === 'ft-in' ? (
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min="0"
                  max="8"
                  step="1"
                  value={form.heightFeet}
                  onChange={e => updateForm('heightFeet', e.target.value)}
                  aria-label="Height in feet"
                  aria-invalid={!!validationErrors.height}
                  className={`input-futuristic w-full text-xs ${validationErrors.height ? 'border-rose-500' : ''}`}
                  placeholder="feet"
                />
                <input
                  type="number"
                  min="0"
                  max="11.9"
                  step="0.1"
                  value={form.heightRemainderInches}
                  onChange={e => updateForm('heightRemainderInches', e.target.value)}
                  aria-label="Remaining height in inches"
                  aria-invalid={!!validationErrors.height}
                  className={`input-futuristic w-full text-xs ${validationErrors.height ? 'border-rose-500' : ''}`}
                  placeholder="inches"
                />
              </div>
            ) : (
              <input
                type="number"
                min={form.heightUnit === 'cm' ? '100' : '39.37007874'}
                max={form.heightUnit === 'cm' ? '250' : '98.42519685'}
                step="0.1"
                value={form.heightUnit === 'cm' ? form.heightCm : form.heightInches}
                onChange={e => updateForm(form.heightUnit === 'cm' ? 'heightCm' : 'heightInches', e.target.value)}
                aria-label={`Height in ${form.heightUnit === 'cm' ? 'centimeters' : 'inches'}`}
                aria-invalid={!!validationErrors.height}
                className={`input-futuristic w-full text-xs ${validationErrors.height ? 'border-rose-500' : ''}`}
              />
            )}
            {validationErrors.height && <p role="alert" className="text-[11px] text-rose-600 mt-1">{validationErrors.height}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Primary Goal</label>
            <select
              value={form.goal}
              onChange={e => updateForm('goal', e.target.value)}
              className="input-futuristic w-full text-xs"
            >
              {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Diet Style</label>
            <select
              value={form.dietPreference}
              onChange={e => updateForm('dietPreference', e.target.value)}
              aria-invalid={!!validationErrors.dietPreference}
              className="input-futuristic w-full text-xs"
            >
              {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {validationErrors.dietPreference && <p role="alert" className="text-[11px] text-rose-600 mt-1">{validationErrors.dietPreference}</p>}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Prep Time</label>
            <select
              value={form.prepTime}
              onChange={e => updateForm('prepTime', e.target.value)}
              className="input-futuristic w-full text-xs"
            >
              <option value="15-20 min">Quick (&lt; 20 min)</option>
              <option value="20-30 min">Standard (30 min)</option>
              <option value="45+ min">Gourmet (45+ min)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-600 block mb-1.5">Dietary Preference</label>
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Dietary preference">
            {DIET_CHOICES.map(choice => (
              <button
                key={choice}
                type="button"
                aria-pressed={form.dietType === choice}
                onClick={() => updateForm('dietType', choice)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${form.dietType === choice ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
              >
                {choice}
              </button>
            ))}
          </div>
          {validationErrors.dietType && <p role="alert" className="text-[11px] text-rose-600 mt-1">{validationErrors.dietType}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <PreferenceField
            title="Food Allergies"
            values={form.allergies}
            onAdd={value => addPreference('allergies', value)}
            onRemove={value => removePreference('allergies', value)}
            error={validationErrors.allergies}
          />
          <PreferenceField
            title="Food Exclusions"
            values={form.exclusions}
            onAdd={value => addPreference('exclusions', value)}
            onRemove={value => removePreference('exclusions', value)}
            error={validationErrors.exclusions}
          />
        </div>
        {(form.allergies.length > 0) && (
          <p className="text-[11px] text-amber-700" role="note">
            AI-generated meal plans cannot guarantee allergen safety. Check labels and preparation practices to avoid cross-contact.
          </p>
        )}

        {formError && (
          <p role="alert" className="text-xs font-semibold text-rose-600">{formError}</p>
        )}

        <div className="pt-3">
          <button
            onClick={generatePlan}
            disabled={loading}
            className="btn-vibrant-mint px-6 py-3 text-xs flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Synthesizing Personalized 7-Day Plan...
              </>
            ) : (
              <>
                <FiRotateCw /> Generate Complete 7-Day Meal Architecture
              </>
            )}
          </button>
        </div>
      </div>

      {/* Generated Meal Plan Display */}
      {plan && plan.weekPlan && (
        <div className="space-y-5 animate-slide-up">
          
          {/* Target Macro Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-card rounded-2xl p-4 border-l-4 border-l-orange-500">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Target Daily Energy</span>
              <span className="text-2xl font-display font-extrabold text-slate-900">{plan.dailyCalories}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1">kcal</span>
            </div>
            <div className="glass-card rounded-2xl p-4 border-l-4 border-l-sky-500">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Target Daily Protein</span>
              <span className="text-2xl font-display font-extrabold text-sky-600">{plan.macros?.protein}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1">grams</span>
            </div>
            <div className="glass-card rounded-2xl p-4 border-l-4 border-l-amber-500">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Target Carbohydrates</span>
              <span className="text-2xl font-display font-extrabold text-amber-600">{plan.macros?.carbs}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1">grams</span>
            </div>
            <div className="glass-card rounded-2xl p-4 border-l-4 border-l-emerald-500">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1">Healthy Fats</span>
              <span className="text-2xl font-display font-extrabold text-emerald-600">{plan.macros?.fats}</span>
              <span className="text-xs text-slate-400 font-semibold ml-1">grams</span>
            </div>
          </div>

          {/* 7-Day Tab Navigator */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {plan.weekPlan.map((d, idx) => {
              const isActive = activeDayIndex === idx
              return (
                <button
                  key={idx}
                  onClick={() => setActiveDayIndex(idx)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md scale-105'
                      : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  Day {idx + 1} • {d.day}
                </button>
              )
            })}
          </div>

          {/* Meals for Active Day */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {plan.weekPlan[activeDayIndex]?.meals?.map((m, mIdx) => {
              const uniqueKey = `d${activeDayIndex}-m${mIdx}`
              const isLogged = !!loggedMealIds[uniqueKey]

              return (
                <div key={mIdx} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800">
                        {m.type}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1">
                        <FiClock size={11} /> {m.time}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-slate-900 text-base mb-1">
                      {m.name}
                    </h4>

                    <div className="flex items-center gap-2 text-xs font-bold text-orange-600 mb-3">
                      <span>{m.calories} kcal</span>
                      <span>•</span>
                      <span className="text-sky-600">{m.protein}g Protein</span>
                    </div>

                    {/* Ingredients list */}
                    <div className="space-y-1 pt-2 border-t border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Ingredients:</span>
                      {m.items?.map((item, itemIdx) => (
                        <p key={itemIdx} className="text-xs text-slate-600 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {item}
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => handleLogMeal(m, uniqueKey)}
                      disabled={isLogged}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        isLogged
                          ? 'bg-slate-100 text-emerald-700 border border-emerald-200'
                          : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm'
                      }`}
                    >
                      {isLogged ? <><FiCheck /> Logged in Diary</> : <><FiPlus /> Log to Food Diary</>}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Nutritionist Bio Tips & Supplement Guidance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="glass-card rounded-2xl p-5 border border-slate-200">
              <h4 className="font-display font-bold text-slate-900 text-xs mb-2 flex items-center gap-1.5">
                <span>💡</span> Clinical Nutrition Protocol Tips
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {plan.tips?.map((t, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card rounded-2xl p-5 border border-slate-200">
              <h4 className="font-display font-bold text-slate-900 text-xs mb-2 flex items-center gap-1.5">
                <span>💊</span> Evidence-Based Supplement Considerations
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {plan.supplementSuggestions?.map((s, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-purple-500 font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
