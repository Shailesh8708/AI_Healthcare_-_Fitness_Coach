import { useState } from 'react'
import axios from 'axios'
import { FiChevronDown, FiChevronUp, FiInfo } from 'react-icons/fi'

const goals = ['Muscle Gain 💪', 'Weight Loss 🔥', 'Strength 🏋️', 'Endurance 🏃', 'General Fitness ⚡']
const levels = ['Beginner 🌱', 'Intermediate 💪', 'Advanced 🔥']
const dayOptions = ['3', '4', '5', '6']

export default function WorkoutPlanner() {
  const [form, setForm] = useState({ goal: 'Muscle Gain 💪', fitnessLevel: 'Intermediate 💪', daysPerWeek: '5', targetMuscles: 'Full Body' })
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [expandedExercise, setExpandedExercise] = useState(null)
  const [activeDay, setActiveDay] = useState(0)

  const generate = async () => {
    setLoading(true)
    setPlan(null)
    try {
      const res = await axios.post('/api/workout/plan', form)
      setPlan(res.data)
      setActiveDay(0)
    } catch {}
    finally { setLoading(false) }
  }

  const toggleExercise = (key) => setExpandedExercise(expandedExercise === key ? null : key)

  const dayColors = ['bg-blue-500/20 border-blue-500/40 text-blue-300', 'bg-orange-500/20 border-orange-500/40 text-orange-300', 'bg-green-500/20 border-green-500/40 text-green-300', 'bg-purple-500/20 border-purple-500/40 text-purple-300', 'bg-pink-500/20 border-pink-500/40 text-pink-300', 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300']

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">🏋️ Workout Planner</h2>
        <p className="text-slate-400 mt-1">Get a personalized workout program with detailed exercise instructions</p>
      </div>

      {/* Config Form */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-5">🎯 Your Fitness Profile</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Fitness Goal</label>
            <select value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {goals.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Fitness Level</label>
            <select value={form.fitnessLevel} onChange={e => setForm(p => ({ ...p, fitnessLevel: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {levels.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Days/Week</label>
            <select value={form.daysPerWeek} onChange={e => setForm(p => ({ ...p, daysPerWeek: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {dayOptions.map(d => <option key={d} value={d}>{d} days</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Target Muscles</label>
            <select value={form.targetMuscles} onChange={e => setForm(p => ({ ...p, targetMuscles: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {['Full Body', 'Upper Body', 'Lower Body', 'Core', 'Push/Pull/Legs', 'Arms & Shoulders'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50">
          {loading ? <><div className="spinner w-5 h-5" /> Generating...</> : <>🏋️ Generate Workout Plan</>}
        </button>
      </div>

      {plan && (
        <div className="space-y-5 animate-slide-up">
          {/* Warmup & Cooldown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass rounded-2xl p-5 border border-yellow-500/20">
              <h4 className="font-semibold text-yellow-400 mb-3">🔥 Warmup Routine</h4>
              <ul className="space-y-1.5">
                {plan.warmup?.map((w, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-center gap-2">
                    <span className="w-5 h-5 bg-yellow-500/20 text-yellow-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass rounded-2xl p-5 border border-cyan-500/20">
              <h4 className="font-semibold text-cyan-400 mb-3">🧊 Cooldown Routine</h4>
              <ul className="space-y-1.5">
                {plan.cooldown?.map((c, i) => (
                  <li key={i} className="text-sm text-slate-300 flex items-center gap-2">
                    <span className="w-5 h-5 bg-cyan-500/20 text-cyan-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Weekly Schedule */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-4">📅 Weekly Schedule</h3>
            {/* Day Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
              {plan.weeklySchedule?.map((day, i) => (
                <button
                  key={i}
                  onClick={() => { setActiveDay(i); setExpandedExercise(null) }}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                    activeDay === i
                      ? dayColors[i % dayColors.length]
                      : 'border-slate-700 text-slate-400 hover:text-white bg-slate-800/50'
                  }`}
                >
                  <span className="block text-xs opacity-70">{day.day?.slice(0, 3)}</span>
                  <span className="block text-xs mt-0.5">{day.focus?.replace(/[🔙🔄🦵💪🏋️🔥]/g, '').trim().split(' ')[0]}</span>
                </button>
              ))}
            </div>

            {plan.weeklySchedule?.[activeDay] && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-white text-lg">{plan.weeklySchedule[activeDay].focus}</h4>
                  <span className="text-xs bg-slate-700/70 text-slate-300 px-3 py-1 rounded-full">
                    ⏱ {plan.weeklySchedule[activeDay].totalDuration}
                  </span>
                </div>

                <div className="space-y-3">
                  {plan.weeklySchedule[activeDay].exercises?.map((ex, i) => {
                    const key = `${activeDay}-${i}`
                    const isOpen = expandedExercise === key
                    return (
                      <div key={i} className="glass-light rounded-xl overflow-hidden border border-slate-700/50 hover:border-blue-500/30 transition-colors">
                        <button
                          className="w-full p-4 text-left flex items-center justify-between"
                          onClick={() => toggleExercise(key)}
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-9 h-9 bg-blue-500/20 text-blue-400 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                              {i + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-white">{ex.name}</p>
                              <div className="flex items-center gap-3 mt-0.5">
                                <span className="text-xs text-slate-400">{ex.sets} sets × {ex.reps}</span>
                                <span className="text-xs text-slate-500">Rest: {ex.rest}</span>
                                <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">{ex.muscleGroup}</span>
                                {ex.calories && <span className="text-xs text-orange-400">~{ex.calories} cal</span>}
                              </div>
                            </div>
                          </div>
                          {isOpen ? <FiChevronUp className="text-slate-400 flex-shrink-0" /> : <FiChevronDown className="text-slate-400 flex-shrink-0" />}
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-700/50 pt-4">
                            <div>
                              <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><FiInfo size={12} /> Posture</p>
                              <p className="text-sm text-slate-300 leading-relaxed">{ex.posture}</p>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">✅ Benefits</p>
                              <ul className="space-y-1">
                                {ex.benefits?.map((b, j) => (
                                  <li key={j} className="text-sm text-slate-300 flex items-start gap-1.5">
                                    <span className="text-green-400 mt-0.5 flex-shrink-0">+</span>{b}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">⚠️ Precautions</p>
                              <ul className="space-y-1">
                                {ex.precautions?.map((p, j) => (
                                  <li key={j} className="text-sm text-slate-300 flex items-start gap-1.5">
                                    <span className="text-red-400 mt-0.5 flex-shrink-0">!</span>{p}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Progression Tips */}
          <div className="glass rounded-2xl p-5">
            <h4 className="font-semibold text-white mb-3">📈 Progression Tips</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {plan.progressionTips?.map((tip, i) => (
                <div key={i} className="glass-light rounded-xl p-3 flex items-start gap-2">
                  <span className="text-green-400 mt-0.5 flex-shrink-0">→</span>
                  <p className="text-sm text-slate-300">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
