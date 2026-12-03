import { FiHome, FiActivity, FiZap, FiCalendar, FiMessageCircle, FiClipboard, FiCheckSquare, FiHeart, FiTrendingUp } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const navItems = [
  { id: 'home',         label: 'Command Center', icon: FiHome,        emoji: '⚡', color: 'from-orange-500 to-amber-500', activeBg: 'bg-orange-50 border-orange-200 text-orange-900', badge: 'Live' },
  { id: 'symptoms',     label: '3D Symptom Check', icon: FiActivity,  emoji: '🩺', color: 'from-rose-500 to-coral',       activeBg: 'bg-rose-50 border-rose-200 text-rose-900', badge: '3D' },
  { id: 'calories',     label: 'Nutrition & Calories', icon: FiZap,   emoji: '🥗', color: 'from-amber-500 to-orange-500', activeBg: 'bg-amber-50 border-amber-200 text-amber-900', badge: null },
  { id: 'diet',         label: 'AI Diet Planner', icon: FiHeart,       emoji: '🥑', color: 'from-emerald-500 to-teal-500', activeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900', badge: '7-Day' },
  { id: 'workout',      label: 'Workout & Training', icon: FiTrendingUp, emoji: '🏋️', color: 'from-purple-500 to-indigo-500', activeBg: 'bg-purple-50 border-purple-200 text-purple-900', badge: '3D' },
  { id: 'routine',      label: 'Daily Bio-Routine', icon: FiCalendar,  emoji: '⏳', color: 'from-cyan-500 to-blue-500',   activeBg: 'bg-cyan-50 border-cyan-200 text-cyan-900', badge: null },
  { id: 'chat',         label: 'HealthBot AI',   icon: FiMessageCircle, emoji: '🤖', color: 'from-fuchsia-500 to-pink-500', activeBg: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900', badge: 'GPT' },
  { id: 'appointments', label: 'Doctor Care',    icon: FiClipboard,   emoji: '🏥', color: 'from-sky-500 to-blue-600',    activeBg: 'bg-sky-50 border-sky-200 text-sky-900', badge: null },
  { id: 'habits',       label: 'Habits & Streaks', icon: FiCheckSquare, emoji: '🏆', color: 'from-emerald-600 to-teal-600', activeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900', badge: null },
]

export default function Sidebar({ activeSection, onNavigate }) {
  const { profile, consumedCalories, waterIntake } = useApp()

  return (
    <div className="w-72 h-full bg-white/95 backdrop-blur-xl border-r border-slate-200/90 flex flex-col shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-500 via-amber-500 to-rose-500 flex items-center justify-center text-2xl shadow-glow-orange text-white transform hover:rotate-6 transition-transform">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-display font-extrabold text-slate-900 text-lg tracking-tight">FitAI 3D</h1>
              <span className="text-[10px] font-bold bg-gradient-to-r from-orange-500 to-purple-600 text-white px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                PRO
              </span>
            </div>
            <p className="text-slate-500 text-xs font-medium">Futuristic Wellness Core</p>
          </div>
        </div>
      </div>

      {/* User Status Card */}
      <div className="mx-4 mt-4 p-3 rounded-2xl bg-gradient-to-br from-slate-50 to-orange-50/50 border border-orange-100/80 shadow-3d">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-orange-500 text-white text-xs font-bold flex items-center justify-center shadow-sm">
              {profile.name.charAt(0)}
            </div>
            <div>
              <p className="text-xs font-bold text-slate-800 leading-tight">{profile.name}</p>
              <p className="text-[10px] text-slate-500 capitalize">{profile.goal.replace('_', ' ')}</p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-orange-600 bg-orange-100/90 px-2 py-0.5 rounded-full">
            {profile.weight} kg
          </span>
        </div>

        {/* Quick Mini Biomarkers */}
        <div className="mt-2.5 pt-2 border-t border-slate-200/60 grid grid-cols-2 gap-2 text-center">
          <div className="bg-white/80 p-1.5 rounded-xl border border-slate-100">
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Calories</span>
            <span className="text-xs font-extrabold text-slate-800">{consumedCalories}</span>
            <span className="text-[9px] text-slate-400 font-medium"> / {profile.dailyCalorieTarget}</span>
          </div>
          <div className="bg-white/80 p-1.5 rounded-xl border border-slate-100">
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Hydration</span>
            <span className="text-xs font-extrabold text-sky-600">{waterIntake}</span>
            <span className="text-[9px] text-slate-400 font-medium"> ml</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-1">
        <div className="px-3 pt-1 pb-2 flex items-center justify-between">
          <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Navigation Core</p>
        </div>

        {navItems.map((item) => {
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group relative ${
                isActive
                  ? `${item.activeBg} font-bold shadow-sm border`
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent font-medium'
              }`}
            >
              <span className="text-base w-7 h-7 rounded-lg flex items-center justify-center bg-white shadow-3d flex-shrink-0 group-hover:scale-110 transition-transform">
                {item.emoji}
              </span>
              <span className="text-sm tracking-tight">{item.label}</span>

              {item.badge && (
                <span className="ml-auto text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-white/90 border border-slate-200 text-slate-600 shadow-sm">
                  {item.badge}
                </span>
              )}

              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-orange-500 to-amber-500" />
              )}
            </button>
          )
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/60">
        <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-3d text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            AI Diagnostics Engine
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">Clinical Support & Bio-Tracking</p>
        </div>
      </div>
    </div>
  )
}
