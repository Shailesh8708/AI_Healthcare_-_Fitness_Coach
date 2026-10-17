import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext(null)

const INITIAL_PROFILE = {
  name: 'Alex Rivera',
  age: 28,
  gender: 'male',
  weight: 74, // kg
  height: 178, // cm
  goal: 'muscle_gain', // muscle_gain, weight_loss, maintenance, stamina
  activityLevel: 'moderately active',
  dietPreference: 'balanced', // balanced, vegetarian, vegan, keto, pescatarian
  allergies: ['Shellfish'],
  dailyCalorieTarget: 2450,
  waterTarget: 3000, // ml
  sleepTarget: 8, // hours
}

const INITIAL_HABITS = [
  { id: 'h1', title: 'Hydration Target (3L)', category: 'hydration', target: 3000, current: 2250, unit: 'ml', streak: 6, completed: false, icon: '💧' },
  { id: 'h2', title: '10,000 Daily Steps', category: 'fitness', target: 10000, current: 8420, unit: 'steps', streak: 4, completed: false, icon: '🚶' },
  { id: 'h3', title: 'Resistance Workout', category: 'fitness', target: 1, current: 1, unit: 'session', streak: 5, completed: true, icon: '🏋️' },
  { id: 'h4', title: 'Morning Mindfulness', category: 'wellness', target: 10, current: 10, unit: 'min', streak: 12, completed: true, icon: '🧘' },
  { id: 'h5', title: 'Sleep 8 Hours', category: 'sleep', target: 8, current: 7.5, unit: 'hrs', streak: 3, completed: false, icon: '😴' },
  { id: 'h6', title: 'Omega-3 & Vitamin D', category: 'medication', target: 1, current: 1, unit: 'dose', streak: 14, completed: true, icon: '💊' },
]

const INITIAL_ROUTINE = [
  { id: 'r1', time: '06:30 AM', activity: 'Hydrate & Morning Sunlight', duration: '15 min', category: 'morning', completed: true, note: '500ml water with electrolyte pinch' },
  { id: 'r2', time: '07:00 AM', activity: 'High Protein Breakfast', duration: '30 min', category: 'nutrition', completed: true, note: 'Oatmeal, 3 egg whites, blueberries' },
  { id: 'r3', time: '08:00 AM', activity: 'Deep Work & Cognitive Focus', duration: '3.5 hrs', category: 'work', completed: true, note: 'Pomodoro intervals with posture checks' },
  { id: 'r4', time: '12:30 PM', activity: 'Balanced Energy Lunch', duration: '40 min', category: 'nutrition', completed: true, note: 'Grilled chicken breast with quinoa and greens' },
  { id: 'r5', time: '05:00 PM', activity: 'Hypertrophy Training Session', duration: '60 min', category: 'workout', completed: false, note: 'Upper chest & triceps focus' },
  { id: 'r6', time: '07:30 PM', activity: 'Nutrient Dense Dinner', duration: '45 min', category: 'nutrition', completed: false, note: 'Steamed salmon & sweet potato' },
  { id: 'r7', time: '09:30 PM', activity: 'Digital Sunset & Reading', duration: '30 min', category: 'wellness', completed: false, note: 'Dim lights, avoid blue light' },
  { id: 'r8', time: '10:30 PM', activity: 'Restful Sleep Window', duration: '8 hrs', category: 'sleep', completed: false, note: 'Targeting deep recovery cycle' },
]

const INITIAL_MEALS = [
  {
    id: 'm1',
    category: 'Breakfast',
    name: 'Protein Oatmeal & Berries Bowl',
    calories: 420,
    protein: 34,
    carbs: 52,
    fats: 8,
    fiber: 7,
    sodium: 140,
    time: '07:15 AM'
  },
  {
    id: 'm2',
    category: 'Lunch',
    name: 'Herb Grilled Chicken Quinoa Bowl',
    calories: 610,
    protein: 48,
    carbs: 65,
    fats: 16,
    fiber: 9,
    sodium: 420,
    time: '12:45 PM'
  },
  {
    id: 'm3',
    category: 'Snack',
    name: 'Greek Yogurt & Almond Crunch',
    calories: 220,
    protein: 20,
    carbs: 14,
    fats: 9,
    fiber: 3,
    sodium: 85,
    time: '04:00 PM'
  }
]

