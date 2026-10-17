import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Hero from './components/Hero'
import SymptomAnalyzer from './components/SymptomAnalyzer'
import CalorieTracker from './components/CalorieTracker'
import DietPlanner from './components/DietPlanner'
import WorkoutPlanner from './components/WorkoutPlanner'
import RoutinePlanner from './components/RoutinePlanner'
import ChatBot from './components/ChatBot'
import AppointmentManager from './components/AppointmentManager'
import HabitsDashboard from './components/HabitsDashboard'
import ErrorBoundary from './components/ErrorBoundary'
import { FiMenu, FiX, FiBell, FiZap } from 'react-icons/fi'
import { AppProvider, useApp } from './context/AppContext'

function MainContent({ activeSection, setActiveSection, sidebarOpen, setSidebarOpen }) {
  const { profile, consumedCalories, waterIntake } = useApp()

  const renderSection = () => {
    return (
      <ErrorBoundary key={activeSection}>
        {(() => {
          switch (activeSection) {
            case 'home':         return <Hero onNavigate={setActiveSection} />
            case 'symptoms':     return <SymptomAnalyzer />
            case 'calories':     return <CalorieTracker />
            case 'diet':         return <DietPlanner />
            case 'workout':      return <WorkoutPlanner />
            case 'routine':      return <RoutinePlanner />
            case 'chat':         return <ChatBot />
            case 'appointments': return <AppointmentManager />
            case 'habits':       return <HabitsDashboard />
            default:             return <Hero onNavigate={setActiveSection} />
          }
        })()}
      </ErrorBoundary>
    )
  }

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'home':         return 'Command Center'
      case 'symptoms':     return '3D Symptom Analysis'
      case 'calories':     return 'Nutrition & Calorie Counter'
      case 'diet':         return '7-Day AI Diet Planner'
      case 'workout':      return '3D Workout & Training'
      case 'routine':      return 'Daily Circadian Routine'
      case 'chat':         return 'HealthBot Assistant'
      case 'appointments': return 'Doctor Care & Directory'
      case 'habits':       return 'Habit Streaks & Wellness'
      default:             return 'Wellness Dashboard'
    }
  }

  return (
    <div className="flex h-screen futuristic-ambient-bg overflow-hidden text-slate-800">
      {/* Mobile Drawer Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <div className={`fixed md:relative z-40 h-full transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <Sidebar
          activeSection={activeSection}
          onNavigate={(section) => {
            setActiveSection(section)
            setSidebarOpen(false)
          }}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        <header className="glass-panel border-b border-slate-200/80 px-4 md:px-8 py-3.5 flex items-center justify-between z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-slate-600 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100 md:hidden"
              aria-label="Toggle Navigation"
            >
              {sidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
            <div>
              <h2 className="font-display font-extrabold text-slate-900 text-base md:text-lg tracking-tight">
                {getSectionTitle()}
              </h2>
            </div>
          </div>

          {/* Quick Biomarkers Header Widgets */}
          <div className="flex items-center gap-2 md:gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-800 text-xs font-bold">
              <span>🔥</span>
              <span>{consumedCalories} / {profile.dailyCalorieTarget} kcal</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-800 text-xs font-bold">
              <span>💧</span>
              <span>{waterIntake} ml</span>
            </div>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-orange-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                {profile.name.charAt(0)}
              </div>
              <span className="hidden md:block text-xs font-bold text-slate-700">
                {profile.name}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto animate-fade-in">
            {renderSection()}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <AppProvider>
      <MainContent
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
    </AppProvider>
  )
}
