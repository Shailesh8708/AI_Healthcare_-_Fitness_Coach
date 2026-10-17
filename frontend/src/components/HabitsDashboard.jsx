import { useState } from 'react'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
import { FiCheckCircle, FiCircle, FiPlus, FiAward, FiTrendingUp, FiZap, FiActivity } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const ACHIEVEMENTS = [
  { id: 'a1', title: 'Hydration Hero', desc: 'Maintained 3L hydration for 5+ days', icon: '💧', unlocked: true, color: 'border-sky-300 bg-sky-50 text-sky-800' },
  { id: 'a2', title: 'Iron Discipline', desc: 'Completed 5 consecutive resistance workouts', icon: '🏋️', unlocked: true, color: 'border-orange-300 bg-orange-50 text-orange-800' },
  { id: 'a3', title: 'Mindfulness Master', desc: 'Logged 10+ days of morning meditation', icon: '🧘', unlocked: true, color: 'border-purple-300 bg-purple-50 text-purple-800' },
  { id: 'a4', title: 'Circadian Master', desc: '8+ hours sleep consistency for 7 days', icon: '😴', unlocked: false, color: 'border-slate-200 bg-slate-50 text-slate-400' },
]

export default function HabitsDashboard() {
  const { habits, toggleHabit } = useApp()
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCategory, setNewCategory] = useState('wellness')
  const [newTarget, setNewTarget] = useState(1)
  const [newUnit, setNewUnit] = useState('times')

  const completedCount = habits.filter(h => h.completed).length
  const totalCount = habits.length
  const completionPercentage = Math.round((completedCount / (totalCount || 1)) * 100)

  // Longest streak
  const longestStreak = Math.max(...habits.map(h => h.streak || 0), 0)

  const weeklyChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Habits Completed',
      data: [4, 5, 6, 5, 6, 4, completedCount],
      backgroundColor: '#f97316',
      borderRadius: 8
    }]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { min: 0, max: Math.max(totalCount, 8), ticks: { stepSize: 2 } }
    }
  }

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Behavioral Consistency & Streaks
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Habits, Streaks & Wellness Board
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1">
            Build long-term neuromuscular, nutritional, and restorative habits through daily micro-commitments.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="btn-vibrant-orange px-4 py-2 text-xs flex items-center gap-1.5 shadow-md"
        >
          <FiPlus /> Add New Habit
        </button>
      </div>

      {/* Top 3 Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-3xl p-5 border-l-4 border-l-orange-500 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Today's Completion</span>
            <span className="text-3xl font-display font-extrabold text-slate-900">{completionPercentage}%</span>
            <p className="text-xs text-slate-500 mt-0.5">{completedCount} of {totalCount} habits done</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center text-2xl font-bold shadow-sm">
            ⚡
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 border-l-4 border-l-purple-500 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Longest Current Streak</span>
            <span className="text-3xl font-display font-extrabold text-purple-600">{longestStreak} Days</span>
            <p className="text-xs text-slate-500 mt-0.5">Continuous daily adherence</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-2xl font-bold shadow-sm">
            🔥
          </div>
        </div>

        <div className="glass-card rounded-3xl p-5 border-l-4 border-l-emerald-500 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Unlocked Milestones</span>
            <span className="text-3xl font-display font-extrabold text-emerald-600">3 Badges</span>
            <p className="text-xs text-slate-500 mt-0.5">Level 3 Wellness Practitioner</p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl font-bold shadow-sm">
            🏆
          </div>
        </div>
      </div>

      {/* Main Grid: Left is Habits Checklist, Right is Weekly Chart & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Habits Checklist */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-slate-900 text-base">
              Daily Habit Roster
            </h3>
            <span className="text-xs font-semibold text-slate-400">Click to check off</span>
          </div>

          <div className="space-y-3">
            {habits.map((h) => (
              <div
                key={h.id}
                onClick={() => toggleHabit(h.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  h.completed
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                    h.completed ? 'bg-emerald-500 text-white' : 'text-slate-300 border border-slate-200'
                  }`}>
                    {h.completed ? <FiCheckCircle size={18} /> : <FiCircle size={18} />}
                  </span>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base">{h.icon || '✨'}</span>
                      <h4 className={`text-xs md:text-sm font-bold ${h.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {h.title}
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-400 font-semibold block mt-0.5">
                      Target: {h.target} {h.unit} • Category: {h.category}
                    </span>
                  </div>
                </div>

                {/* Streak Badge */}
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-orange-100/80 border border-orange-200 text-orange-800 text-xs font-bold">
                  <FiZap className="text-orange-600 animate-pulse" />
                  <span>{h.streak}d streak</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Weekly Adherence Chart & Achievement Badges */}
        <div className="lg:col-span-5 space-y-5">
          {/* Chart */}
          <div className="glass-card rounded-3xl p-6">
            <span className="text-xs font-bold text-slate-700 block mb-3">Weekly Habit Adherence</span>
            <div className="h-44">
              <Bar data={weeklyChartData} options={chartOptions} />
            </div>
          </div>

          {/* Achievement Badges */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FiAward className="text-orange-500" /> Milestone Badges
              </h4>
              <span className="text-[10px] font-bold text-slate-400">3 of 4 Unlocked</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {ACHIEVEMENTS.map(ach => (
                <div key={ach.id} className={`p-3 rounded-2xl border text-xs space-y-1 ${ach.color}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{ach.icon}</span>
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                      {ach.unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <h5 className="font-bold text-slate-800 text-xs">{ach.title}</h5>
                  <p className="text-[10px] text-slate-500 leading-tight">{ach.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
