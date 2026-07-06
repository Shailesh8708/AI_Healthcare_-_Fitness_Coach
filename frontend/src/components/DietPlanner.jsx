import { useState } from 'react'
import axios from 'axios'
import { FiChevronDown, FiChevronUp } from 'react-icons/fi'

const goals = ['Muscle Gain 💪', 'Weight Loss 🔥', 'Maintenance ⚖️', 'Athletic Performance 🏃']
const levels = ['Beginner 🌱', 'Intermediate 💪', 'Advanced 🔥']
const activities = ['Sedentary 🛋️', 'Lightly Active 🚶', 'Moderately Active 🏋️', 'Very Active 🏃', 'Extra Active ⚡']

export default function DietPlanner() {
  const [form, setForm] = useState({ age: '', weight: '', height: '', goal: 'Muscle Gain 💪', activityLevel: 'Moderately Active 🏋️', dietPreference: 'No restriction' })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeDay, setActiveDay] = useState(0)
  const [activeMeal, setActiveMeal] = useState(null)

  const generate = async () => {
    setLoading(true)
    setPlan(null)
    try {
      const res = await axios.post('/api/diet/plan', form)
      setPlan(res.data)
      setActiveDay(0)
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const mealEmojis = { Breakfast: '🌅', Lunch: '🌞', Dinner: '🌙', Snack: '🍎' }
  const goalColors = { protein: 'bg-blue-500', carbs: 'bg-orange-500', fats: 'bg-green-500' }

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">🥗 AI Diet Planner</h2>
        <p className="text-slate-400 mt-1">Get a personalized 7-day meal plan tailored to your goals</p>
      </div>

      {/* Form */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-5">📋 Your Profile</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-5">
          {[
            { key: 'age', label: 'Age', placeholder: '25', type: 'number' },
            { key: 'weight', label: 'Weight (kg)', placeholder: '70', type: 'number' },
            { key: 'height', label: 'Height (cm)', placeholder: '175', type: 'number' },
          ].map(f => (
            <div key={f.key} className="col-span-1">
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">{f.label}</label>
              <input
                type={f.type}
                value={form[f.key]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="input-dark w-full px-3 py-2.5 rounded-xl text-sm"
              />
            </div>
          ))}
          <div className="col-span-1">
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Goal</label>
            <select value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {goals.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div className="col-span-1">
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Activity</label>
            <select value={form.activityLevel} onChange={e => setForm(p => ({ ...p, activityLevel: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {activities.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div className="col-span-1">
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Diet Type</label>
            <select value={form.dietPreference} onChange={e => setForm(p => ({ ...p, dietPreference: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {['No restriction', 'Vegetarian', 'Vegan', 'Keto', 'High Protein', 'Low Carb'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>

        <button onClick={generate} disabled={loading} className="btn-green text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50">
          {loading ? <><div className="spinner w-5 h-5" /> Generating Plan...</> : <>🥗 Generate 7-Day Diet Plan</>}
        </button>
      </div>

      {plan && (
        <div className="space-y-5 animate-slide-up">
          {/* Macros Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '🔥 Daily Calories', value: `${plan.dailyCalories} kcal`, color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' },
              { label: '💪 Protein', value: `${plan.macros?.protein}g`, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' },
              { label: '⚡ Carbs', value: `${plan.macros?.carbs}g`, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/30' },
              { label: '🥑 Fats', value: `${plan.macros?.fats}g`, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/30' },
            ].map(m => (
              <div key={m.label} className={`glass rounded-2xl p-4 border ${m.bg}`}>
                <p className="text-slate-400 text-xs mb-1">{m.label}</p>
                <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
              </div>
            ))}
          </div>

          {/* Week Plan */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4">📅 Weekly Meal Plan</h3>
            {/* Day Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
              {plan.weekPlan?.map((day, i) => (
                <button
                  key={i}
                  onClick={() => setActiveDay(i)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    activeDay === i ? 'bg-green-600/30 border border-green-500/50 text-green-300' : 'bg-slate-800/50 text-slate-400 hover:text-white border border-slate-700'
                  }`}
                >
                  {day.day?.slice(0, 3)}
                </button>
              ))}
            </div>

            {/* Day Meals */}
            {plan.weekPlan?.[activeDay] && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.weekPlan[activeDay].meals?.map((meal, i) => (
                  <div key={i} className="glass-light rounded-xl overflow-hidden">
                    <button
                      className="w-full p-4 text-left flex items-start justify-between"
                      onClick={() => setActiveMeal(activeMeal === `${activeDay}-${i}` ? null : `${activeDay}-${i}`)}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">{mealEmojis[meal.type] || '🍽️'}</span>
                          <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{meal.type}</span>
                          <span className="text-xs text-slate-500">{meal.time}</span>
                        </div>
                        <p className="font-medium text-white">{meal.name}</p>
                        <p className="text-sm text-orange-400 mt-0.5">{meal.calories} kcal · {meal.protein}g protein</p>
                      </div>
                      {activeMeal === `${activeDay}-${i}` ? <FiChevronUp className="text-slate-400 flex-shrink-0 mt-1" /> : <FiChevronDown className="text-slate-400 flex-shrink-0 mt-1" />}
                    </button>
                    {activeMeal === `${activeDay}-${i}` && (
                      <div className="px-4 pb-4">
                        <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">Ingredients</p>
                        <ul className="space-y-1">
                          {meal.items?.map((item, j) => (
                            <li key={j} className="text-sm text-slate-300 flex items-center gap-2">
                              <span className="w-1.5 h-1.5 bg-green-400 rounded-full flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tips & Supplements */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass rounded-2xl p-5">
              <h4 className="font-semibold text-white mb-3">💡 Nutrition Tips</h4>
              <ul className="space-y-2">
                {plan.tips?.map((tip, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                    <span className="text-green-400 mt-0.5">→</span>{tip}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass rounded-2xl p-5">
              <h4 className="font-semibold text-white mb-3">💊 Supplement Stack</h4>
              <ul className="space-y-2">
                {plan.supplementSuggestions?.map((s, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-center gap-2">
                    <span className="w-6 h-6 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    {s}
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
