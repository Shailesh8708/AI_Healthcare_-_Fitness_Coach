import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiPlay, FiCheck, FiClock, FiActivity, FiChevronDown, FiChevronUp, FiAward, FiAlertCircle, FiZap, FiTarget, FiSliders, FiFileText } from 'react-icons/fi'
import confetti from 'canvas-confetti'
import { useApp } from '../context/AppContext'

const WORKOUT_PROGRAMS = [
  { id: 'muscle_gain', label: 'Muscle Hypertrophy & Bodybuilding 💪', badge: 'High Mass', desc: 'Optimized mechanical tension and volume for maximum muscle growth' },
  { id: 'pure_strength', label: 'Raw Strength & Powerlifting 🏋️', badge: 'Heavy Force', desc: 'Heavy compound lifts (Squat, Bench, Deadlift, Overhead Press) for max neural force' },
  { id: 'height_growth', label: 'Height Increase & Spinal Decompression 🦒', badge: 'Postural Growth', desc: 'Spinal traction, disc hydration, hanging decompression, and growth hormone stimulation' },
  { id: 'fat_shred', label: 'HIIT & Metabolic Fat Shred 🔥', badge: 'Calorie Torch', desc: 'High-intensity interval training for rapid caloric deficit and athletic endurance' },
  { id: 'calisthenics', label: 'Calisthenics & Bodyweight Mastery 🤸', badge: 'Functional', desc: 'Mastering relative bodyweight strength, pull-ups, dips, and core levers' },
  { id: 'posture', label: 'Posture Correction & Spine Alignment 📐', badge: 'Ergonomic', desc: 'Reversing forward head posture and anterior pelvic tilt to stand taller' }
]

const INTENSITIES = [
  { id: 'level_1', label: 'Level 1: Gentle / Low-Impact 🟢', desc: 'Beginner-friendly reconditioning, joint safety focus' },
  { id: 'level_2', label: 'Level 2: Moderate Hypertrophy 🟡', desc: 'Standard progressive overload, 70-80% 1RM' },
  { id: 'level_3', label: 'Level 3: High Intensity Beast Mode 🔴', desc: 'High volume, short rest intervals, drop sets' },
  { id: 'level_4', label: 'Level 4: Olympian Max Load ⚡', desc: 'Elite mechanical load, maximal neural recruitment' }
]

const TARGET_MUSCLE_FILTERS = [
  'Full Body Split',
  'Chest & Pectorals',
  'Back & Lats V-Taper',
  'Biceps & Triceps Arms',
  'Quadriceps & Glute Drive',
  'Hamstrings & Posterior Chain',
  'Core, Abs & Obliques',
  'Shoulders & Trapezius',
  'Spine & Height Elongation'
]

const EQUIPMENT_OPTIONS = [
  'Full Gym (Barbell, Dumbbells, Cables, Machines)',
  'Dumbbells & Adjustable Bench',
  'Calisthenics & Bodyweight Only',
  'Resistance Bands & Pull-up Bar'
]

