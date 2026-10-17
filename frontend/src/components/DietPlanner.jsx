import { useState } from 'react'
import axios from 'axios'
import { FiChevronDown, FiChevronUp, FiPlus, FiCheck, FiPrinter, FiShoppingBag, FiRotateCw, FiClock, FiHeart } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const GOALS = ['Muscle Gain 💪', 'Weight Loss 🔥', 'Maintenance ⚖️', 'Athletic Stamina 🏃']
const ACTIVITIES = ['Sedentary 🛋️', 'Lightly Active 🚶', 'Moderately Active 🏋️', 'Very Active 🏃', 'Extra Active ⚡']
const DIET_TYPES = ['Balanced / Mediterranean', 'Vegetarian', 'Vegan', 'Keto / Low Carb', 'Pescatarian', 'High Protein']
const ALLERGIES_LIST = ['Dairy / Lactose', 'Gluten', 'Peanuts & Tree Nuts', 'Shellfish', 'Soy', 'Eggs']

export default function DietPlanner() {
  const { profile, activeDietPlan, setActiveDietPlan, addMeal } = useApp()

  const [form, setForm] = useState({
    age: profile.age || 28,
    weight: profile.weight || 74,
    height: profile.height || 178,
    goal: profile.goal === 'muscle_gain' ? 'Muscle Gain 💪' : 'Weight Loss 🔥',
    activityLevel: 'Moderately Active 🏋️',
    dietPreference: 'Balanced / Mediterranean',
    allergies: profile.allergies || [],
    prepTime: '20-30 min',
    budget: 'Standard Balanced'
  })

  const [plan, setPlan] = useState(activeDietPlan || null)
  const [loading, setLoading] = useState(false)
  const [activeDayIndex, setActiveDayIndex] = useState(0)
  const [loggedMealIds, setLoggedMealIds] = useState({})
  const [showGroceryList, setShowGroceryList] = useState(false)
  const [checkedGrocery, setCheckedGrocery] = useState({})

  const toggleAllergy = (allergy) => {
    setForm(prev => {
      const exists = prev.allergies.includes(allergy)
      return {
        ...prev,
        allergies: exists ? prev.allergies.filter(a => a !== allergy) : [...prev.allergies, allergy]
      }
    })
  }

  const generatePlan = async () => {
    setLoading(true)
    try {
      const res = await axios.post('/api/diet/plan', {
        ...form,
        goal: form.goal.toLowerCase().includes('loss') ? 'weight_loss' : 'muscle_gain'
      })

      const generatedPlan = res.data
      setPlan(generatedPlan)
      setActiveDietPlan(generatedPlan)
      setActiveDayIndex(0)
    } catch (err) {
      console.error('Diet plan error:', err)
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Age</label>
            <input
              type="number"
              value={form.age}
              onChange={e => setForm(p => ({ ...p, age: e.target.value }))}
              className="input-futuristic w-full text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Weight (kg)</label>
            <input
              type="number"
              value={form.weight}
              onChange={e => setForm(p => ({ ...p, weight: e.target.value }))}
              className="input-futuristic w-full text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Height (cm)</label>
            <input
              type="number"
              value={form.height}
              onChange={e => setForm(p => ({ ...p, height: e.target.value }))}
              className="input-futuristic w-full text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Primary Goal</label>
            <select
              value={form.goal}
              onChange={e => setForm(p => ({ ...p, goal: e.target.value }))}
              className="input-futuristic w-full text-xs"
            >
              {GOALS.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Diet Style</label>
            <select
              value={form.dietPreference}
              onChange={e => setForm(p => ({ ...p, dietPreference: e.target.value }))}
              className="input-futuristic w-full text-xs"
            >
              {DIET_TYPES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Prep Time</label>
            <select
              value={form.prepTime}
              onChange={e => setForm(p => ({ ...p, prepTime: e.target.value }))}
              className="input-futuristic w-full text-xs"
            >
              <option value="15-20 min">Quick (&lt; 20 min)</option>
              <option value="20-30 min">Standard (30 min)</option>
              <option value="45+ min">Gourmet (45+ min)</option>
            </select>
          </div>
        </div>

        {/* Allergy Tags */}
        <div className="pt-2">
          <label className="text-xs font-bold text-slate-600 block mb-1.5">Food Allergies & Exclusions</label>
          <div className="flex flex-wrap gap-1.5">
            {ALLERGIES_LIST.map(alg => {
              const selected = form.allergies.includes(alg)
              return (
                <button
                  key={alg}
                  type="button"
                  onClick={() => toggleAllergy(alg)}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                    selected ? 'bg-rose-500 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {selected ? '✕ ' : '+ '} {alg}
                </button>
              )
            })}
          </div>
        </div>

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
