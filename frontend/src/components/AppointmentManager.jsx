import { useState } from 'react'
import axios from 'axios'
import { FiPlus, FiTrash2, FiEdit3, FiPhone, FiMail, FiCalendar, FiClock, FiMapPin, FiCheckCircle, FiDownload, FiUserPlus } from 'react-icons/fi'
import { useApp } from '../context/AppContext'

const SPECIALTIES = [
  'General Physician', 'Sports Medicine & Orthopedics', 'Cardiology & Internal Medicine',
  'Clinical Nutrition & Metabolism', 'Dermatology', 'Neurology', 'Physiotherapy', 'Psychiatry'
]

export default function AppointmentManager() {
  const { profile, doctors, saveDoctor, deleteDoctor, appointments, addAppointment, updateAppointmentStatus } = useApp()

  const [activeTab, setActiveTab] = useState('appointments') // 'appointments' | 'doctors'
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showDoctorModal, setShowDoctorModal] = useState(false)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingNotice, setBookingNotice] = useState(null)

  // Booking Form State
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?.id || '')
  const [bookingDate, setBookingDate] = useState(new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0])
  const [bookingTime, setBookingTime] = useState('10:00 AM')
  const [bookingType, setBookingType] = useState('in-person')
  const [bookingReason, setBookingReason] = useState('')
  const [bookingNotes, setBookingNotes] = useState('')

  // Doctor Form State
  const [docName, setDocName] = useState('')
  const [docSpecialty, setDocSpecialty] = useState(SPECIALTIES[0])
  const [docClinic, setDocClinic] = useState('')
  const [docPhone, setDocPhone] = useState('')
  const [docEmail, setDocEmail] = useState('')
  const [docAddress, setDocAddress] = useState('')
  const [docNotes, setDocNotes] = useState('')

  const handleCreateAppointment = async (e) => {
    e.preventDefault()
    const doc = doctors.find(d => d.id === selectedDoctorId) || doctors[0]
    if (!doc) return

    setBookingLoading(true)
    setBookingNotice(null)

    try {
      const payload = {
        patientName: profile.name,
        patientEmail: 'alex.rivera@wellnessmail.com',
        patientPhone: '+1 (555) 309-8812',
        doctorName: doc.name,
        doctorEmail: doc.email,
        doctorPhone: doc.phone,
        specialization: doc.specialization,
        clinicName: doc.clinicName,
        date: bookingDate,
        time: bookingTime,
        type: bookingType,
        reason: bookingReason || 'General wellness & preventive assessment',
        notes: bookingNotes
      }

      const res = await axios.post('/api/appointments/request', payload)

      if (res.data?.appointment) {
        addAppointment(res.data.appointment)
        setBookingNotice({
          type: 'success',
          message: res.data.message || 'Appointment request dispatched successfully!'
        })
      }

      setTimeout(() => {
        setShowBookingModal(false)
        setBookingNotice(null)
      }, 1800)
    } catch (err) {
      setBookingNotice({
        type: 'error',
        message: err.response?.data?.error || 'Failed to dispatch appointment.'
      })
    } finally {
      setBookingLoading(false)
    }
  }

  const handleAddDoctor = (e) => {
    e.preventDefault()
    if (!docName.trim()) return

    saveDoctor({
      name: docName,
      specialization: docSpecialty,
      clinicName: docClinic || 'Private Clinic',
      phone: docPhone,
      email: docEmail,
      address: docAddress,
      notes: docNotes
    })

    setDocName('')
    setDocPhone('')
    setDocEmail('')
    setDocClinic('')
    setDocAddress('')
    setDocNotes('')
    setShowDoctorModal(false)
  }

  const exportICS = (apt) => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//FitAI Healthcare//EN
