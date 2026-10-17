import { useState } from 'react'
import axios from 'axios'
import { FiCheckCircle, FiCircle, FiPlus, FiClock, FiBell, FiAward, FiCompass } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const categoryStyles = {
  sleep:    { bg: 'bg-indigo-50 border-indigo-200 text-indigo-800', dot: 'bg-indigo-500', label: '😴 Sleep & Recovery' },
  morning:  { bg: 'bg-amber-50 border-amber-200 text-amber-800',   dot: 'bg-amber-500',  label: '🌅 Morning Prime' },
  nutrition:{ bg: 'bg-emerald-50 border-emerald-200 text-emerald-800', dot: 'bg-emerald-500', label: '🥗 Nutrition & Fuel' },
  workout:  { bg: 'bg-orange-50 border-orange-200 text-orange-800', dot: 'bg-orange-500', label: '🏋️ Training Block' },
  work:     { bg: 'bg-sky-50 border-sky-200 text-sky-800',         dot: 'bg-sky-500',    label: '💼 Deep Focus' },
  wellness: { bg: 'bg-purple-50 border-purple-200 text-purple-800', dot: 'bg-purple-500', label: '🧘 Mindfulness & Health' },
  evening:  { bg: 'bg-rose-50 border-rose-200 text-rose-800',     dot: 'bg-rose-500',   label: '🌙 Evening Wind-down' },
}

