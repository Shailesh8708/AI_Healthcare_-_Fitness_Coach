import { useState } from 'react'
import axios from 'axios'
import { FiAlertCircle, FiCheckCircle, FiX, FiPlus, FiSearch } from 'react-icons/fi'

const commonSymptoms = [
  'Headache', 'Fever', 'Cough', 'Fatigue', 'Nausea', 'Body Ache',
  'Sore Throat', 'Shortness of Breath', 'Dizziness', 'Chest Pain',
  'Stomach Pain', 'Vomiting', 'Runny Nose', 'Joint Pain', 'Back Pain'
]

export default function SymptomAnalyzer() {
  const [symptoms, setSymptoms] = useState([])
  const [input, setInput] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const addSymptom = (s) => {
    const trimmed = s.trim()
    if (trimmed && !symptoms.includes(trimmed)) {
      setSymptoms(prev => [...prev, trimmed])
    }
    setInput('')
  }

  const removeSymptom = (s) => setSymptoms(prev => prev.filter(x => x !== s))

  const analyze = async () => {
    if (symptoms.length === 0) { setError('Please add at least one symptom.'); return }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await axios.post('/api/symptoms/analyze', { symptoms })
      setResult(res.data)
    } catch {
      setError('Failed to analyze symptoms. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const severityConfig = {
    Mild: { class: 'badge-mild', emoji: '🟢', bg: 'bg-green-500/10 border-green-500/30', icon: FiCheckCircle },
    Moderate: { class: 'badge-moderate', emoji: '🟡', bg: 'bg-orange-500/10 border-orange-500/30', icon: FiAlertCircle },
    Severe: { class: 'badge-severe', emoji: '🔴', bg: 'bg-red-500/10 border-red-500/30 severity-severe', icon: FiAlertCircle }
  }

  const sc = result ? (severityConfig[result.severity] || severityConfig.Mild) : null

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            🩺 Symptom Analyzer
          </h2>
          <p className="text-slate-400 mt-1">Describe your symptoms and get AI-powered health guidance</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="glass rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-white">Add Your Symptoms</h3>

          {/* Text Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSymptom(input)}
              placeholder="Type a symptom and press Enter..."
              className="input-dark flex-1 px-4 py-2.5 rounded-xl text-sm"
            />
            <button onClick={() => addSymptom(input)} className="btn-primary text-white px-4 py-2.5 rounded-xl">
              <FiPlus size={18} />
            </button>
          </div>

          {/* Quick Add */}
          <div>
            <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">Quick Add</p>
            <div className="flex flex-wrap gap-2">
              {commonSymptoms.map(s => (
                <button
                  key={s}
                  onClick={() => addSymptom(s)}
                  disabled={symptoms.includes(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                    symptoms.includes(s)
                      ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50'
                      : 'bg-slate-800/70 text-slate-400 border border-slate-700 hover:border-blue-500/50 hover:text-blue-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Symptoms */}
          {symptoms.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wider">
                Selected ({symptoms.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {symptoms.map(s => (
                  <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/25 border border-blue-500/40 text-blue-300 rounded-lg text-sm">
                    {s}
                    <button onClick={() => removeSymptom(s)} className="hover:text-red-400 transition-colors">
                      <FiX size={13} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
              <FiAlertCircle size={16} /> {error}
            </div>
          )}

          <button
            onClick={analyze}
            disabled={loading || symptoms.length === 0}
            className="w-full btn-primary text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <><div className="spinner w-5 h-5" /> Analyzing...</>
            ) : (
              <><FiSearch size={18} /> Analyze Symptoms</>
            )}
          </button>
        </div>

        {/* Results Panel */}
        <div className="space-y-4">
          {loading && (
            <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center gap-4 min-h-64">
              <div className="spinner" />
              <p className="text-slate-400 text-sm">AI is analyzing your symptoms...</p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4 animate-slide-up">
              {/* Severity Badge */}
              <div className={`glass rounded-2xl p-5 border ${sc.bg}`}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-white text-lg">Assessment Result</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-bold ${sc.class}`}>
                    {sc.emoji} {result.severity}
                  </span>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{result.severityReason}</p>
              </div>

              {/* Possible Conditions */}
              <div className="glass rounded-2xl p-5">
                <h4 className="font-semibold text-white mb-3">🔍 Possible Conditions</h4>
                <div className="space-y-3">
                  {result.possibleConditions?.map((c, i) => (
                    <div key={i} className="glass-light rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-white text-sm">{c.name}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          c.likelihood === 'High' ? 'bg-red-500/20 text-red-400' :
                          c.likelihood === 'Medium' ? 'bg-orange-500/20 text-orange-400' :
                          'bg-green-500/20 text-green-400'
                        }`}>{c.likelihood}</span>
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{c.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Immediate Actions */}
              <div className="glass rounded-2xl p-5">
                <h4 className="font-semibold text-white mb-3">⚡ Immediate Actions</h4>
                <ul className="space-y-2">
                  {result.immediateActions?.map((action, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <FiCheckCircle size={15} className="text-green-400 mt-0.5 flex-shrink-0" />
                      {action}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Doctor Advisory */}
              <div className="glass rounded-2xl p-4 border border-yellow-500/20 bg-yellow-500/5">
                <p className="text-sm text-yellow-300 font-medium mb-1">🏥 When to See a Doctor</p>
                <p className="text-slate-400 text-xs leading-relaxed">{result.whenToSeeDoctor}</p>
              </div>

              {/* Disclaimer */}
              <div className="glass-light rounded-xl p-3">
                <p className="text-xs text-slate-500 leading-relaxed">{result.disclaimer}</p>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="glass rounded-2xl p-10 flex flex-col items-center justify-center gap-3 min-h-64 text-center">
              <span className="text-5xl">🩺</span>
              <p className="text-white font-medium">Add symptoms and click Analyze</p>
              <p className="text-slate-500 text-sm">AI will provide health insights and guidance</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
