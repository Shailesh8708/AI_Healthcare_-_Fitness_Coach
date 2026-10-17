import { useState, useMemo } from 'react'
import axios from 'axios'
import { 
  FiAlertTriangle, FiCheckCircle, FiX, FiPlus, FiSearch, 
  FiPrinter, FiClock, FiShield, FiHeart, FiActivity, FiTag
} from 'react-icons/fi'
import { useApp } from '../context/AppContext'

// Comprehensive Clinical Symptoms Database across All General Diseases & Systems
export const SYSTEM_CATEGORIES = [
  { id: 'all_common', label: '⭐ Top Common Symptoms', icon: '⭐' },
  { id: 'systemic', label: '🌡️ General & Infection', icon: '🌡️' },
  { id: 'head_neuro', label: '🧠 Head & Neurological', icon: '🧠' },
  { id: 'ent', label: '👁️ Eyes, Ears & Throat', icon: '👁️' },
  { id: 'respiratory', label: '🫁 Lungs & Breathing', icon: '🫁' },
  { id: 'cardio', label: '🫀 Heart & Circulation', icon: '🫀' },
  { id: 'digestive', label: '🥗 Stomach & Digestion', icon: '🥗' },
  { id: 'musculo', label: '🦴 Muscles & Joints', icon: '🦴' },
  { id: 'skin', label: '🩹 Skin & Allergies', icon: '🩹' },
  { id: 'urinary', label: '💧 Urinary & Renal', icon: '💧' },
  { id: 'mental_sleep', label: '😴 Sleep & Wellbeing', icon: '😴' }
]