export default function RoutinePlanner() {
  const { profile, routine, toggleRoutineItem, addRoutineItem, setRoutine, notificationsEnabled, requestNotificationPermission } = useApp()

  const [form, setForm] = useState({
    wakeTime: '6:00 AM',
    sleepTime: '10:00 PM',
    workoutTime: 'morning',
    goal: profile.goal === 'muscle_gain' ? 'Muscle Gain' : 'General Fitness'
  })

  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newActivity, setNewActivity] = useState({ time: '02:00 PM', activity: '', duration: '30 min', category: 'wellness', note: '' })

  const completedCount = routine.filter(r => r.completed).length
  const progressPercent = Math.round((completedCount / (routine.length || 1)) * 100)

  const generateRoutine = async () => {
    setLoading(true)
    try {
      const res = await axios.post('/api/routine/generate', form)
      if (res.data?.routine) {
        const mapped = res.data.routine.map((item, idx) => ({
          id: 'r-gen-' + idx,
          time: item.time,
          activity: item.activity,
          duration: item.duration,
          category: item.category || 'wellness',
          completed: false,
          note: item.description || item.tips || ''
        }))
        setRoutine(mapped)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddCustomActivity = (e) => {
    e.preventDefault()
    if (!newActivity.activity.trim()) return

    addRoutineItem(newActivity)
    setNewActivity({ time: '02:00 PM', activity: '', duration: '30 min', category: 'wellness', note: '' })
    setShowAddModal(false)
  }

  const filtered = routine.filter(r => filter === 'all' || r.category === filter)
  const categories = ['all', ...Object.keys(categoryStyles)]

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
            Circadian Rhythm & Chrono-Scheduler
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Daily Wellness Routine & Timeline
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1">
            Synchronize your training, meals, hydration, and restorative sleep intervals for optimal metabolic output.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => requestNotificationPermission()}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              notificationsEnabled
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'btn-outline-glass'
            }`}
          >
            <FiBell /> {notificationsEnabled ? 'Reminders Active' : 'Enable Browser Reminders'}
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-vibrant-orange px-4 py-2 text-xs flex items-center gap-1.5"
          >
            <FiPlus /> Add Routine Block
          </button>
        </div>
      </div>

      {/* Routine Consistency Progress Banner */}
      <div className="glass-card rounded-3xl p-5 border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-50/40 via-white to-purple-50/30 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500 text-white flex items-center justify-center font-bold text-lg shadow-md">
            {progressPercent}%
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Today's Bio-Sync Progress</span>
            <h4 className="font-display font-bold text-slate-900 text-base">
              {completedCount} of {routine.length} Blocks Completed
            </h4>
          </div>
        </div>

        <div className="w-full sm:w-64 bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 h-2.5 rounded-full transition-all duration-700" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Routine Generator Setup Panel */}
      <div className="glass-card rounded-3xl p-6 space-y-4">
        <h3 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2">
          <span>⚙️</span> Circadian Alignment Preferences
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Target Wake-Up</label>
            <input
              type="text"
              value={form.wakeTime}
              onChange={e => setForm(p => ({ ...p, wakeTime: e.target.value }))}
              placeholder="6:00 AM"
              className="input-futuristic w-full text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Target Bedtime</label>
            <input
              type="text"
              value={form.sleepTime}
              onChange={e => setForm(p => ({ ...p, sleepTime: e.target.value }))}
              placeholder="10:30 PM"
              className="input-futuristic w-full text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Workout Window</label>
            <select
              value={form.workoutTime}
              onChange={e => setForm(p => ({ ...p, workoutTime: e.target.value }))}
              className="input-futuristic w-full text-xs"
            >
              <option value="morning">Morning (06:00 - 09:00 AM)</option>
              <option value="afternoon">Afternoon (12:00 - 02:00 PM)</option>
              <option value="evening">Evening (05:00 - 07:00 PM)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Focus Architecture</label>
            <select
              value={form.goal}
              onChange={e => setForm(p => ({ ...p, goal: e.target.value }))}
              className="input-futuristic w-full text-xs"
            >
              <option value="General Fitness">General Vitality</option>
              <option value="Muscle Gain">Hypertrophy & Recovery</option>
              <option value="Weight Loss">Caloric Deficit & NEAT</option>
              <option value="High Productivity">Cognitive Deep Work</option>
            </select>
          </div>
        </div>

        <button
          onClick={generateRoutine}
          disabled={loading}
          className="btn-vibrant-orange px-6 py-2.5 text-xs flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? 'Synthesizing Circadian Schedule...' : 'Regenerate Complete AI Daily Routine'}
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(cat => {
          const s = categoryStyles[cat]
          const isSelected = filter === cat
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s ? s.label : '🌟 All Categories'}
            </button>
          )
        })}
      </div>

      {/* Interactive 24-Hour Timeline */}
      <div className="glass-card rounded-3xl p-6">
        <h3 className="font-display font-bold text-slate-900 text-base mb-6">
          🗓️ Daily Chronological Timeline
        </h3>

        <div className="space-y-3">
          {filtered.map((item, idx) => {
            const style = categoryStyles[item.category] || categoryStyles.wellness
            return (
              <div
                key={item.id || idx}
                onClick={() => toggleRoutineItem(item.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                  item.completed
                    ? 'bg-slate-50/70 border-slate-200/60 opacity-60'
                    : 'bg-white hover:bg-slate-50/80 border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <button 
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                      item.completed ? 'text-emerald-500 bg-emerald-100' : 'text-slate-300 hover:text-slate-500'
                    }`}
                  >
                    {item.completed ? <FiCheckCircle size={18} /> : <FiCircle size={18} />}
                  </button>

                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-bold text-orange-600 flex items-center gap-1 font-display">
                        <FiClock size={11} /> {item.time}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${style.bg}`}>
                        {item.category}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        ({item.duration})
                      </span>
                    </div>

                    <h4 className={`text-xs md:text-sm font-bold text-slate-800 ${item.completed ? 'line-through text-slate-400' : ''}`}>
                      {item.activity}
                    </h4>

                    {item.note && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.note}</p>
                    )}
                  </div>
                </div>

                <span className="text-xs font-bold text-slate-400">
                  {item.completed ? 'Done' : 'Pending'}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Add Custom Routine Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-slide-up">
            <h3 className="font-display font-bold text-slate-900 text-base mb-3">Add Custom Routine Block</h3>
            <form onSubmit={handleAddCustomActivity} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Time</label>
                <input
                  type="text"
                  placeholder="e.g. 03:30 PM"
                  value={newActivity.time}
                  onChange={e => setNewActivity(p => ({ ...p, time: e.target.value }))}
                  className="input-futuristic w-full text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Activity Description</label>
                <input
                  type="text"
                  placeholder="e.g. Electrolyte hydration & light stretch"
                  value={newActivity.activity}
                  onChange={e => setNewActivity(p => ({ ...p, activity: e.target.value }))}
                  className="input-futuristic w-full text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Duration</label>
                  <input
                    type="text"
                    placeholder="15 min"
                    value={newActivity.duration}
                    onChange={e => setNewActivity(p => ({ ...p, duration: e.target.value }))}
                    className="input-futuristic w-full text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Category</label>
                  <select
                    value={newActivity.category}
                    onChange={e => setNewActivity(p => ({ ...p, category: e.target.value }))}
                    className="input-futuristic w-full text-xs"
                  >
                    {Object.keys(categoryStyles).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-outline-glass px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-vibrant-orange px-5 py-2 text-xs font-bold"
                >
                  Add to Routine
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
