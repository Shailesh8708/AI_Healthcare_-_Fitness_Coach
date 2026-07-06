import { useState, useEffect } from 'react'
import { FiArrowRight, FiHeart, FiZap, FiActivity, FiTrendingUp } from 'react-icons/fi'

const stats = [
  { label: 'Users Coached', target: 12500, suffix: '+', color: 'text-blue-400', bg: 'bg-blue-500/10', emoji: '👥' },
  { label: 'Calories Tracked', target: 2400000, suffix: '+', color: 'text-orange-400', bg: 'bg-orange-500/10', emoji: '🔥' },
  { label: 'Workouts Generated', target: 48000, suffix: '+', color: 'text-green-400', bg: 'bg-green-500/10', emoji: '🏋️' },
  { label: 'Diet Plans Created', target: 9800, suffix: '+', color: 'text-purple-400', bg: 'bg-purple-500/10', emoji: '🥗' },
]

const features = [
  { icon: '🩺', title: 'Symptom Analysis', desc: 'AI-powered health screening', color: 'from-red-500/20 to-red-600/10', border: 'border-red-500/30', nav: 'symptoms' },
  { icon: '🔥', title: 'Calorie Counter', desc: 'Track every meal in real-time', color: 'from-orange-500/20 to-orange-600/10', border: 'border-orange-500/30', nav: 'calories' },
  { icon: '🥗', title: 'Diet Planner', desc: '7-day personalized meal plans', color: 'from-green-500/20 to-green-600/10', border: 'border-green-500/30', nav: 'diet' },
  { icon: '🏋️', title: 'Workout Planner', desc: 'Expert exercise programming', color: 'from-purple-500/20 to-purple-600/10', border: 'border-purple-500/30', nav: 'workout' },
  { icon: '📅', title: 'Daily Routine', desc: 'Optimized daily schedules', color: 'from-cyan-500/20 to-cyan-600/10', border: 'border-cyan-500/30', nav: 'routine' },
  { icon: '🤖', title: 'HealthBot', desc: 'Conversational AI assistant', color: 'from-pink-500/20 to-pink-600/10', border: 'border-pink-500/30', nav: 'chat' },
]

function Counter({ target, suffix }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    const duration = 2000
    const steps = 60
    const increment = target / steps
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(current))
      }
    }, duration / steps)
    return () => clearInterval(timer)
  }, [target])

  const display = count >= 1000000
    ? (count / 1000000).toFixed(1) + 'M'
    : count >= 1000
    ? (count / 1000).toFixed(1) + 'K'
    : count.toLocaleString()

  return <span>{display}{suffix}</span>
}

export default function Hero({ onNavigate }) {
  return (
    <div className="space-y-8 animate-slide-up">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl p-8 md:p-12" style={{background: 'linear-gradient(135deg, rgba(59,130,246,0.15) 0%, rgba(139,92,246,0.15) 50%, rgba(34,197,94,0.1) 100%)', border: '1px solid rgba(59,130,246,0.2)'}}>
        {/* Background decorations */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-blue-500/10 border border-blue-500/30 text-blue-400 mb-6">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            AI-Powered Health & Fitness Coach — Live
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4">
            Your Personal{' '}
            <span className="gradient-text">AI Coach</span>{' '}
            <span className="text-3xl md:text-4xl">💪</span>
          </h1>

          <p className="text-slate-300 text-lg md:text-xl leading-relaxed mb-8 max-w-2xl">
            Track calories, get personalized workout plans, analyze symptoms, plan your perfect diet, 
            and chat with your AI health assistant — all in one beautiful app.
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => onNavigate('chat')}
              className="btn-primary text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg"
            >
              Chat with HealthBot 🤖 <FiArrowRight />
            </button>
            <button
              onClick={() => onNavigate('diet')}
              className="btn-green text-white font-semibold px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg"
            >
              Get Diet Plan 🥗 <FiArrowRight />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`glass rounded-2xl p-5 card-hover ${stat.bg} border border-white/5`}>
            <div className="text-2xl mb-2">{stat.emoji}</div>
            <div className={`text-2xl font-bold ${stat.color} mb-1`}>
              <Counter target={stat.target} suffix={stat.suffix} />
            </div>
            <div className="text-slate-400 text-xs font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Feature Cards */}
      <div>
        <h2 className="text-xl font-bold text-white mb-5">
          🚀 All Features
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feat) => (
            <button
              key={feat.nav}
              onClick={() => onNavigate(feat.nav)}
              className={`text-left p-5 rounded-2xl bg-gradient-to-br ${feat.color} border ${feat.border} card-hover group transition-all duration-200`}
            >
              <div className="text-3xl mb-3">{feat.icon}</div>
              <h3 className="font-bold text-white mb-1 group-hover:text-blue-300 transition-colors">
                {feat.title}
              </h3>
              <p className="text-slate-400 text-sm">{feat.desc}</p>
              <div className="mt-3 flex items-center gap-1 text-blue-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                Open <FiArrowRight size={12} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tips Row */}
      <div className="glass rounded-2xl p-6">
        <h3 className="font-bold text-white mb-4">💡 Today's Health Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { tip: 'Drink 8 glasses of water today 💧', color: 'text-cyan-400' },
            { tip: 'Take a 20-min walk after lunch 🚶', color: 'text-green-400' },
            { tip: 'Sleep 7-9 hours for optimal recovery 😴', color: 'text-purple-400' },
          ].map((t, i) => (
            <div key={i} className="glass-light rounded-xl p-4">
              <p className={`text-sm font-medium ${t.color}`}>{t.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