export const SYMPTOMS_BY_SYSTEM = {
  all_common: [
    'Headache', 'Fever', 'Dry Cough', 'Fatigue / Lethargy', 'Sore Throat',
    'Shortness of Breath', 'Nausea', 'Body Aches', 'Runny / Stuffy Nose',
    'Stomach Pain', 'Diarrhea', 'Joint Pain', 'Back Pain', 'Acid Reflux / Heartburn',
    'Dizziness / Lightheadedness', 'Chills & Shivering', 'Loss of Appetite'
  ],
  systemic: [
    'High Fever (>101°F / 38.3°C)', 'Low-Grade Fever', 'Chills & Shivering', 'Night Sweats',
    'Extreme Fatigue / Exhaustion', 'Malaise / General Unwellness', 'Unexplained Weight Loss',
    'Dehydration & Parched Mouth', 'Swollen Lymph Nodes (Neck/Armpit)', 'Excessive Thirst',
    'Sudden Weakness', 'Cold Clammy Sweats'
  ],
  head_neuro: [
    'Tension Headache', 'Throbbing Migraine', 'Dizziness / Unsteadiness', 'Vertigo (Spinning Sensation)',
    'Lightheadedness / Feeling Faint', 'Brain Fog & Poor Concentration', 'Confusion / Disorientation',
    'Numbness or Tingling (Pins & Needles)', 'Facial Drooping / Asymmetry', 'Tremors / Shaky Hands',
    'Scalp Tenderness', 'Neck Stiffness (Difficulty Touching Chin to Chest)'
  ],
  ent: [
    'Sore Throat', 'Dry Scratchy Throat', 'Difficulty Swallowing (Dysphagia)', 'Runny Nose (Rhinorrhea)',
    'Nasal Congestion / Blocked Sinuses', 'Sinus Facial Pressure & Pain', 'Frequent Sneezing',
    'Loss of Smell (Anosmia)', 'Loss of Taste (Ageusia)', 'Earache / Sharp Ear Pain',
    'Ear Fullness / Clogged Sensation', 'Ringing in Ears (Tinnitus)', 'Eye Redness / Pink Eye',
    'Watery / Itchy Eyes', 'Blurred Vision', 'Light Sensitivity (Photophobia)', 'Hoarse Voice / Voice Loss'
  ],
  respiratory: [
    'Dry Persistent Cough', 'Productive Cough with Phlegm/Mucus', 'Shortness of Breath (Dyspnea)',
    'Wheezing / Whistling Breath', 'Chest Tightness', 'Rapid Shallow Breathing',
    'Pain When Inhaling Deeply', 'Post-Nasal Drip in Throat', 'Coughing Spells at Night'
  ],
  cardio: [
    'Chest Pain / Tight Squeezing Sensation', 'Radiating Pain to Left Arm / Jaw', 'Heart Palpitations / Flutters',
    'Rapid Heartbeat (Tachycardia)', 'Irregular Heart Rhythm', 'Swollen Ankles / Legs (Edema)',
    'Sudden Facial Flushing', 'Breathlessness When Lying Flat'
  ],
  digestive: [
    'Nausea', 'Vomiting', 'Stomach Cramping & Spasms', 'Diarrhea (Loose / Watery Stool)',
    'Constipation (Hard / Infrequent Stool)', 'Acid Reflux / Heartburn', 'Abdominal Bloating & Gas',
    'Loss of Appetite (Anorexia)', 'Indigestion (Dyspepsia)', 'Upper Abdominal Burning',
    'Difficulty Digesting Rich Meals', 'Excessive Belching', 'Blood in Stool or Dark Tarry Stool',
    'Yellowing of Skin or Eyes (Jaundice)'
  ],
  musculo: [
    'Generalized Muscle Aches (Myalgia)', 'Joint Pain / Stiffness', 'Joint Swelling & Warmth',
    'Morning Stiffness Lasting >30 min', 'Lower Back Pain (Lumbar)', 'Upper Back & Shoulder Tension',
    'Neck Pain & Reduced Mobility', 'Muscle Cramps / Spasms', 'Sciatica (Pain Shooting Down Leg)',
    'Knee Soreness & Clicking', 'Ankle Pain / Swelling'
  ],
  skin: [
    'Itchy Skin (Pruritus)', 'Red Skin Rash', 'Hives / Raised Welts (Urticaria)',
    'Dry, Flaking, or Peeling Skin', 'Red Bumps / Blisters', 'Pale or Ashy Complexion',
    'Easy Bruising without Major Injury', 'Skin Burning or Stinging Sensation', 'Excessive Sweating (Diaphoresis)'
  ],
  urinary: [
    'Burning or Painful Urination (Dysuria)', 'Frequent Need to Urinate', 'Sudden Urgent Need to Urinate',
    'Dark, Cloudy, or Strong-Smelling Urine', 'Difficulty Passing Urine', 'Lower Pelvic Ache or Pressure',
    'Flank / Lower Back Side Pain'
  ],
  mental_sleep: [
    'Acute Anxiety / Panic Sensations', 'Insomnia / Inability to Fall Asleep', 'Waking Up Frequently at Night',
    'Restlessness / Inability to Sit Still', 'Irritability & Low Stress Tolerance', 'Chronic Mental Exhaustion'
  ]
}

