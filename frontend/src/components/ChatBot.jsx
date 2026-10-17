import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { FiSend, FiTrash2, FiShield, FiSliders, FiCheckCircle, FiCopy, FiAlertTriangle } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const sessionId = `session_${Date.now()}`

const quickPrompts = [
  '📊 Summarize my wellness progress today',
  '🥗 What should I eat for my remaining calories?',
  '💪 Best exercises to target chest & triceps?',
  '😴 How to optimize sleep for muscle recovery?',
  '💧 How much water should I drink during a workout?',
  '🏋️ When should I take creatine monohydrate?'
]

export default function ChatBot() {
  const { profile, consumedCalories, waterIntake } = useApp()

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: `👋 Hello **${profile.name}**! I'm **FitAI HealthBot**, your intelligent wellness and fitness companion.\n\nI can assist with:\n- Personalized workout plans & biomechanics\n- Calorie and macronutrient optimization\n- Evidence-based health concepts and recovery\n- Analyzing today's progress towards your **${profile.goal.replace('_', ' ')}** goal\n\nHow can I help you thrive today?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: ['Summarize my progress today', 'High protein snack ideas?', 'How to improve sleep?']
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [includeContext, setIncludeContext] = useState(true)
  const [copiedId, setCopiedId] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return

    const userMessage = {
      id: Date.now(),
      role: 'user',
      text: msg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const payload = {
        message: msg,
        sessionId,
        userContext: includeContext ? {
          name: profile.name,
          goal: profile.goal,
          targetCalories: profile.dailyCalorieTarget,
          consumedCalories,
          waterIntake,
          workoutFocus: 'Resistance Hypertrophy'
        } : null
      }

      const res = await axios.post('/api/chat/message', payload)
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: res.data.reply,
        isEmergency: res.data.isEmergency,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: res.data.suggestions || []
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: '⚠️ FitAI service connection hiccup. Please verify that your backend server is active and try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: []
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const clearChat = () => {
    setMessages([{
      id: Date.now(),
      role: 'assistant',
      text: "🔄 Chat session refreshed! How can I assist your health and fitness goals now?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: ['Calculate my target calories', 'Recommend a warm-up', 'Nutrition tips']
    }])
    axios.delete(`/api/chat/session/${sessionId}`).catch(() => {})
  }

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] space-y-4 animate-slide-up pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-purple-600 text-white flex items-center justify-center text-xl shadow-glow-purple">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-display font-extrabold text-slate-900">
                FitAI HealthBot
              </h2>
              <span className="text-[10px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full border border-purple-200">
                GPT-Powered
              </span>
            </div>
            <p className="text-slate-500 text-xs">Empathetic health, nutrition, and exercise intelligence</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Context Sync Toggle */}
          <button
            onClick={() => setIncludeContext(!includeContext)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
              includeContext
                ? 'bg-purple-50 text-purple-700 border-purple-200 shadow-sm'
                : 'bg-white text-slate-400 border-slate-200'
            }`}
            title="When active, AI knows today's calories and profile goals"
          >
            <FiSliders size={12} />
            <span>Profile Sync: {includeContext ? 'Active' : 'Off'}</span>
          </button>

          <button
            onClick={clearChat}
            className="btn-outline-glass px-3 py-1.5 text-xs flex items-center gap-1.5 text-slate-500 hover:text-rose-600"
          >
            <FiTrash2 size={13} /> Clear
          </button>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 flex-shrink-0">
        {quickPrompts.map((qp, i) => (
          <button
            key={i}
            onClick={() => sendMessage(qp.replace(/^[^\w\s]+/, '').trim())}
            className="px-3 py-1.5 rounded-xl bg-white text-slate-600 hover:text-slate-900 border border-slate-200 text-xs font-semibold whitespace-nowrap hover:bg-slate-50 transition-colors shadow-sm"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 p-4 rounded-3xl bg-slate-50/70 border border-slate-200/80 shadow-inner">
        {messages.map((m) => {
          const isUser = m.role === 'user'
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              <div className="flex items-center gap-2 px-1 text-[11px] font-semibold text-slate-400">
                <span>{isUser ? profile.name : 'FitAI Assistant'}</span>
                <span>•</span>
                <span>{m.time}</span>
              </div>

              <div
                className={`max-w-[85%] sm:max-w-xl p-4 rounded-2xl text-xs md:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-tr-sm shadow-md'
                    : m.isEmergency
                    ? 'bg-rose-50 border-2 border-rose-500 text-rose-950 rounded-tl-sm shadow-lg'
                    : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-sm shadow-sm'
                }`}
              >
                <div 
                  dangerouslySetInnerHTML={{ __html: formatText(m.text) }} 
                  className="space-y-1"
                />

                {/* Copy button */}
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-end">
                  <button
                    onClick={() => handleCopy(m.id, m.text)}
                    className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-1 font-semibold"
                  >
                    <FiCopy size={11} /> {copiedId === m.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Follow-up suggestions */}
              {m.suggestions && m.suggestions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {m.suggestions.map((sug, sIdx) => (
                    <button
                      key={sIdx}
                      onClick={() => sendMessage(sug)}
                      className="text-[11px] font-semibold bg-white text-purple-700 hover:text-purple-900 border border-purple-200 px-2.5 py-1 rounded-lg shadow-sm hover:bg-purple-50 transition-colors"
                    >
                      💬 {sug}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-white rounded-2xl border border-slate-200 text-xs text-slate-500 w-max shadow-sm animate-pulse">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
            FitAI HealthBot is generating customized guidance...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <div className="flex-shrink-0 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          placeholder="Ask HealthBot about workouts, nutrition, sleep, or symptoms..."
          className="input-futuristic flex-1 text-xs md:text-sm py-3"
        />
        <button
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          className="btn-vibrant-orange px-5 text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
        >
          <FiSend /> Send
        </button>
      </div>

      <div className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
        <FiShield size={11} className="text-orange-500" />
        <span>FitAI Coach provides evidence-based guidance. For medical diagnosis, consult a certified physician.</span>
      </div>
    </div>
  )
}
