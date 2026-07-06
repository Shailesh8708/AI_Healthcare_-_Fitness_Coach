import { useState } from 'react'
import axios from 'axios'

const categoryStyles = {
  sleep:    { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', text: 'text-indigo-300', dot: 'bg-indigo-400', label: '😴 Sleep' },
  morning:  { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-300', dot: 'bg-yellow-400', label: '🌅 Morning' },
  nutrition:{ bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-300', dot: 'bg-green-400', label: '🥗 Nutrition' },
  workout:  { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-300', dot: 'bg-orange-400', label: '🏋️ Workout' },
  work:     { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-300', dot: 'bg-blue-400', label: '💼 Work' },
  wellness: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-300', dot: 'bg-purple-400', label: '🧘 Wellness' },
  evening:  { bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-300', dot: 'bg-pink-400', label: '🌙 Evening' },
}

export default function RoutinePlanner() {
  const [form, setForm] = useState({ wakeTime: '6:00 AM', sleepTime: '10:00 PM', workoutTime: 'morning', goal: 'General Fitness' })
  const [routine, setRoutine] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  const generate = async () => {
    setLoading(true)
    setRoutine(null)
    try {
      const res = await axios.post('/api/routine/generate', form)
      setRoutine(res.data)
    } catch {}
    finally { setLoading(false) }
  }

  const filtered = routine?.routine?.filter(r => filter === 'all' || r.category === filter) || []
  const categories = ['all', ...Object.keys(categoryStyles)]

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">📅 Daily Routine Planner</h2>
        <p className="text-slate-400 mt-1">Get a complete optimized daily schedule for your goals</p>
      </div>

      {/* Config */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-semibold text-white mb-5">⚙️ Schedule Preferences</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Wake Up Time</label>
            <input type="text" value={form.wakeTime} onChange={e => setForm(p => ({ ...p, wakeTime: e.target.value }))} placeholder="6:00 AM" className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Sleep Time</label>
            <input type="text" value={form.sleepTime} onChange={e => setForm(p => ({ ...p, sleepTime: e.target.value }))} placeholder="10:00 PM" className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Workout Preference</label>
            <select value={form.workoutTime} onChange={e => setForm(p => ({ ...p, workoutTime: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {['Morning', 'Afternoon', 'Evening'].map(t => <option key={t} value={t.toLowerCase()}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Primary Goal</label>
            <select value={form.goal} onChange={e => setForm(p => ({ ...p, goal: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
              {['General Fitness', 'Muscle Gain', 'Weight Loss', 'Productivity', 'Stress Reduction'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <button onClick={generate} disabled={loading} className="btn-primary text-white font-semibold px-8 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50">
          {loading ? <><div className="spinner w-5 h-5" /> Generating...</> : <>📅 Generate My Routine</>}
        </button>
      </div>

      {routine && (
        <div className="space-y-5 animate-slide-up">
          {/* Motivational Quote */}
          <div className="glass rounded-2xl p-5 border border-purple-500/20 bg-purple-500/5 text-center">
            <p className="text-purple-300 text-base font-medium italic">"{routine.motivationalQuote}"</p>
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(cat => {
              const s = categoryStyles[cat]
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                    filter === cat
                      ? (s ? `${s.bg} ${s.border} ${s.text}` : 'bg-blue-500/20 border-blue-500/40 text-blue-300')
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {s ? s.label : '🌟 All'}
                </button>
              )
            })}
          </div>

          {/* Timeline */}
          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-white mb-5">🗓️ Daily Timeline</h3>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 timeline-line rounded-full opacity-30" />
              <div className="space-y-4">
                {filtered.map((item, i) => {
                  const style = categoryStyles[item.category] || categoryStyles.wellness
                  return (
                    <div key={i} className="relative flex gap-5 pl-2">
                      {/* Timeline dot */}
                      <div className={`relative z-10 w-8 h-8 rounded-full ${style.bg} border ${style.border} flex items-center justify-center flex-shrink-0`}>
                        <div className={`w-2 h-2 rounded-full ${style.dot}`} />
                      </div>
                      {/* Content */}
                      <div className={`flex-1 rounded-xl p-4 ${style.bg} border ${style.border} card-hover`}>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div>
                            <span className={`text-xs font-bold ${style.text}`}>{item.time}</span>
                            <span className="text-xs text-slate-500 ml-2">({item.duration})</span>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${style.bg} ${style.text} border ${style.border} flex-shrink-0`}>
                            {style.label}
                          </span>
                        </div>
                        <h4 className="font-semibold text-white text-sm mb-1">{item.activity}</h4>
                        <p className="text-slate-400 text-xs leading-relaxed mb-2">{item.description}</p>
                        {item.tips && (
                          <p className={`text-xs ${style.text} bg-white/5 px-3 py-1.5 rounded-lg`}>
                            💡 {item.tips}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Key Habits */}
          <div className="glass rounded-2xl p-5">
            <h4 className="font-semibold text-white mb-4">🌟 Key Daily Habits</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {routine.keyHabits?.map((habit, i) => (
                <div key={i} className="flex items-center gap-3 glass-light rounded-xl p-3">
                  <div className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                  <p className="text-sm text-slate-300">{habit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