const INITIAL_DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Evelyn Vance, MD',
    specialization: 'Sports Medicine & Orthopedics',
    clinicName: 'Apex Performance Clinic',
    phone: '+1 (555) 234-8901',
    email: 'dr.vance@apexhealth.org',
    address: '450 Wellness Blvd, Suite 300, Metro City',
    rating: 4.9,
    experience: '14 years',
    notes: 'Specializes in joint biomechanics and functional rehabilitation.'
  },
  {
    id: 'doc-2',
    name: 'Dr. Marcus Sterling, MD',
    specialization: 'Internal Medicine & Cardiology',
    clinicName: 'Metropolitan Health Center',
    phone: '+1 (555) 872-3104',
    email: 'm.sterling@metrohealth.org',
    address: '120 Horizon Ave, Floor 4, Metro City',
    rating: 4.8,
    experience: '18 years',
    notes: 'Expert in preventive cardiovascular wellness and metabolic health.'
  },
  {
    id: 'doc-3',
    name: 'Dr. Sarah Lin, ND',
    specialization: 'Clinical Nutrition & Metabolic Wellness',
    clinicName: 'Vitality Integrative Health',
    phone: '+1 (555) 491-7623',
    email: 'sarah.lin@vitalityclinic.com',
    address: '88 Green Park Way, Suite 12B, Metro City',
    rating: 4.9,
    experience: '11 years',
    notes: 'Personalized gut microbiome balance and micro-nutrient optimization.'
  }
]

