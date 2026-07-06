import { useState } from 'react'
import { FiPlus, FiTrash2, FiEdit3, FiCheck, FiX, FiCalendar } from 'react-icons/fi'
import useLocalStorage from '../hooks/useLocalStorage'

const specialties = ['General Physician', 'Cardiologist', 'Dermatologist', 'Orthopedic', 'Neurologist', 'Dentist', 'Ophthalmologist', 'Nutritionist', 'Psychiatrist', 'Physiotherapist']

const statusOptions = [
  { value: 'upcoming', label: 'Upcoming', color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { value: 'completed', label: 'Completed', color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
]

const emptyForm = { doctorName: '', specialty: 'General Physician', date: '', time: '', reason: '', notes: '', status: 'upcoming' }

export default function AppointmentManager() {
  const [appointments, setAppointments] = useLocalStorage('appointments', [])
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [filter, setFilter] = useState('all')

  const save = () => {
    if (!form.doctorName || !form.date) return
    if (editId) {
      setAppointments(prev => prev.map(a => a.id === editId ? { ...form, id: editId } : a))
      setEditId(null)
    } else {
      setAppointments(prev => [...prev, { ...form, id: Date.now() }])
    }
    setForm(emptyForm)
    setShowForm(false)
  }

  const deleteApt = (id) => setAppointments(prev => prev.filter(a => a.id !== id))
  const editApt = (a) => { setForm(a); setEditId(a.id); setShowForm(true) }
  const cancelEdit = () => { setForm(emptyForm); setEditId(null); setShowForm(false) }

  const filtered = filter === 'all' ? appointments : appointments.filter(a => a.status === filter)
  const sorted = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date))

  const getStatusStyle = (status) => statusOptions.find(s => s.value === status)?.color || statusOptions[0].color

  const upcoming = appointments.filter(a => a.status === 'upcoming').length
  const isToday = (dateStr) => {
    const today = new Date().toISOString().split('T')[0]
    return dateStr === today
  }
  const isPast = (dateStr) => new Date(dateStr) < new Date(new Date().toDateString())

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">📋 Appointment Manager</h2>
          <p className="text-slate-400 mt-1">Track and manage your medical appointments</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditId(null); setForm(emptyForm) }}
          className="btn-primary text-white font-medium px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm"
        >
          <FiPlus size={16} /> Add Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total', value: appointments.length, color: 'text-white', bg: 'bg-slate-700/30' },
          { label: 'Upcoming', value: upcoming, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
          { label: 'Completed', value: appointments.filter(a => a.status === 'completed').length, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
        ].map(s => (
          <div key={s.label} className={`glass rounded-2xl p-4 text-center border ${s.bg}`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-slate-400 text-xs mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="glass rounded-2xl p-6 border border-blue-500/20 animate-slide-up">
          <h3 className="font-semibold text-white mb-5">{editId ? '✏️ Edit Appointment' : '➕ New Appointment'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Doctor Name *</label>
              <input type="text" value={form.doctorName} onChange={e => setForm(p => ({ ...p, doctorName: e.target.value }))} placeholder="Dr. Smith" className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Specialty</label>
              <select value={form.specialty} onChange={e => setForm(p => ({ ...p, specialty: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Date *</label>
              <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Time</label>
              <input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Reason for Visit</label>
              <input type="text" value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} placeholder="Annual checkup, follow-up..." className="input-dark w-full px-3 py-2.5 rounded-xl text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Status</label>
              <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm">
                {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-slate-400 font-medium mb-1.5 block">Notes</label>
              <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Any additional notes, medications to bring..." rows={2} className="input-dark w-full px-3 py-2.5 rounded-xl text-sm resize-none" />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={save} disabled={!form.doctorName || !form.date} className="btn-primary text-white font-medium px-6 py-2.5 rounded-xl flex items-center gap-2 text-sm disabled:opacity-50">
              <FiCheck size={15} /> {editId ? 'Save Changes' : 'Add Appointment'}
            </button>
            <button onClick={cancelEdit} className="px-6 py-2.5 rounded-xl text-slate-400 hover:text-white border border-slate-700 hover:border-slate-500 text-sm transition-colors flex items-center gap-2">
              <FiX size={15} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'upcoming', 'completed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-xl text-sm font-medium border capitalize transition-all ${filter === f ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' : 'border-slate-700 text-slate-400 hover:text-white bg-slate-800/50'}`}>
            {f} {f === 'all' ? `(${appointments.length})` : `(${appointments.filter(a => a.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Appointment List */}
      <div className="space-y-3">
        {sorted.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <span className="text-5xl block mb-3">📋</span>
            <p className="text-white font-medium mb-1">No appointments found</p>
            <p className="text-slate-500 text-sm">Click "Add Appointment" to schedule your first one</p>
          </div>
        ) : (
          sorted.map(apt => {
            const today = isToday(apt.date)
            const past = isPast(apt.date) && apt.status === 'upcoming'
            return (
              <div key={apt.id} className={`glass rounded-2xl p-5 border transition-all card-hover ${today ? 'border-blue-500/40 bg-blue-500/5' : past ? 'border-yellow-500/20 opacity-80' : 'border-slate-700/50'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 glass-light rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🏥</div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h4 className="font-bold text-white">{apt.doctorName}</h4>
                        {today && <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-medium">Today!</span>}
                        {past && <span className="text-xs bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded-full font-medium">Overdue</span>}
                      </div>
                      <p className="text-slate-400 text-sm">{apt.specialty}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><FiCalendar size={11} /> {apt.date}</span>
                        {apt.time && <span>🕐 {apt.time}</span>}
                        {apt.reason && <span>📌 {apt.reason}</span>}
                      </div>
                      {apt.notes && <p className="text-xs text-slate-500 mt-1 italic">"{apt.notes}"</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border capitalize ${getStatusStyle(apt.status)}`}>{apt.status}</span>
                    <button onClick={() => editApt(apt)} className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all">
                      <FiEdit3 size={14} />
                    </button>
                    <button onClick={() => deleteApt(apt.id)} className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
