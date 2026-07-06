import { FiHome, FiActivity, FiZap, FiCalendar, FiMessageCircle, FiClipboard, FiCheckSquare, FiHeart, FiTrendingUp } from 'react-icons/fi'
import { GiMuscleUp, GiMeal } from 'react-icons/gi'

const navItems = [
  { id: 'home',         label: 'Dashboard',     icon: FiHome,        emoji: '🏠', color: 'text-blue-400' },
  { id: 'symptoms',     label: 'Symptom Check',  icon: FiActivity,    emoji: '🩺', color: 'text-red-400' },
  { id: 'calories',     label: 'Calorie Tracker',icon: FiZap,         emoji: '🔥', color: 'text-orange-400' },
  { id: 'diet',         label: 'Diet Planner',   icon: FiHeart,       emoji: '🥗', color: 'text-green-400' },
  { id: 'workout',      label: 'Workout Plan',   icon: FiTrendingUp,  emoji: '🏋️', color: 'text-purple-400' },
  { id: 'routine',      label: 'Daily Routine',  icon: FiCalendar,    emoji: '📅', color: 'text-cyan-400' },
  { id: 'chat',         label: 'HealthBot',      icon: FiMessageCircle,emoji: '🤖', color: 'text-pink-400' },
  { id: 'appointments', label: 'Appointments',   icon: FiClipboard,   emoji: '📋', color: 'text-yellow-400' },
  { id: 'habits',       label: 'Habits',         icon: FiCheckSquare, emoji: '✅', color: 'text-emerald-400' },
]

export default function Sidebar({ activeSection, onNavigate }) {
  return (
    <div className="w-64 h-full glass border-r border-blue-900/30 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-blue-900/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xl shadow-lg glow-blue">
            💪
          </div>
          <div>
            <h1 className="font-bold text-white text-lg leading-tight">FitAI Coach</h1>
            <p className="text-blue-400 text-xs">AI Health & Fitness</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-3 mb-3">Menu</p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group ${
                  isActive
                    ? 'bg-blue-600/20 border border-blue-500/30 text-white'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-white border border-transparent'
                }`}
              >
                <span className="text-lg w-6 text-center flex-shrink-0">{item.emoji}</span>
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
                )}
              </button>
            )
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-blue-900/30">
        <div className="glass-light rounded-xl p-3 text-center">
          <p className="text-xs text-slate-400">Powered by</p>
          <p className="text-xs font-semibold text-blue-400 mt-0.5">IBM Watsonx + OpenAI</p>
        </div>
      </div>
    </div>
  )
}