export function AppProvider({ children }) {
  // 1. User Profile
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_profile')
      return saved ? JSON.parse(saved) : INITIAL_PROFILE
    } catch {
      return INITIAL_PROFILE
    }
  })

  // 2. Nutrition Log
  const [meals, setMeals] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_meals')
      return saved ? JSON.parse(saved) : INITIAL_MEALS
    } catch {
      return INITIAL_MEALS
    }
  })

  const [waterIntake, setWaterIntake] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_water')
      return saved ? Number(saved) : 2250
    } catch {
      return 2250
    }
  })

  // 3. Habits
  const [habits, setHabits] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_habits')
      return saved ? JSON.parse(saved) : INITIAL_HABITS
    } catch {
      return INITIAL_HABITS
    }
  })

  // 4. Daily Routine
  const [routine, setRoutine] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_routine')
      return saved ? JSON.parse(saved) : INITIAL_ROUTINE
    } catch {
      return INITIAL_ROUTINE
    }
  })

  // 5. Active Diet Plan
  const [activeDietPlan, setActiveDietPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_diet_plan')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // 6. Active Workout Plan
  const [activeWorkoutPlan, setActiveWorkoutPlan] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_workout_plan')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // 7. Workout History
  const [workoutHistory, setWorkoutHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_workout_history')
      return saved ? JSON.parse(saved) : [
        { id: 'w-1', title: 'Chest & Tricep Power', duration: 48, caloriesBurned: 390, date: new Date(Date.now() - 86400000).toISOString(), exercisesCount: 5 }
      ]
    } catch {
      return []
    }
  })

  // 8. Doctors Directory & Appointments
  const [doctors, setDoctors] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_doctors')
      return saved ? JSON.parse(saved) : INITIAL_DOCTORS
    } catch {
      return INITIAL_DOCTORS
    }
  })

  const [appointments, setAppointments] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_appointments')
      return saved ? JSON.parse(saved) : [
        {
          id: 'APT-EX-101',
          patientName: 'Alex Rivera',
          doctorName: 'Dr. Evelyn Vance, MD',
          specialization: 'Sports Medicine & Orthopedics',
          clinicName: 'Apex Performance Clinic',
          doctorPhone: '+1 (555) 234-8901',
          doctorEmail: 'dr.vance@apexhealth.org',
          date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          time: '10:30 AM',
          type: 'in-person',
          reason: 'Routine physical alignment & knee mobility evaluation',
          status: 'confirmed',
          createdAt: new Date().toISOString()
        }
      ]
    } catch {
      return []
    }
  })

  // 9. Symptom History
  const [symptomHistory, setSymptomHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('fitai_symptom_history')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // 10. Notifications
  const [notificationsEnabled, setNotificationsEnabled] = useState(false)

  // Sync to local storage
  useEffect(() => { localStorage.setItem('fitai_profile', JSON.stringify(profile)) }, [profile])
  useEffect(() => { localStorage.setItem('fitai_meals', JSON.stringify(meals)) }, [meals])
  useEffect(() => { localStorage.setItem('fitai_water', waterIntake.toString()) }, [waterIntake])
  useEffect(() => { localStorage.setItem('fitai_habits', JSON.stringify(habits)) }, [habits])
  useEffect(() => { localStorage.setItem('fitai_routine', JSON.stringify(routine)) }, [routine])
  useEffect(() => { localStorage.setItem('fitai_diet_plan', JSON.stringify(activeDietPlan)) }, [activeDietPlan])
  useEffect(() => { localStorage.setItem('fitai_workout_plan', JSON.stringify(activeWorkoutPlan)) }, [activeWorkoutPlan])
  useEffect(() => { localStorage.setItem('fitai_workout_history', JSON.stringify(workoutHistory)) }, [workoutHistory])
  useEffect(() => { localStorage.setItem('fitai_doctors', JSON.stringify(doctors)) }, [doctors])
  useEffect(() => { localStorage.setItem('fitai_appointments', JSON.stringify(appointments)) }, [appointments])
  useEffect(() => { localStorage.setItem('fitai_symptom_history', JSON.stringify(symptomHistory)) }, [symptomHistory])

  // Calculated nutrition totals
  const consumedCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0)
  const consumedProtein = meals.reduce((acc, m) => acc + (m.protein || 0), 0)
  const consumedCarbs = meals.reduce((acc, m) => acc + (m.carbs || 0), 0)
  const consumedFats = meals.reduce((acc, m) => acc + (m.fats || 0), 0)
  const consumedFiber = meals.reduce((acc, m) => acc + (m.fiber || 0), 0)

  // Meal functions
  const addMeal = (meal) => {
    const newMeal = {
      ...meal,
      id: 'meal-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      time: meal.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMeals(prev => [newMeal, ...prev])
  }

  const deleteMeal = (mealId) => {
    setMeals(prev => prev.filter(m => m.id !== mealId))
  }

  const addWater = (amount = 250) => {
    setWaterIntake(prev => {
      const next = prev + amount
      // Update hydration habit too
      setHabits(currentHabits => currentHabits.map(h => {
        if (h.category === 'hydration') {
          const updatedCurrent = next
          return {
            ...h,
            current: updatedCurrent,
            completed: updatedCurrent >= h.target
          }
        }
        return h
      }))
      return next
    })
  }

  // Habit toggling
  const toggleHabit = (habitId) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const nextState = !h.completed
        return {
          ...h,
          completed: nextState,
          streak: nextState ? h.streak + 1 : Math.max(0, h.streak - 1)
        }
      }
      return h
    }))
  }

  // Routine toggling
  const toggleRoutineItem = (routineId) => {
    setRoutine(prev => prev.map(r => r.id === routineId ? { ...r, completed: !r.completed } : r))
  }

  const addRoutineItem = (item) => {
    setRoutine(prev => [...prev, { ...item, id: 'r-' + Date.now(), completed: false }])
  }

  // Doctor functions
  const saveDoctor = (doctor) => {
    if (doctor.id) {
      setDoctors(prev => prev.map(d => d.id === doctor.id ? doctor : d))
    } else {
      setDoctors(prev => [...prev, { ...doctor, id: 'doc-' + Date.now() }])
    }
  }

  const deleteDoctor = (doctorId) => {
    setDoctors(prev => prev.filter(d => d.id !== doctorId))
  }

  // Appointment functions
  const addAppointment = (appointment) => {
    setAppointments(prev => [appointment, ...prev])
  }

  const updateAppointmentStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  // Workout Session Logging
  const logCompletedWorkout = (session) => {
    const newSession = {
      ...session,
      id: 'ws-' + Date.now(),
      date: new Date().toISOString()
    }
    setWorkoutHistory(prev => [newSession, ...prev])

    // Also update habits
    setHabits(prev => prev.map(h => {
      if (h.category === 'fitness' && h.title.includes('Workout')) {
        return { ...h, completed: true, streak: h.streak + 1 }
      }
      return h
    }))
  }

  // Symptom Assessment Saving
  const saveAssessment = (assessment) => {
    const record = {
      ...assessment,
      id: 'sym-' + Date.now(),
      date: new Date().toISOString()
    }
    setSymptomHistory(prev => [record, ...prev])
  }

  // Browser Notification helper
  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setNotificationsEnabled(true)
        new Notification('FitAI Notification System Active', {
          body: 'You will receive reminders for hydration, workouts, and wellness routines.',
          icon: '/favicon.ico'
        })
        return true
      }
    }
    return false
  }

  const value = {
    profile,
    setProfile,
    meals,
    addMeal,
    deleteMeal,
    waterIntake,
    addWater,
    consumedCalories,
    consumedProtein,
    consumedCarbs,
    consumedFats,
    consumedFiber,
    habits,
    toggleHabit,
    routine,
    setRoutine,
    toggleRoutineItem,
    addRoutineItem,
    activeDietPlan,
    setActiveDietPlan,
    activeWorkoutPlan,
    setActiveWorkoutPlan,
    workoutHistory,
    logCompletedWorkout,
    doctors,
    saveDoctor,
    deleteDoctor,
    appointments,
    addAppointment,
    updateAppointmentStatus,
    symptomHistory,
    saveAssessment,
    notificationsEnabled,
    requestNotificationPermission
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}

