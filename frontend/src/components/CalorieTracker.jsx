import { useState, useEffect } from 'react'
import axios from 'axios'
import { Doughnut, Bar } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
import { FiPlus, FiTrash2, FiSearch } from 'react-icons/fi'
import useLocalStorage from '../hooks/useLocalStorage'

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

const DAILY_GOALS = { calories: 2000, protein: 150, carbs: 250, fats: 65 }

export default function CalorieTracker() {
  const [meals, setMeals] = useLocalStorage('meals_today', [])
  const [query, setQuery] = useState('')
  const [mealType, setMealType] = useState('Breakfast')
  const [loading, setLoading] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [goalInput, setGoalInput] = useState({ ...DAILY_GOALS })
  const [goals, setGoals] = useLocalStorage('calorie_goals', DAILY_GOALS)

  const totals = meals.reduce((acc, m) => ({
    calories: acc.calories + m.calories,
    protein: acc.protein + m.protein,
    carbs: acc.carbs + m.carbs,
    fats: acc.fats + m.fats,
  }), { calories: 0, protein: 0, carbs: 0, fats: 0 })

  const searchFood = async () => {
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await axios.post('/api/nutrition/search', { query })
      setSearchResults(res.data.foods || [])
    } catch {
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }

  const addMeal = (food) => {
    setMeals(prev => [...prev, {
      id: Date.now(),
      name: food.name,
      type: mealType,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fats: food.fats,
      servingSize: food.servingSize,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }])
    setSearchResults([])
    setQuery('')
  }

  const removeMeal = (id) => setMeals(prev => prev.filter(m => m.id !== id))
  const clearAll = () => setMeals([])

  const macroChart = {
    labels: ['Protein', 'Carbs', 'Fats'],
    datasets: [{
      data: [totals.protein, totals.carbs, totals.fats],
      backgroundColor: ['rgba(59,130,246,0.8)', 'rgba(249,115,22,0.8)', 'rgba(34,197,94,0.8)'],
      borderColor: ['#3b82f6', '#f97316', '#22c55e'],
      borderWidth: 2,
    }]
  }

  const barData = {
    labels: ['Calories', 'Protein (g)', 'Carbs (g)', 'Fats (g)'],
    datasets: [
      { label: 'Consumed', data: [totals.calories, totals.protein, totals.carbs, totals.fats], backgroundColor: 'rgba(59,130,246,0.7)', borderRadius: 6 },
      { label: 'Goal', data: [goals.calories, goals.protein, goals.carbs, goals.fats], backgroundColor: 'rgba(100,116,139,0.3)', borderRadius: 6 }
    ]
  }

  const chartOptions = { responsive: true, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' } } } }
  const doughnutOptions = { responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 15, font: { size: 11 } } } }, cutout: '65%' }

  const pct = (val, goal) => Math.min(100, Math.round((val / goal) * 100))

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">🔥 Calorie Tracker</h2>
        <p className="text-slate-400 mt-1">Log your meals and track daily nutrition intake</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Calories', value: totals.calories, goal: goals.calories, unit: 'kcal', color: 'from-orange-500/20', border: 'border-orange-500/30', text: 'text-orange-400' },
          { label: 'Protein', value: totals.protein, goal: goals.protein, unit: 'g', color: 'from-blue-500/20', border: 'border-blue-500/30', text: 'text-blue-400' },
          { label: 'Carbs', value: totals.carbs, goal: goals.carbs, unit: 'g', color: 'from-yellow-500/20', border: 'border-yellow-500/30', text: 'text-yellow-400' },
          { label: 'Fats', value: totals.fats, goal: goals.fats, unit: 'g', color: 'from-green-500/20', border: 'border-green-500/30', text: 'text-green-400' },
        ].map(m => (
          <div key={m.label} className={`glass rounded-2xl p-4 bg-gradient-to-br ${m.color} to-transparent border ${m.border}`}>
            <p className="text-slate-400 text-xs font-medium mb-1">{m.label}</p>
            <p className={`text-2xl font-bold ${m.text}`}>{m.value}<span className="text-sm ml-1">/{m.goal}{m.unit}</span></p>
            <div className="mt-2 h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div className={`h-full rounded-full progress-bar ${m.text.replace('text-','bg-')}`} style={{ width: `${pct(m.value, m.goal)}%` }} />
            </div>
            <p className="text-xs text-slate-500 mt-1">{pct(m.value, m.goal)}% of goal</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Food Search & Log */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4">🔍 Search & Add Food</h3>
            <div className="flex gap-2 mb-3">
              <select
                value={mealType}
                onChange={e => setMealType(e.target.value)}
                className="input-dark px-3 py-2.5 rounded-xl text-sm"
              >
                {['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Pre-Workout', 'Post-Workout'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && searchFood()}
                placeholder="Search food (e.g., chicken breast)..."
                className="input-dark flex-1 px-4 py-2.5 rounded-xl text-sm"
              />
              <button onClick={searchFood} disabled={loading} className="btn-primary text-white px-4 py-2.5 rounded-xl">
                {loading ? <div className="spinner w-5 h-5" /> : <FiSearch size={18} />}
              </button>
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {searchResults.map((f, i) => (
                  <div key={i} className="glass-light rounded-xl p-3 flex items-center justify-between hover:bg-blue-500/10 transition-colors">
                    <div>
                      <p className="text-white text-sm font-medium">{f.name}</p>
                      <p className="text-slate-400 text-xs">{f.servingSize} — {f.calories} kcal | P:{f.protein}g C:{f.carbs}g F:{f.fats}g</p>
                    </div>
                    <button onClick={() => addMeal(f)} className="btn-primary text-white text-xs px-3 py-1.5 rounded-lg ml-2">
                      <FiPlus size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Meal Log */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white">📝 Today's Log</h3>
              {meals.length > 0 && (
                <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                  <FiTrash2 size={13} /> Clear All
                </button>
              )}
            </div>
            {meals.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <span className="text-4xl block mb-2">🍽️</span>
                <p className="text-sm">No meals logged yet. Search and add food above.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {meals.map(m => (
                  <div key={m.id} className="flex items-center justify-between glass-light rounded-xl p-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-medium">{m.type}</span>
                        <span className="text-xs text-slate-500">{m.time}</span>
                      </div>
                      <p className="text-white text-sm font-medium truncate">{m.name}</p>
                      <p className="text-slate-400 text-xs">{m.calories} kcal | P:{m.protein}g C:{m.carbs}g F:{m.fats}g</p>
                    </div>
                    <button onClick={() => removeMeal(m.id)} className="text-slate-500 hover:text-red-400 ml-2 p-1.5 transition-colors">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="space-y-4">
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4">🥧 Macros Distribution</h3>
            {totals.protein + totals.carbs + totals.fats > 0 ? (
              <Doughnut data={macroChart} options={doughnutOptions} />
            ) : (
              <div className="h-40 flex items-center justify-center text-slate-500 text-sm">Log food to see chart</div>
            )}
          </div>
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4">📊 vs Daily Goals</h3>
            <Bar data={barData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  )
}
