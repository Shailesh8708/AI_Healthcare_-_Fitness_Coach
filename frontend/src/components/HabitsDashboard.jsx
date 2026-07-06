import { useState } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import useLocalStorage from '../hooks/useLocalStorage'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const habitCategories = [
  {
    category: '💧 Hydration',
    color: 'cyan',
    habits: [
      { id: 'water8', label: 'Drink 8 glasses of water', emoji: '💧' },
      { id: 'noSoda', label: 'Avoid soda & sugary drinks', emoji: '🚫' },
      { id: 'morningWater', label: 'Drink water immediately after waking', emoji: '🌅' },
    ]
  },
  {
    category: '🏃 Movement',
    color: 'orange',
    habits: [
      { id: 'steps10k', label: 'Take 10,000 steps today', emoji: '🚶' },
      { id: 'stretch', label: 'Stretch for 10 minutes', emoji: '🧘' },
      { id: 'noSitting', label: 'No sitting for more than 1 hour straight', emoji: '⏱️' },
    ]
  },
  {
    category: '🥗 Nutrition',
    color: 'green',
    habits: [
      { id: 'veggie', label: 'Eat vegetables with 2 meals', emoji: '🥦' },
      { id: 'noJunk', label: 'Avoid junk food today', emoji: '🍕' },
      { id: 'protein', label: 'Hit daily protein goal', emoji: '💪' },
    ]
  },
  {
    category: '😴 Sleep',
    color: 'purple',
    habits: [
      { id: 'sleep8', label: 'Sleep 7-9 hours tonight', emoji: '😴' },
      { id: 'noScreen', label: 'No screens 1 hour before bed', emoji: '📵' },
      { id: 'sleepTime', label: 'Sleep before 11 PM', emoji: '🌙' },
    ]
  },
  {
    category: '🧠 Mental Wellness',
    color: 'pink',
    habits: [
      { id: 'meditate', label: 'Meditate for 10 minutes', emoji: '🧘' },
      { id: 'gratitude', label: 'Write 3 things you\'re grateful for', emoji: '📓' },
      { id: 'noStress', label: 'Take 3 deep breath breaks', emoji: '🌬️' },
    ]
  },
]

const allHabits = habitCategories.flatMap(c => c.habits)
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const colorMap = { cyan: '#06b6d4', orange: '#f97316', green: '#22c55e', purple: '#8b5cf6', pink: '#ec4899' }

export default function HabitsDashboard() {
  const today = new Date().toISOString().split('T')[0]
  const [checkedHabits, setCheckedHabits] = useLocalStorage('habits_checked', {})
  const [weekData] = useLocalStorage('habits_week', {})

  const todayChecked = checkedHabits[today] || {}
  const toggle = (id) => {
    setCheckedHabits(prev => ({
      ...prev,
      [today]: { ...todayChecked, [id]: !todayChecked[id] }
    }))
  }

  const totalDone = Object.values(todayChecked).filter(Boolean).length
  const totalHabits = allHabits.length
  const pct = Math.round((totalDone / totalHabits) * 100)

  // Generate fake weekly data for chart
  const weeklyChart = {
    labels: days,
    datasets: [{
      label: 'Habits Completed',
      data: days.map((_, i) => Math.floor(Math.random() * 10) + 5),
      backgroundColor: days.map((_, i) => i === new Date().getDay() - 1 ? '#3b82f6' : 'rgba(59,130,246,0.3)'),
      borderRadius: 6,
    }]
  }
  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148,163,184,0.1)' }, max: totalHabits }
    }
  }

  const ringStyle = `conic-gradient(#3b82f6 ${pct * 3.6}deg, rgba(59,130,246,0.15) 0deg)`

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">✅ Habits Dashboard</h2>
        <p className="text-slate-400 mt-1">Track your daily wellness habits for consistent progress</p>
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Ring Progress */}
        <div className="glass rounded-2xl p-6 flex items-center gap-5 md:col-span-1">
          <div className="relative flex-shrink-0" style={{ width: 80, height: 80 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: ringStyle, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: 58, height: 58, borderRadius: '50%', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <span className="text-lg font-bold text-blue-400">{pct}%</span>
              </div>
            </div>
          </div>
          <div>
            <p className="text-white font-bold text-lg">{totalDone} / {totalHabits}</p>
            <p className="text-slate-400 text-sm">Today's Habits</p>
            <p className={`text-xs font-medium mt-1 ${pct >= 80 ? 'text-green-400' : pct >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
              {pct >= 80 ? '🔥 Excellent!' : pct >= 50 ? '👍 Good progress!' : '💪 Keep going!'}
            </p>
          </div>
        </div>

        {/* Streak & Stats */}
        <div className="glass rounded-2xl p-5 md:col-span-1">
          <h4 className="font-semibold text-white mb-3">🔥 Stats</h4>
          <div className="space-y-3">
            {[
              { label: 'Today\'s Score', value: `${totalDone}/${totalHabits}`, color: 'text-blue-400' },
              { label: 'Completion Rate', value: `${pct}%`, color: pct >= 70 ? 'text-green-400' : 'text-orange-400' },
              { label: 'Date', value: new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), color: 'text-purple-400' },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between">
                <span className="text-slate-400 text-sm">{s.label}</span>
                <span className={`font-bold text-sm ${s.color}`}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Chart */}
        <div className="glass rounded-2xl p-5 md:col-span-1">
          <h4 className="font-semibold text-white mb-3">📊 This Week</h4>
          <Bar data={weeklyChart} options={chartOptions} />
        </div>
      </div>

      {/* Habit Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {habitCategories.map((cat) => {
          const catDone = cat.habits.filter(h => todayChecked[h.id]).length
          const catColor = colorMap[cat.color]
          return (
            <div key={cat.category} className="glass rounded-2xl p-5" style={{ borderColor: `${catColor}25`, border: `1px solid ${catColor}25` }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-white">{cat.category}</h3>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}40` }}>
                  {catDone}/{cat.habits.length}
                </span>
              </div>

              {/* Mini progress bar */}
              <div className="h-1 bg-slate-700 rounded-full mb-4 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(catDone / cat.habits.length) * 100}%`, background: catColor }} />
              </div>

              <div className="space-y-2">
                {cat.habits.map((habit) => {
                  const done = todayChecked[habit.id]
                  return (
                    <label key={habit.id} className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 ${done ? 'bg-opacity-20 opacity-70' : 'hover:bg-slate-700/30'}`} style={{ background: done ? `${catColor}15` : '' }}>
                      <div
                        onClick={() => toggle(habit.id)}
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${done ? '' : 'border-slate-600 hover:border-blue-400'}`}
                        style={done ? { background: catColor, borderColor: catColor } : {}}
                      >
                        {done && <span className="text-white text-xs font-bold">✓</span>}
                      </div>
                      <span className={`text-sm ${done ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                        {habit.emoji} {habit.label}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Motivational Message */}
      {pct === 100 && (
        <div className="glass rounded-2xl p-6 text-center border border-green-500/30 bg-green-500/5 animate-slide-up">
          <p className="text-4xl mb-2">🏆</p>
          <h3 className="text-xl font-bold text-green-400 mb-1">Perfect Day! All Habits Completed!</h3>
          <p className="text-slate-400 text-sm">You're crushing it! Consistency like this leads to incredible results. Keep it up tomorrow!</p>
        </div>
      )}
    </div>
  )
}