export default function SymptomAnalyzer() {
  const { profile, saveAssessment, symptomHistory } = useApp()

  const [activeCategory, setActiveCategory] = useState('all_common')
  const [symptoms, setSymptoms] = useState(['Headache'])
  const [customInput, setCustomInput] = useState('')
  const [duration, setDuration] = useState('2-3 days')
  const [severity, setSeverity] = useState(4)
  const [onset, setOnset] = useState('Gradual')
  const [medicalNotes, setMedicalNotes] = useState('')
  const [followUpAnswers, setFollowUpAnswers] = useState({})
  
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedSuccess, setSavedSuccess] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  // Add symptom (from predefined list or manually typed)
  const addSymptom = (s) => {
    const trimmed = (s || '').trim()
    if (trimmed && !symptoms.some(x => x.toLowerCase() === trimmed.toLowerCase())) {
      setSymptoms(prev => [...prev, trimmed])
    }
    setCustomInput('')
  }

  const removeSymptom = (s) => {
    setSymptoms(prev => prev.filter(x => x !== s))
  }

  // Filter symptoms in the active category by search term
  const categorySymptoms = SYMPTOMS_BY_SYSTEM[activeCategory] || []
  const filteredSymptoms = useMemo(() => {
    if (!customInput.trim()) return categorySymptoms
    const q = customInput.toLowerCase()
    // When typing, search across ALL categories for instant discovery
    const all = Object.values(SYMPTOMS_BY_SYSTEM).flat()
    const unique = [...new Set(all)]
    return unique.filter(s => s.toLowerCase().includes(q))
  }, [activeCategory, customInput, categorySymptoms])

  const analyze = async () => {
    if (symptoms.length === 0) {
      setError('Please select or type at least one symptom to analyze.')
      return
    }

    setLoading(true)
    setError('')
    setResult(null)
    setSavedSuccess(false)

    try {
      const selectedCategoryObj = SYSTEM_CATEGORIES.find(c => c.id === activeCategory)
      const payload = {
        symptoms,
        bodyRegion: selectedCategoryObj?.label || 'General Physiological Systems',
        duration,
        severity: Number(severity),
        onset,
        age: profile.age,
        medicalNotes,
        followUpAnswers
      }

      const res = await axios.post('/api/symptoms/analyze', payload)
      setResult(res.data)

      // Auto-save to shared intelligence if non-emergency
      if (!res.data.isEmergency) {
        saveAssessment({
          symptoms,
          bodyRegion: selectedCategoryObj?.label || 'General',
          severity: res.data.severity || 'Mild',
          summary: res.data.severityReason || 'Reported symptoms reviewed',
          whenToSeeDoctor: res.data.whenToSeeDoctor,
          specialist: res.data.doctorSpecialist
        })
        setSavedSuccess(true)
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete analysis. Please check connection.')
    } finally {
      setLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            Clinical Health-Risk Awareness & Decision Support
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Comprehensive Symptom Checker
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1 max-w-2xl">
            Select common illness symptoms by physiological system or type symptoms manually to receive evidence-conscious health-risk guidance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="btn-outline-glass px-4 py-2 text-xs flex items-center gap-1.5"
          >
            <FiClock /> {showHistory ? 'Hide Assessment Log' : `History (${symptomHistory.length})`}
          </button>
          {result && (
            <button
              onClick={handlePrint}
              className="btn-vibrant-orange px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <FiPrinter /> Print / Export Report
            </button>
          )}
        </div>
      </div>

      {/* Assessment History Drawer (if open) */}
      {showHistory && (
        <div className="glass-card rounded-2xl p-5 border border-slate-200 bg-white/95">
          <h3 className="font-display font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
            <FiClock className="text-orange-500" /> Previous Health Assessments
          </h3>
          {symptomHistory.length === 0 ? (
            <p className="text-xs text-slate-400">No previous assessments saved yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-56 overflow-y-auto">
              {symptomHistory.map((item) => (
                <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800">{item.bodyRegion} Focus</span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-600 truncate mb-1">
                    Symptoms: <span className="font-semibold">{item.symptoms.join(', ')}</span>
                  </p>
                  <p className="text-slate-500 text-[11px] line-clamp-2">{item.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. Main Interface: Left is Symptoms & Context, Right is Clinical Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Physiological Systems + Manual Typing + Clinical Context */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* A. Manual Symptom Search & Custom Input Bar */}
          <div className="glass-card rounded-3xl p-5 border border-slate-200 bg-white space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <FiSearch className="text-orange-500" /> Type Symptom Manually or Search
              </label>
              <span className="text-[11px] text-slate-400 font-medium">
                Type any custom symptom and press Enter
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && customInput.trim()) {
                    addSymptom(customInput)
                  }
                }}
                placeholder="Type symptom (e.g. sharp headache on left side, loss of appetite, chills)..."
                className="input-futuristic flex-1 text-xs font-medium"
              />
              <button 
                onClick={() => addSymptom(customInput)}
                disabled={!customInput.trim()}
                className="btn-vibrant-orange px-4 py-2 text-xs font-bold flex items-center gap-1 whitespace-nowrap shadow-sm disabled:opacity-50"
              >
                <FiPlus size={14} /> Add Symptom
              </button>
            </div>

            {/* If user typed a custom phrase that isn't exact match, offer 1-click add */}
            {customInput.trim() && (
              <div className="p-2.5 bg-orange-50/70 rounded-xl border border-orange-200/80 flex items-center justify-between gap-2 text-xs">
                <span className="text-orange-950 truncate">
                  Add <strong className="text-orange-700 font-bold">"{customInput.trim()}"</strong> as custom manual symptom?
                </span>
                <button
                  onClick={() => addSymptom(customInput)}
                  className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg text-[11px] transition-colors"
                >
                  + Add Now
                </button>
              </div>
            )}
          </div>

          {/* B. Active Selected Symptoms List */}
          <div className="glass-card rounded-3xl p-5 border border-slate-200 bg-white space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <FiCheckCircle className="text-emerald-500" /> Selected Symptoms to Check ({symptoms.length})
              </span>
              {symptoms.length > 0 && (
                <button 
                  onClick={() => setSymptoms([])}
                  className="text-[11px] text-rose-500 hover:text-rose-700 font-bold"
                >
                  Clear All
                </button>
              )}
            </div>

            {symptoms.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No symptoms added yet. Type a symptom above or click from the categories below.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {symptoms.map(s => (
                  <span 
                    key={s} 
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-300 text-orange-950 rounded-xl text-xs font-bold shadow-xs animate-slide-up"
                  >
                    <span>{s}</span>
                    <button 
                      onClick={() => removeSymptom(s)}
                      className="text-orange-400 hover:text-rose-600 transition-colors p-0.5"
                      title="Remove symptom"
                    >
                      <FiX size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* C. Simplified Body System & General Disease Category Selector */}
          <div className="glass-card rounded-3xl p-5 border border-slate-200 bg-white space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Physiological Systems & Disease Categories
                </span>
                <h3 className="font-display font-extrabold text-slate-900 text-sm">
                  Click Category to View Relevant Symptoms
                </h3>
              </div>
            </div>

            {/* Category Selector Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {SYSTEM_CATEGORIES.map(cat => {
                const isActive = activeCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-sm scale-102'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Quick-Select Symptoms Grid for Active Category */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold text-slate-500 block">
                Click any symptom to add or remove:
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto p-1">
                {filteredSymptoms.map(s => {
                  const isAdded = symptoms.some(x => x.toLowerCase() === s.toLowerCase())
                  return (
                    <button
                      key={s}
                      onClick={() => isAdded ? removeSymptom(s) : addSymptom(s)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isAdded
                          ? 'bg-rose-500 text-white shadow-sm scale-102 font-bold'
                          : 'bg-slate-50 text-slate-700 border border-slate-200/80 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-900'
                      }`}
                    >
                      <span>{isAdded ? '✓' : '+'}</span>
                      <span>{s}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* D. Clinical Context Inputs */}
          <div className="glass-card rounded-3xl p-5 border border-slate-200 bg-white space-y-4 shadow-sm">
            <span className="text-[11px] uppercase font-extrabold text-slate-400 tracking-wider block">
              Clinical Context & Severity Rating
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Duration of Symptoms</label>
                <select 
                  value={duration} 
                  onChange={e => setDuration(e.target.value)}
                  className="input-futuristic w-full text-xs font-semibold"
                >
                  <option value="Less than 24 hours">Less than 24 hours</option>
                  <option value="2-3 days">2-3 days</option>
                  <option value="1-2 weeks">1-2 weeks</option>
                  <option value="Over a month">Over a month</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Onset Pattern</label>
                <select 
                  value={onset} 
                  onChange={e => setOnset(e.target.value)}
                  className="input-futuristic w-full text-xs font-semibold"
                >
                  <option value="Gradual">Gradual (built up over days)</option>
                  <option value="Sudden / Acute">Sudden / Acute (started suddenly)</option>
                  <option value="Intermittent">Intermittent (comes and goes)</option>
                </select>
              </div>
            </div>

            {/* Severity Range Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-slate-700">Reported Discomfort Severity</span>
                <span className={`font-bold px-2.5 py-0.5 rounded-full text-[11px] ${
                  severity <= 3 ? 'bg-emerald-100 text-emerald-800' :
                  severity <= 7 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                }`}>
                  {severity} / 10 • {severity <= 3 ? 'Mild' : severity <= 7 ? 'Moderate' : 'Severe'}
                </span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="10" 
                value={severity} 
                onChange={e => setSeverity(Number(e.target.value))}
                className="w-full accent-orange-500 h-2 bg-slate-100 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>1 (Mild irritation)</span>
                <span>5 (Disrupts activities)</span>
                <span>10 (Severe debilitating)</span>
              </div>
            </div>

            {/* Optional Medical Notes */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Additional Observations / Medical Background (Optional)
              </label>
              <textarea
                value={medicalNotes}
                onChange={e => setMedicalNotes(e.target.value)}
                placeholder="E.g. took ibuprofen without relief, currently recovering from a cold, have history of asthma..."
                rows={2}
                className="input-futuristic w-full text-xs resize-none"
              />
            </div>

            {/* Analyze Button */}
            <button
              onClick={analyze}
              disabled={loading || symptoms.length === 0}
              className="w-full btn-vibrant-orange py-3.5 text-sm font-extrabold flex items-center justify-center gap-2 shadow-glow-orange disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Evaluating Symptoms Against Clinical Evidence...</span>
                </>
              ) : (
                <>
                  <FiActivity /> Analyze Selected Symptoms ({symptoms.length})
                </>
              )}
            </button>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-medium">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Structured Assessment, Conditions, Triage & Guidance */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Default Empty State when no analysis run yet */}
          {!result && !loading && (
            <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-orange-100 text-orange-600 flex items-center justify-center text-3xl shadow-sm">
                🩺
              </div>
              <h3 className="font-display font-extrabold text-slate-900 text-lg">
                Ready for Assessment
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                Type your symptoms or select them from the physiological categories on the left, then click <strong>Analyze Selected Symptoms</strong>.
              </p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs text-slate-600">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">What you will receive:</span>
                <p>• Structured potential explanations to discuss with a clinician</p>
                <p>• Urgency triage & when to seek urgent medical care</p>
                <p>• Target specialist recommendation & appointment prep</p>
                <p>• Self-care actions & precautions to avoid</p>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="glass-card rounded-3xl p-8 border border-slate-200 bg-white space-y-4 animate-pulse">
              <div className="h-6 bg-slate-200 rounded-xl w-3/4" />
              <div className="h-20 bg-slate-100 rounded-2xl" />
              <div className="h-28 bg-slate-100 rounded-2xl" />
              <div className="h-24 bg-slate-100 rounded-2xl" />
            </div>
          )}

          {/* RESULT CARD */}
          {result && (
            <div className="space-y-4 animate-slide-up">
              
              {/* Emergency Red-Flag Warning Banner (if emergency) */}
              {result.isEmergency ? (
                <div className="p-6 rounded-3xl bg-rose-600 text-white shadow-xl space-y-4 border-2 border-rose-400 animate-pulse">
                  <div className="flex items-center gap-3">
                    <FiAlertTriangle size={32} className="text-amber-300 shrink-0" />
                    <div>
                      <span className="text-[10px] uppercase font-extrabold tracking-widest text-rose-200 block">Critical Triage Notice</span>
                      <h3 className="text-xl font-display font-extrabold">{result.alertTitle || 'Immediate Medical Attention Recommended'}</h3>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-rose-100 font-medium">
                    {result.alertDescription}
                  </p>
                  <div className="p-3 bg-black/25 rounded-2xl space-y-1 text-xs">
                    <span className="font-extrabold text-amber-300 block mb-1">Immediate Actions:</span>
                    {result.immediateActions?.map((act, idx) => (
                      <p key={idx}>• {act}</p>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-rose-500/60">
                    <span>Emergency Hotline:</span>
                    <span className="px-3 py-1 bg-white text-rose-700 rounded-xl font-extrabold text-sm shadow-sm">
                      Call 911 / 112 / 999
                    </span>
                  </div>
                </div>
              ) : (
                /* Non-Emergency Structured Clinical Summary */
                <div className="glass-card rounded-3xl p-6 border border-slate-200 bg-white space-y-5 shadow-glass-elevated">
                  
                  {/* Top Severity Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">Assessment Result</span>
                      <h3 className="font-display font-extrabold text-slate-900 text-lg">
                        Structured Guidance Summary
                      </h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      result.severity === 'Severe' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                      result.severity === 'Moderate' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                      'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {result.severity || 'Mild'} Urgency
                    </span>
                  </div>

                  {savedSuccess && (
                    <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
                      <FiCheckCircle size={14} className="text-emerald-600" />
                      Saved to your personal health assessment history.
                    </div>
                  )}

                  {/* Summary Narrative */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-medium">
                    {result.severityReason}
                  </div>

                  {/* Potential Explanations to Discuss */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-800 block">
                      Potential Explanations to Discuss with Clinician:
                    </span>
                    <div className="space-y-2">
                      {result.possibleConditions?.map((cond, idx) => (
                        <div key={idx} className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-900 text-xs">{cond.name}</span>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {cond.likelihood} Match
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-relaxed">{cond.description}</p>
                          {cond.commonSigns?.length > 0 && (
                            <p className="text-[10px] text-slate-400 font-medium">
                              Typical signs: {cond.commonSigns.join(', ')}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* When to See a Doctor */}
                  {result.whenToSeeDoctor && (
                    <div className="p-3.5 bg-orange-50/70 rounded-2xl border border-orange-200 text-xs space-y-1">
                      <span className="font-bold text-orange-950 flex items-center gap-1.5">
                        <FiAlertTriangle className="text-orange-600" size={13} /> When to Seek Medical Evaluation:
                      </span>
                      <p className="text-orange-900 text-[11px] leading-relaxed">
                        {result.whenToSeeDoctor}
                      </p>
                    </div>
                  )}

                  {/* Specialist & Appointment Prep */}
                  <div className="p-3.5 bg-purple-50/70 rounded-2xl border border-purple-200 text-xs flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-purple-700 block">Recommended Specialist</span>
                      <span className="font-extrabold text-purple-950">{result.doctorSpecialist || 'General Practitioner'}</span>
                    </div>
                    <span className="px-3 py-1 bg-white text-purple-800 border border-purple-200 font-bold rounded-xl text-[11px]">
                      Doctor Care Ready
                    </span>
                  </div>

                  {/* Immediate Self-Care Actions */}
                  {result.immediateActions?.length > 0 && (
                    <div className="space-y-1.5 text-xs">
                      <span className="font-bold text-slate-800 block">Recommended Home Care Measures:</span>
                      <ul className="space-y-1 text-slate-600 text-[11px]">
                        {result.immediateActions.map((act, idx) => (
                          <li key={idx} className="flex items-start gap-1.5">
                            <span className="text-emerald-500 font-bold">✓</span>
                            <span>{act}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Disclaimer */}
                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[10px] text-slate-400 leading-relaxed italic">
                      {result.disclaimer || 'This assessment provides general health information and does not substitute for medical evaluation. If symptoms worsen, contact a healthcare professional.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
