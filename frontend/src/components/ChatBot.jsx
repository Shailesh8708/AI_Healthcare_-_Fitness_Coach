import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { FiSend, FiTrash2 } from 'react-icons/fi'

const sessionId = `session_${Date.now()}`

const quickPrompts = [
  '💪 Best exercises for muscle gain?',
  '🥗 What should I eat before workout?',
  '😴 How to improve sleep quality?',
  '🔥 How to lose belly fat fast?',
  '💊 Do I need protein supplements?',
  '🏃 How much cardio per week?',
]

export default function ChatBot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: "👋 Hi! I'm **HealthBot**, your AI health & fitness assistant! I can help you with:\n\n💪 Workout advice & exercise tips\n🥗 Nutrition & diet guidance\n🩺 General health questions\n😴 Sleep & recovery tips\n\nWhat would you like to know today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: ['Tell me about muscle gain', 'Best diet for weight loss', 'How to stay consistent?']
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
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
      const res = await axios.post('/api/chat/message', { message: msg, sessionId })
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: res.data.reply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: res.data.suggestions || []
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        text: '⚠️ Sorry, I encountered an issue. Please check if the backend server is running and try again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestions: []
      }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([{
      id: Date.now(),
      role: 'assistant',
      text: "🔄 Chat cleared! How can I help you today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestions: ['Best exercises for beginners?', 'Healthy meal ideas?']
    }])
    axios.delete(`/api/chat/session/${sessionId}`).catch(() => {})
  }

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="flex flex-col h-full space-y-4 animate-slide-up" style={{ minHeight: '70vh' }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">🤖 HealthBot</h2>
          <p className="text-slate-400 mt-1">Your AI health & fitness conversation partner</p>
        </div>
        <button onClick={clearChat} className="flex items-center gap-2 text-sm text-slate-400 hover:text-red-400 px-3 py-2 rounded-xl glass-light border border-slate-700 transition-colors">
          <FiTrash2 size={14} /> Clear Chat
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-2 flex-wrap">
        {quickPrompts.map((p, i) => (
          <button key={i} onClick={() => sendMessage(p)} className="text-xs px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 text-blue-300 rounded-full hover:bg-blue-500/20 transition-colors">
            {p}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass rounded-2xl p-4 overflow-y-auto" style={{ minHeight: '400px', maxHeight: '500px' }}>
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md lg:max-w-lg ${msg.role === 'user' ? '' : 'w-full'}`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs">🤖</div>
                    <span className="text-xs text-slate-500">HealthBot · {msg.time}</span>
                  </div>
                )}
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'chat-user text-white'
                    : 'chat-bot text-slate-200'
                }`}
                  dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
                />
                {msg.role === 'user' && (
                  <p className="text-right text-xs text-slate-500 mt-1">{msg.time}</p>
                )}
                {msg.role === 'assistant' && msg.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {msg.suggestions.map((s, i) => (
                      <button key={i} onClick={() => sendMessage(s)} className="text-xs px-3 py-1.5 bg-slate-800/70 border border-slate-600 text-slate-300 rounded-full hover:border-blue-500/50 hover:text-blue-300 transition-all">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs flex-shrink-0">🤖</div>
                <div className="chat-bot px-4 py-3 rounded-2xl flex items-center gap-1">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="glass rounded-2xl p-4">
        <div className="flex gap-3 items-end">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder="Ask me anything about health, fitness, diet..."
            rows={2}
            className="input-dark flex-1 px-4 py-3 rounded-xl text-sm resize-none"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="btn-primary text-white p-3 rounded-xl flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiSend size={18} />
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-2">Press Enter to send, Shift+Enter for new line</p>
      </div>
    </div>
  )
}