BEGIN:VEVENT
SUMMARY:Doctor Appointment with ${apt.doctorName}
DESCRIPTION:Reason: ${apt.reason}\\nNotes: ${apt.notes || 'None'}
LOCATION:${apt.clinicName || 'Clinic'}
DTSTART:${apt.date.replace(/-/g, '')}T090000Z
DTEND:${apt.date.replace(/-/g, '')}T100000Z
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.setAttribute('download', `appointment_${apt.id || 'visit'}.ics`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6 animate-slide-up pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 mb-2">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            Clinical Care & Doctor Directory
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold text-slate-900 tracking-tight">
            Doctor Appointments & Medical Contacts
          </h2>
          <p className="text-slate-500 text-xs md:text-sm mt-1">
            Maintain your verified physician profiles, request consultation appointments, and export to calendar.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Tab buttons */}
          <div className="flex items-center gap-1 p-1 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <button
              onClick={() => setActiveTab('appointments')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'appointments' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Appointments ({appointments.length})
            </button>
            <button
              onClick={() => setActiveTab('doctors')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'doctors' ? 'bg-sky-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Doctor Directory ({doctors.length})
            </button>
          </div>

          <button
            onClick={() => setShowBookingModal(true)}
            className="btn-vibrant-orange px-4 py-2 text-xs flex items-center gap-1.5 shadow-md"
          >
            <FiPlus /> Book Consultation
          </button>
        </div>
      </div>

      {/* TAB 1: APPOINTMENTS LIST */}
      {activeTab === 'appointments' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {appointments.length === 0 ? (
              <div className="col-span-full glass-card rounded-3xl p-10 text-center text-slate-400 text-xs">
                <span className="text-3xl block mb-2">🏥</span>
                No appointments scheduled. Click <strong>Book Consultation</strong> above to request an appointment.
              </div>
            ) : (
              appointments.map((apt) => (
                <div key={apt.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        apt.status === 'confirmed' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                        apt.status === 'completed' ? 'bg-slate-100 border-slate-200 text-slate-600' :
                        'bg-amber-50 border-amber-200 text-amber-800'
                      }`}>
                        {apt.status.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        {apt.type === 'virtual' ? '📹 Virtual' : '🏥 In-Person'}
                      </span>
                    </div>

                    <h4 className="font-display font-extrabold text-slate-900 text-base mb-0.5">
                      {apt.doctorName}
                    </h4>
                    <p className="text-xs text-sky-600 font-semibold mb-2">
                      {apt.specialization}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                      <p className="flex items-center gap-2">
                        <FiCalendar className="text-orange-500" />
                        <span className="font-bold">{apt.date}</span> at <span>{apt.time}</span>
                      </p>
                      {apt.clinicName && (
                        <p className="flex items-center gap-2 text-slate-500 text-[11px]">
                          <FiMapPin className="text-slate-400" /> {apt.clinicName}
                        </p>
                      )}
                      <p className="text-[11px] text-slate-500 mt-2 italic bg-slate-50 p-2 rounded-xl">
                        "{apt.reason}"
                      </p>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {apt.doctorPhone && (
                        <a
                          href={`tel:${apt.doctorPhone}`}
                          className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 hover:bg-sky-100 hover:text-sky-700 flex items-center justify-center transition-colors"
                          title="Click to Call"
                        >
                          <FiPhone size={13} />
                        </a>
                      )}
                      {apt.doctorEmail && (
                        <a
                          href={`mailto:${apt.doctorEmail}?subject=Appointment Confirmation - ${profile.name}`}
                          className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 hover:bg-purple-100 hover:text-purple-700 flex items-center justify-center transition-colors"
                          title="Click to Email"
                        >
                          <FiMail size={13} />
                        </a>
                      )}
                      <button
                        onClick={() => exportICS(apt)}
                        className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 hover:bg-orange-100 hover:text-orange-700 flex items-center justify-center transition-colors"
                        title="Add to Google/Apple Calendar (.ics)"
                      >
                        <FiDownload size={13} />
                      </button>
                    </div>

                    <button
                      onClick={() => updateAppointmentStatus(apt.id, apt.status === 'confirmed' ? 'completed' : 'confirmed')}
                      className="text-xs font-bold text-sky-600 hover:text-sky-700"
                    >
                      {apt.status === 'confirmed' ? 'Mark Completed' : 'Confirm'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DOCTOR DIRECTORY */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setShowDoctorModal(true)}
              className="btn-outline-glass px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <FiUserPlus /> Add New Doctor Profile
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doc) => (
              <div key={doc.id} className="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-400 to-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                      {doc.name.replace('Dr. ', '').charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-display font-extrabold text-slate-900 text-sm">{doc.name}</h4>
                      <p className="text-[11px] font-semibold text-sky-600">{doc.specialization}</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                    <p className="text-slate-700 font-semibold">{doc.clinicName}</p>
                    <p className="text-[11px] text-slate-500">{doc.address}</p>
                    {doc.phone && <p className="text-slate-600 font-medium">📞 {doc.phone}</p>}
                    {doc.email && <p className="text-slate-600 font-medium">✉️ {doc.email}</p>}
                    {doc.notes && <p className="text-[11px] text-slate-400 mt-1 italic">{doc.notes}</p>}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {doc.phone && (
                      <a href={`tel:${doc.phone}`} className="text-xs font-bold text-sky-600 hover:underline">
                        Call Clinic
                      </a>
                    )}
                  </div>
                  <button
                    onClick={() => deleteDoctor(doc.id)}
                    className="text-xs text-slate-400 hover:text-rose-500"
                  >
                    Delete Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Request Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-200 animate-slide-up">
            <h3 className="font-display font-bold text-slate-900 text-base mb-3">Request Doctor Appointment</h3>
            
            {bookingNotice && (
              <div className={`p-3 rounded-xl text-xs mb-3 flex items-center gap-2 ${
                bookingNotice.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}>
                <FiCheckCircle /> {bookingNotice.message}
              </div>
            )}

            <form onSubmit={handleCreateAppointment} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Select Physician</label>
                <select
                  value={selectedDoctorId}
                  onChange={e => setSelectedDoctorId(e.target.value)}
                  className="input-futuristic w-full text-xs"
                >
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={e => setBookingDate(e.target.value)}
                    className="input-futuristic w-full text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Preferred Time</label>
                  <input
                    type="text"
                    value={bookingTime}
                    onChange={e => setBookingTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="input-futuristic w-full text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Consultation Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBookingType('in-person')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      bookingType === 'in-person' ? 'bg-sky-500 text-white border-sky-600' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    🏥 In-Person Clinic
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingType('virtual')}
                    className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                      bookingType === 'virtual' ? 'bg-sky-500 text-white border-sky-600' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    📹 Virtual Telehealth
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Reason for Consultation</label>
                <input
                  type="text"
                  placeholder="e.g. Annual cardiovascular check, knee evaluation..."
                  value={bookingReason}
                  onChange={e => setBookingReason(e.target.value)}
                  className="input-futuristic w-full text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Additional Patient Notes</label>
                <textarea
                  rows={2}
                  placeholder="Any symptoms, preferred times, or questions for the doctor..."
                  value={bookingNotes}
                  onChange={e => setBookingNotes(e.target.value)}
                  className="input-futuristic w-full text-xs resize-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="btn-outline-glass px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="btn-vibrant-orange px-5 py-2 text-xs font-bold flex items-center gap-1.5"
                >
                  {bookingLoading ? 'Submitting Request...' : 'Dispatch Booking Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Doctor Profile Modal */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-slide-up">
            <h3 className="font-display font-bold text-slate-900 text-base mb-3">Add Doctor to Directory</h3>
            <form onSubmit={handleAddDoctor} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Doctor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Arthur Miller, MD"
                  value={docName}
                  onChange={e => setDocName(e.target.value)}
                  className="input-futuristic w-full text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Specialty</label>
                  <select
                    value={docSpecialty}
                    onChange={e => setDocSpecialty(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  >
                    {SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Clinic Name</label>
                  <input
                    type="text"
                    placeholder="Metro Health"
                    value={docClinic}
                    onChange={e => setDocClinic(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 000-0000"
                    value={docPhone}
                    onChange={e => setDocPhone(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="doctor@clinic.org"
                    value={docEmail}
                    onChange={e => setDocEmail(e.target.value)}
                    className="input-futuristic w-full text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Clinic Address</label>
                <input
                  type="text"
                  placeholder="123 Health Ave, Suite 400"
                  value={docAddress}
                  onChange={e => setDocAddress(e.target.value)}
                  className="input-futuristic w-full text-xs"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDoctorModal(false)}
                  className="btn-outline-glass px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-vibrant-orange px-5 py-2 text-xs font-bold"
                >
                  Save Doctor Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
