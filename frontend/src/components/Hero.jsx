import { useState } from 'react'
import { FiArrowRight, FiActivity, FiZap, FiCalendar, FiMessageCircle, FiHeart, FiTrendingUp, FiPlus, FiCheckCircle, FiShield, FiClock, FiSliders } from 'react-icons/fi'
import { useApp } from '../context/AppContext'
import BioEnergyHoloScan from './3d/BioEnergyHoloScan'
import { calculateBMI, calculateBMR, calculateTDEE } from '../utils/calculations'

export default function Hero({ onNavigate }) {
  const { profile, setProfile, consumedCalories, consumedProtein, consumedCarbs, consumedFats, waterIntake, addWater, habits, routine, appointments } = useApp()
  const [showCalculatorModal, setShowCalculatorModal] = useState(false)
  const [dateFilter, setDateFilter] = useState('today')

  // Calculator inputs
  const [calcWeight, setCalcWeight] = useState(profile.weight || 74)
  const [calcHeight, setCalcHeight] = useState(profile.height || 178)
  const [calcAge, setCalcAge] = useState(profile.age || 28)
  const [calcGender, setCalcGender] = useState(profile.gender || 'male')
  const [calcActivity, setCalcActivity] = useState(profile.activityLevel || 'moderately active')

  // Real-time calculations
  const bmiInfo = calculateBMI(calcWeight, calcHeight)
  const bmrValue = calculateBMR(calcWeight, calcHeight, calcAge, calcGender)
  const tdeeValue = calculateTDEE(bmrValue, calcActivity)

  // Habits completed
  const completedHabitsCount = habits.filter(h => h.completed).length
  const habitPercentage = Math.round((completedHabitsCount / (habits.length || 1)) * 100)

  // Calorie percentage
  const calPercentage = Math.min(100, Math.round((consumedCalories / (profile.dailyCalorieTarget || 2000)) * 100))
  const remainingCalories = (profile.dailyCalorieTarget || 2000) - consumedCalories

  // Water percentage
  const waterPercentage = Math.min(100, Math.round((waterIntake / (profile.waterTarget || 3000)) * 100))

  // Next upcoming routine item
  const nextRoutineItem = routine.find(r => !r.completed) || routine[0]

  // Upcoming appointment
  const upcomingAppointment = appointments.find(a => a.status === 'confirmed' || a.status === 'pending_confirmation')

  const handleSaveMetrics = () => {
    setProfile(prev => ({
      ...prev,
      weight: Number(calcWeight),
      height: Number(calcHeight),
      age: Number(calcAge),
      gender: calcGender,
      activityLevel: calcActivity,
      dailyCalorieTarget: tdeeValue
    }))
    setShowCalculatorModal(false)
  }

  const moduleCards = [
    { id: 'symptoms', title: '3D Symptom Check', desc: 'Interactive anatomical triage & emergency screening', emoji: '🩺', gradient: 'from-rose-500 to-coral', shadow: 'shadow-glow-coral', nav: 'symptoms', tag: '3D Anatomical' },
    { id: 'calories', title: 'Calorie & Macro Tracker', desc: 'Real-time nutritional logging with AI meal estimation', emoji: '🥗', gradient: 'from-amber-500 to-orange-500', shadow: 'shadow-glow-orange', nav: 'calories', tag: 'AI Vision' },
    { id: 'diet', title: '7-Day AI Diet Planner', desc: 'Precision meal planning, macro targets & shopping list', emoji: '🥑', gradient: 'from-emerald-500 to-teal-500', shadow: 'shadow-glow-mint', nav: 'diet', tag: 'Smart Grocery' },
    { id: 'workout', title: '3D Workout & Training', desc: 'Biomechanical exercise guide & live session tracker', emoji: '🏋️', gradient: 'from-purple-500 to-indigo-600', shadow: 'shadow-glow-purple', nav: 'workout', tag: 'Live Mode' },
    { id: 'routine', title: 'Bio-Sync Daily Routine', desc: 'Chronobiology timeline & scheduled wellness triggers', emoji: '⏳', gradient: 'from-cyan-500 to-blue-500', shadow: 'shadow-glass', nav: 'routine', tag: 'Automated' },
    { id: 'chat', title: 'FitAI HealthBot Assistant', desc: 'Context-aware health coach powered by OpenAI', emoji: '🤖', gradient: 'from-fuchsia-500 to-pink-500', shadow: 'shadow-glass', nav: 'chat', tag: 'Contextual' },
  ]

  return (
    <div className="space-y-7 animate-slide-up pb-12">
      {/* 1. Hero 3D Interactive Banner */}
      <div className="relative overflow-hidden rounded-3xl p-6 md:p-10 bg-gradient-to-br from-white via-orange-50/40 to-purple-50/30 border border-slate-200/80 shadow-glass-elevated">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Text & Actions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold bg-orange-100/90 text-orange-800 border border-orange-200/80 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Futuristic 3D Health Platform • Active</span>
            </div>

            <h1 className="text-3xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Welcome back, <br className="hidden md:block" />
              <span className="gradient-text-orange">{profile.name}</span> ✨
            </h1>

            <p className="text-slate-600 text-sm md:text-base leading-relaxed max-w-xl">
              Your digital health companion combines real-time 3D biomechanics, AI symptom analysis, 
              precision macro tracking, and personalized coaching to elevate your vitality.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => onNavigate('workout')}
                className="btn-vibrant-orange px-5 py-3 text-sm flex items-center gap-2"
              >
                Start Today's Workout <FiArrowRight />
              </button>
              <button
                onClick={() => onNavigate('calories')}
                className="btn-outline-glass px-5 py-3 text-sm flex items-center gap-2"
              >
                Log Meal & Water <FiZap className="text-amber-500" />
              </button>
              <button
                onClick={() => setShowCalculatorModal(true)}
                className="btn-outline-glass px-4 py-3 text-sm flex items-center gap-2 text-slate-700"
              >
                <FiSliders className="text-purple-500" /> Health Calculators
              </button>
            </div>
          </div>

          {/* Right: Energetic Holographic Body Scan Animation */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[440px]">
              <BioEnergyHoloScan />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Live Command Center Biomarkers Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Calories Card */}
        <div className="glass-card rounded-2xl p-5 border-l-4 border-l-orange-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Caloric Target</span>
            <span className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm">
              🔥
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-extrabold text-slate-900">{consumedCalories}</span>
            <span className="text-xs font-semibold text-slate-400">/ {profile.dailyCalorieTarget} kcal</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-orange-500 to-amber-500 h-2 rounded-full transition-all duration-700" 
              style={{ width: `${calPercentage}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-slate-500 mt-2">
            {remainingCalories > 0 ? `${remainingCalories} kcal remaining today` : 'Daily calorie goal reached!'}
          </p>
        </div>

        {/* Hydration Card */}
        <div className="glass-card rounded-2xl p-5 border-l-4 border-l-sky-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Hydration Core</span>
            <button 
              onClick={() => addWater(250)}
              className="px-2 py-1 bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors"
              title="Quick log 250ml"
            >
              <FiPlus size={12} /> 250ml
            </button>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-extrabold text-slate-900">{waterIntake}</span>
            <span className="text-xs font-semibold text-slate-400">/ {profile.waterTarget} ml</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-sky-400 to-blue-500 h-2 rounded-full transition-all duration-700" 
              style={{ width: `${waterPercentage}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-slate-500 mt-2">
            {waterPercentage >= 100 ? 'Hydration benchmark achieved 💧' : `${profile.waterTarget - waterIntake} ml to target`}
          </p>
        </div>

        {/* Habits Consistency */}
        <div className="glass-card rounded-2xl p-5 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Habit Streaks</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-sm">
              🏆
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-display font-extrabold text-slate-900">{completedHabitsCount}</span>
            <span className="text-xs font-semibold text-slate-400">/ {habits.length} completed</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-emerald-400 to-teal-500 h-2 rounded-full transition-all duration-700" 
              style={{ width: `${habitPercentage}%` }}
            />
          </div>
          <p className="text-[11px] font-semibold text-slate-500 mt-2">
            {habitPercentage}% daily consistency rate
          </p>
        </div>

        {/* Next Routine / Appointment Alert */}
        <div className="glass-card rounded-2xl p-5 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Next Scheduled Focus</span>
            <span className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
              ⏰
            </span>
          </div>
          <div className="text-sm font-extrabold text-slate-800 truncate">
            {nextRoutineItem ? nextRoutineItem.activity : 'All routine tasks complete!'}
          </div>
          <div className="text-xs font-semibold text-purple-600 mt-1 flex items-center gap-1">
            <FiClock size={12} /> {nextRoutineItem ? nextRoutineItem.time : 'Evening winddown'}
          </div>
          <p className="text-[11px] text-slate-400 mt-2 truncate">
            {upcomingAppointment ? `Dr: ${upcomingAppointment.doctorName}` : 'Routine timeline synced'}
          </p>
        </div>
      </div>

      {/* 3. Futuristic All Features Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-display font-extrabold text-slate-900">
              Wellness Command Centers
            </h2>
            <p className="text-xs md:text-sm text-slate-500">Access full-stack AI health modules and 3D guidance systems</p>
          </div>
          <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-full border border-orange-200">
            6 Connected Modules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {moduleCards.map((feat) => (
            <button
              key={feat.id}
              onClick={() => onNavigate(feat.nav)}
              className="text-left p-6 rounded-2xl bg-white border border-slate-200/80 shadow-glass hover:shadow-glass-hover hover:border-orange-300 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl shadow-3d group-hover:scale-110 transition-transform">
                    {feat.emoji}
                  </div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {feat.tag}
                  </span>
                </div>
                <h3 className="font-display font-bold text-slate-900 text-lg mb-1.5 group-hover:text-orange-600 transition-colors">
                  {feat.title}
                </h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  {feat.desc}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-orange-600 group-hover:text-orange-700">
                <span>Launch Center</span>
                <FiArrowRight className="transform group-hover:translate-x-1.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 4. Health Calculators Modal */}
      {showCalculatorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🧬</span>
                <h3 className="font-display font-bold text-slate-900 text-lg">Biometric Health Calculators</h3>
              </div>
              <button 
                onClick={() => setShowCalculatorModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    value={calcWeight}
                    onChange={(e) => setCalcWeight(e.target.value)}
                    className="input-futuristic w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Height (cm)</label>
                  <input
                    type="number"
                    value={calcHeight}
                    onChange={(e) => setCalcHeight(e.target.value)}
                    className="input-futuristic w-full"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Age</label>
                  <input
                    type="number"
                    value={calcAge}
                    onChange={(e) => setCalcAge(e.target.value)}
                    className="input-futuristic w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Gender</label>
                  <select
                    value={calcGender}
                    onChange={(e) => setCalcGender(e.target.value)}
                    className="input-futuristic w-full"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Activity</label>
                  <select
                    value={calcActivity}
                    onChange={(e) => setCalcActivity(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  >
                    <option value="sedentary">Sedentary</option>
                    <option value="lightly active">Lightly Active</option>
                    <option value="moderately active">Moderate</option>
                    <option value="very active">Very Active</option>
                  </select>
                </div>
              </div>

              {/* Calculated Outputs */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 grid grid-cols-3 gap-3 text-center">
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">BMI Score</span>
                  <span className="text-xl font-display font-extrabold text-slate-900">{bmiInfo.bmi}</span>
                  <span className="text-[10px] font-bold block" style={{ color: bmiInfo.color }}>
                    {bmiInfo.category}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Basal BMR</span>
                  <span className="text-xl font-display font-extrabold text-slate-900">{bmrValue}</span>
                  <span className="text-[10px] text-slate-500 font-medium block">kcal / day</span>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block">TDEE Target</span>
                  <span className="text-xl font-display font-extrabold text-orange-600">{tdeeValue}</span>
                  <span className="text-[10px] text-slate-500 font-medium block">maintenance kcal</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowCalculatorModal(false)}
                className="btn-outline-glass px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveMetrics}
                className="btn-vibrant-orange px-5 py-2 text-xs"
              >
                Apply to My Wellness Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
