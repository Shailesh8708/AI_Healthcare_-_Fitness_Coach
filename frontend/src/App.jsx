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
import { FiMenu, FiX } from 'react-icons/fi'

export default function App() {
  const [activeSection, setActiveSection] = useState('home')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderSection = () => {
    switch (activeSection) {
      case 'home':        return <Hero onNavigate={setActiveSection} />
      case 'symptoms':    return <SymptomAnalyzer />
      case 'calories':    return <CalorieTracker />
      case 'diet':        return <DietPlanner />
      case 'workout':     return <WorkoutPlanner />
      case 'routine':     return <RoutinePlanner />
      case 'chat':        return <ChatBot />
      case 'appointments': return <AppointmentManager />
      case 'habits':      return <HabitsDashboard />
      default:            return <Hero onNavigate={setActiveSection} />
    }
  }

  return (
    <div className="flex h-screen bg-navy-900 overflow-hidden animated-bg">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed md:relative z-30 h-full transition-transform duration-300 ${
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="glass border-b border-blue-900/30 px-4 py-3 flex items-center justify-between md:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-blue-400 hover:text-blue-300 p-2 rounded-lg hover:bg-blue-900/20"
          >
            {sidebarOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
          <span className="font-bold gradient-text text-lg">💪 FitAI Coach</span>
          <div className="w-10" />
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto animate-fade-in">
            {renderSection()}
          </div>
        </main>
      </div>
    </div>
  )
}