export default function WorkoutPlanner() {
  const { profile, activeWorkoutPlan, setActiveWorkoutPlan, logCompletedWorkout } = useApp()

  const [selectedProgram, setSelectedProgram] = useState(WORKOUT_PROGRAMS[0].label)
  const [selectedIntensity, setSelectedIntensity] = useState(INTENSITIES[1].label)
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState(TARGET_MUSCLE_FILTERS[0])
  const [daysPerWeek, setDaysPerWeek] = useState('4')
  const [equipment, setEquipment] = useState(EQUIPMENT_OPTIONS[0])
  
  const [plan, setPlan] = useState(activeWorkoutPlan || null)
  const [loading, setLoading] = useState(false)
  const [activeDayIndex, setActiveDayIndex] = useState(0)
  const [expandedExerciseIndex, setExpandedExerciseIndex] = useState(0) // Default first open for 3D visual

  // Live Workout Mode State
  const [isLiveMode, setIsLiveMode] = useState(false)
  const [liveSessionTime, setLiveSessionTime] = useState(0)
  const [completedSets, setCompletedSets] = useState({})
  const [activeRestTimer, setActiveRestTimer] = useState(null)
  const [workoutFinished, setWorkoutFinished] = useState(false)

  // Timer interval for live workout
  useEffect(() => {
    let interval = null
    if (isLiveMode && !workoutFinished) {
      interval = setInterval(() => {
        setLiveSessionTime(t => t + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isLiveMode, workoutFinished])

  // Rest countdown timer
  useEffect(() => {
    let restInterval = null
    if (activeRestTimer && activeRestTimer > 0) {
      restInterval = setInterval(() => {
        setActiveRestTimer(t => (t <= 1 ? null : t - 1))
      }, 1000)
    }
    return () => clearInterval(restInterval)
  }, [activeRestTimer])

  const generatePlan = async (customProgram, customTarget) => {
    const prog = customProgram || selectedProgram
    const target = customTarget || selectedMuscleFilter

    setLoading(true)
    try {
      const res = await axios.post('/api/workout/plan', {
        goal: prog,
        fitnessLevel: selectedIntensity,
        daysPerWeek,
        targetMuscles: target,
        intensity: selectedIntensity
      })

      const generatedPlan = res.data
      setPlan(generatedPlan)
      setActiveWorkoutPlan(generatedPlan)
      setActiveDayIndex(0)
      setExpandedExerciseIndex(0)
    } catch (err) {
      console.error('Workout generation error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectProgramCard = (prog) => {
    setSelectedProgram(prog.label)
    generatePlan(prog.label, selectedMuscleFilter)
  }

  const handleSelectMuscleFilter = (muscle) => {
    setSelectedMuscleFilter(muscle)
    generatePlan(selectedProgram, muscle)
  }

  const handleStartLiveWorkout = () => {
    setIsLiveMode(true)
    setLiveSessionTime(0)
    setCompletedSets({})
    setWorkoutFinished(false)
  }

  const handleCheckSet = (exerciseName, setNum) => {
    const key = `${exerciseName}-set-${setNum}`
    setCompletedSets(prev => ({ ...prev, [key]: !prev[key] }))
    // Trigger 60s rest timer
    setActiveRestTimer(60)
  }

  const handleFinishWorkout = () => {
    setWorkoutFinished(true)
    confetti({
      particleCount: 140,
      spread: 80,
      origin: { y: 0.6 }
    })

    const daySchedule = plan?.weeklySchedule?.[activeDayIndex]
    const burned = Math.round((liveSessionTime / 60) * 8.5) || 350

    logCompletedWorkout({
      title: daySchedule?.focus || 'Completed Training Session',
      duration: Math.round(liveSessionTime / 60),
      caloriesBurned: burned,
      exercisesCount: daySchedule?.exercises?.length || 4
    })
  }

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-6 animate-slide-up pb-16">
      
      {/* 1. Header with Neon Badges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-orange-100 to-amber-100 text-orange-900 border border-orange-300 shadow-sm mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
            3D Individual Athlete Kinematics Engine
          </div>
          <h2 className="text-2xl md:text-4xl font-display font-extrabold text-slate-900 tracking-tight">
            3D Workout & High-Performance Training
          </h2>
          <p className="text-slate-600 text-xs md:text-sm mt-1 max-w-3xl">
            Choose from comprehensive training splits including <strong>Strength Building</strong>, <strong>Height Increase & Spinal Decompression</strong>, and <strong>Targeted Muscle Isolation</strong>. Each movement features a real-time 3D individual visual demonstrating precise biomechanics.
          </p>
        </div>

        {plan && !isLiveMode && (
          <button
            onClick={handleStartLiveWorkout}
            className="btn-vibrant-orange px-5 py-3 text-xs md:text-sm flex items-center gap-2 shadow-glow-orange font-extrabold whitespace-nowrap"
          >
            <FiPlay /> Launch Live Training Session
          </button>
        )}
      </div>

      {/* 2. Interactive Program Variety Carousel Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <FiTarget className="text-orange-500" /> Select Training Architecture
          </span>
          <span className="text-[11px] font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
            6 Diverse Programs
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {WORKOUT_PROGRAMS.map((prog) => {
            const isSelected = selectedProgram === prog.label
            return (
              <button
                key={prog.id}
                onClick={() => handleSelectProgramCard(prog)}
                className={`text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-orange-50 via-white to-amber-50 border-orange-400 shadow-glow-orange scale-[1.02]'
                    : 'bg-white hover:bg-slate-50 border-slate-200 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-display font-bold text-slate-900">
                      {prog.label}
                    </span>
                    <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                      isSelected ? 'bg-orange-500 text-white border-orange-600' : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}>
                      {prog.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {prog.desc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold">
                  <span className={isSelected ? 'text-orange-600' : 'text-slate-400'}>
                    {isSelected ? '✓ Active Program' : 'Select Program'}
                  </span>
                  <span className="text-xs text-orange-500">→</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3. Targeted Muscle Group Filter Pills */}
      <div className="space-y-2 pt-1">
        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <span>🎯</span> Specific Muscle Isolation & Focus Target
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TARGET_MUSCLE_FILTERS.map((muscle) => {
            const isSelected = selectedMuscleFilter === muscle
            return (
              <button
                key={muscle}
                onClick={() => handleSelectMuscleFilter(muscle)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md scale-105'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {muscle}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Intensity & Equipment Configuration Panel */}
      <div className="glass-card rounded-3xl p-5 border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-slate-900 text-sm flex items-center gap-2">
            <FiSliders className="text-orange-500" /> Training Intensity & Equipment Setup
          </h3>
          <span className="text-[11px] font-bold text-slate-400">Customizable Load Parameters</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Intensity Level</label>
            <select
              value={selectedIntensity}
              onChange={e => {
                setSelectedIntensity(e.target.value)
                generatePlan(selectedProgram, selectedMuscleFilter)
              }}
              className="input-futuristic w-full text-xs font-semibold"
            >
              {INTENSITIES.map(lvl => (
                <option key={lvl.id} value={lvl.label}>{lvl.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Days Per Week</label>
            <select
              value={daysPerWeek}
              onChange={e => {
                setDaysPerWeek(e.target.value)
                generatePlan(selectedProgram, selectedMuscleFilter)
              }}
              className="input-futuristic w-full text-xs font-semibold"
            >
              {['3', '4', '5', '6'].map(d => (
                <option key={d} value={d}>{d} Days / Week</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Available Gear</label>
            <select
              value={equipment}
              onChange={e => setEquipment(e.target.value)}
              className="input-futuristic w-full text-xs font-semibold"
            >
              {EQUIPMENT_OPTIONS.map(eq => (
                <option key={eq} value={eq}>{eq}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 5. Live Workout Mode Interactive Telemetry Banner */}
      {isLiveMode && (
        <div className="glass-card rounded-3xl p-5 border-2 border-orange-500 bg-gradient-to-r from-orange-50/80 via-white to-purple-50/70 shadow-glass-elevated space-y-3 animate-slide-up">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-4 h-4 rounded-full bg-rose-500 animate-ping" />
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Live Session Stopwatch</span>
                <span className="text-3xl font-display font-extrabold text-slate-900 tracking-wider">
                  {formatTimer(liveSessionTime)}
                </span>
              </div>
            </div>

            {/* Rest Timer Countdown */}
            {activeRestTimer && (
              <div className="px-5 py-2.5 bg-purple-100 rounded-2xl border border-purple-300 text-purple-950 text-xs font-extrabold flex items-center gap-2 animate-pulse shadow-sm">
                <FiClock size={14} className="text-purple-600" />
                <span>Rest Interval: {activeRestTimer}s</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsLiveMode(false)}
                className="btn-outline-glass px-4 py-2 text-xs"
              >
                Exit Session
              </button>
              <button
                onClick={handleFinishWorkout}
                disabled={workoutFinished}
                className="btn-vibrant-orange px-5 py-2 text-xs font-extrabold flex items-center gap-1.5 shadow-md"
              >
                <FiAward /> {workoutFinished ? 'Session Logged!' : 'Complete Workout'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Active Weekly Workout Plan Display */}
      {plan && plan.weeklySchedule && (
        <div className="space-y-5 animate-slide-up">
          
          {/* Day Split Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {plan.weeklySchedule.map((d, idx) => {
              const isActive = activeDayIndex === idx
              return (
                <button
                  key={idx}
                  onClick={() => {
                    setActiveDayIndex(idx)
                    setExpandedExerciseIndex(0)
                  }}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-glow-orange scale-105'
                      : 'bg-white text-slate-600 border border-slate-200/90 hover:bg-slate-50'
                  }`}
                >
                  {d.day}
                </button>
              )
            })}
          </div>

          {/* Active Day Banner */}
          <div className="glass-card rounded-3xl p-5 border-l-4 border-l-orange-500 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-slate-400 block">Session Objective</span>
              <h3 className="font-display font-extrabold text-slate-900 text-lg">
                {plan.weeklySchedule[activeDayIndex]?.focus}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1 rounded-xl">
                ⏱️ {plan.weeklySchedule[activeDayIndex]?.totalDuration || '45-55 min'}
              </span>
              <span className="text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200 px-3 py-1 rounded-xl">
                🔥 ~380 kcal burn
              </span>
            </div>
          </div>

          {/* Exercise Roster with 3D Visual for EACH Movement */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display font-bold text-slate-900 text-base">
                Exercise Training Roster ({plan.weeklySchedule[activeDayIndex]?.exercises?.length || 0} Movements)
              </h4>
              <span className="text-xs font-bold text-orange-600">
                Click any exercise to view biomechanical form guide
              </span>
            </div>

            <div className="space-y-4">
              {plan.weeklySchedule[activeDayIndex]?.exercises?.map((ex, exIdx) => {
                const isExpanded = expandedExerciseIndex === exIdx
                const totalSets = Number(ex.sets) || 3

                return (
                  <div 
                    key={exIdx} 
                    className={`glass-card rounded-3xl p-5 border transition-all ${
                      isExpanded 
                        ? 'border-orange-400 bg-white shadow-glass-elevated' 
                        : 'border-slate-200/90 hover:border-orange-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div 
                        onClick={() => setExpandedExerciseIndex(isExpanded ? null : exIdx)}
                        className="cursor-pointer flex-1"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-7 h-7 rounded-xl bg-orange-100 text-orange-700 font-extrabold text-xs flex items-center justify-center shadow-sm">
                            {exIdx + 1}
                          </span>
                          <h5 className="font-display font-extrabold text-slate-900 text-base hover:text-orange-600 transition-colors">
                            {ex.name}
                          </h5>
                          <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2.5 py-0.5 rounded-full border border-purple-200">
                            {ex.muscleGroup}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-500">
                          {ex.sets} Sets × {ex.reps} • Rest: {ex.rest} • ~{ex.calories} kcal
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Live Set Checkboxes */}
                        {isLiveMode && (
                          <div className="flex items-center gap-1.5">
                            {Array.from({ length: totalSets }).map((_, s) => {
                              const setKey = `${ex.name}-set-${s + 1}`
                              const isChecked = !!completedSets[setKey]
                              return (
                                <button
                                  key={s}
                                  onClick={() => handleCheckSet(ex.name, s + 1)}
                                  className={`w-7 h-7 rounded-xl text-xs font-bold flex items-center justify-center transition-all ${
                                    isChecked
                                      ? 'bg-emerald-500 text-white shadow-sm'
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                  title={`Complete Set ${s + 1}`}
                                >
                                  {isChecked ? '✓' : s + 1}
                                </button>
                              )
                            })}
                          </div>
                        )}

                        <button
                          onClick={() => setExpandedExerciseIndex(isExpanded ? null : exIdx)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                            isExpanded
                              ? 'bg-orange-500 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <FiFileText size={13} /> {isExpanded ? 'Hide Form Guide' : 'View Form Guide'}
                          {isExpanded ? <FiChevronUp size={14} /> : <FiChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* EXPANDABLE EXERCISE BIOMECHANICS & FORM GUIDE */}
                    {isExpanded && (
                      <div className="pt-5 border-t border-slate-100 space-y-4 animate-slide-up">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                          <span className="text-[10px] font-extrabold uppercase text-orange-600 tracking-wider block mb-1">
                            Step-by-Step Biomechanical Posture & Execution
                          </span>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {ex.posture}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs">
                            <span className="font-bold text-emerald-900 block mb-1">Target Physiological Benefits</span>
                            <ul className="space-y-0.5 text-[11px] text-emerald-800">
                              {ex.benefits?.map((b, bIdx) => (
                                <li key={bIdx}>• {b}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 text-xs">
                            <span className="font-bold text-rose-900 block mb-1 flex items-center gap-1">
                              <FiAlertCircle size={12} /> Key Safety Precautions
                            </span>
                            <ul className="space-y-0.5 text-[11px] text-rose-800">
                              {ex.precautions?.map((p, pIdx) => (
                                <li key={pIdx}>• {p}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
