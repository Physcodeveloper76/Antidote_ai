import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Clock,
  Hospital,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Radio,
  ShieldAlert,
  Trash2,
  UserPlus,
  Wifi,
  X,
} from 'lucide-react'
import { useNearbyHospitals } from '../hooks/useNearbyHospitals'
import { useTheme } from '../context/ThemeContext'
import {
  btnPrimary,
  btnSecondary,
} from '../ui/buttonStyles'

/* ─── Types ──────────────────────────────────────────────────── */
interface EmergencyContact {
  id: string
  name: string
  phone: string
  relation: string
}

const GOLDEN_HOUR = 60 * 60 // 60 minutes in seconds

/* ─── Helpers ────────────────────────────────────────────────── */
function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function generateId() {
  return Math.random().toString(36).slice(2, 10)
}

/* ─── SOS Page Component ─────────────────────────────────────── */
export default function SOSEmergencyPage() {
  const {
    location,
    locationStatus,
    hospitals,
    hospitalsLoading,
    fetchLocation,
    startGPSWatch,
  } = useNearbyHospitals()
  const { theme } = useTheme()

  const [sosActive, setSosActive] = useState(false)
  const [countdown, setCountdown] = useState(GOLDEN_HOUR)
  const [alertsSent, setAlertsSent] = useState(false)
  const [showAddContact, setShowAddContact] = useState(false)

  // Emergency contacts — persisted in localStorage
  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const saved = localStorage.getItem('sos_emergency_contacts')
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Priya Sharma', phone: '+91 98765 43210', relation: 'Mother' },
        { id: '2', name: 'Rahul Deshmukh', phone: '+91 87654 32109', relation: 'Brother' },
      ]
    } catch {
      return []
    }
  })

  // New contact form
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' })
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [holdProgress, setHoldProgress] = useState(0)
  const holdIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Persist contacts
  useEffect(() => {
    localStorage.setItem('sos_emergency_contacts', JSON.stringify(contacts))
  }, [contacts])

  // Golden hour timer
  useEffect(() => {
    if (sosActive && countdown > 0) {
      timerRef.current = setInterval(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [sosActive, countdown])

  // Simulate sending alerts
  const sendAlerts = useCallback(() => {
    setAlertsSent(true)
  }, [])

  // Activate SOS
  const activateSOS = useCallback(() => {
    setSosActive(true)
    setCountdown(GOLDEN_HOUR)
    setAlertsSent(false)
    fetchLocation()
    startGPSWatch()
    setTimeout(() => {
      sendAlerts()
    }, 1500)
  }, [fetchLocation, startGPSWatch, sendAlerts])

  // Deactivate SOS
  const deactivateSOS = () => {
    setSosActive(false)
    setCountdown(GOLDEN_HOUR)
    setAlertsSent(false)
    if (timerRef.current) clearInterval(timerRef.current)
  }

  // Hold-to-activate handlers
  const handleHoldStart = () => {
    if (sosActive) return
    setHoldProgress(0)
    let progress = 0
    holdIntervalRef.current = setInterval(() => {
      progress += 2
      setHoldProgress(Math.min(progress, 100))
    }, 30)
    holdTimerRef.current = setTimeout(() => {
      activateSOS()
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current)
      setHoldProgress(0)
    }, 1500)
  }

  const handleHoldEnd = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current)
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current)
    setHoldProgress(0)
  }

  // Add contact
  const addContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) return
    setContacts((prev) => [...prev, { ...newContact, id: generateId() }])
    setNewContact({ name: '', phone: '', relation: '' })
    setShowAddContact(false)
  }

  // Remove contact
  const removeContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id))
  }

  // Timer ring progress
  const timerPercent = (countdown / GOLDEN_HOUR) * 100
  const circumference = 2 * Math.PI * 54
  const strokeOffset = circumference - (timerPercent / 100) * circumference
  const timerColor = countdown > 1800 ? '#10b981' : countdown > 600 ? '#f59e0b' : '#ef4444'

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* ── SOS Button & Timer ────────────────────────────────── */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Big SOS Button Card */}
        <div className={`flex flex-col items-center justify-center rounded-2xl border p-8 transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03]' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="relative">
            {/* Pulse rings when active */}
            {sosActive && (
              <>
                <span className="absolute inset-0 animate-ping rounded-full bg-red-500/20" style={{ animationDuration: '2s' }} />
                <span className="absolute inset-[-20px] animate-ping rounded-full bg-red-500/10" style={{ animationDuration: '3.5s' }} />
              </>
            )}

            {/* Hold progress ring */}
            {holdProgress > 0 && (
              <svg className="absolute inset-[-10px] h-[calc(100%+20px)] w-[calc(100%+20px)]" viewBox="0 0 132 132">
                <circle cx="66" cy="66" r="62" fill="none" stroke="rgba(239,68,68,0.1)" strokeWidth="6" />
                <circle
                  cx="66" cy="66" r="62"
                  fill="none" stroke="#ef4444" strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 62}`}
                  strokeDashoffset={`${2 * Math.PI * 62 * (1 - holdProgress / 100)}`}
                  transform="rotate(-90 66 66)"
                  className="transition-all duration-75"
                />
              </svg>
            )}

            {/* Button */}
            <button
              type="button"
              onMouseDown={handleHoldStart}
              onMouseUp={handleHoldEnd}
              onMouseLeave={handleHoldEnd}
              onTouchStart={handleHoldStart}
              onTouchEnd={handleHoldEnd}
              disabled={sosActive}
              className={[
                'relative flex h-36 w-36 items-center justify-center rounded-full text-white font-display text-4xl font-black shadow-2xl transition-all duration-300 select-none',
                sosActive
                  ? 'bg-red-600 shadow-red-500/50 cursor-default scale-105'
                  : 'bg-gradient-to-br from-red-500 to-red-700 shadow-red-500/30 hover:shadow-red-500/60 hover:scale-105 active:scale-95 cursor-pointer',
              ].join(' ')}
            >
              SOS
            </button>
          </div>

          <div className="mt-8 text-center">
            <p className={`text-lg font-black uppercase tracking-widest ${sosActive ? 'text-red-600' : 'text-text-primary'}`}>
              {sosActive ? '🚨 EMERGENCY ACTIVE' : 'HOLD TO ACTIVATE'}
            </p>
            <p className="mt-2 text-sm font-medium text-text-muted max-w-xs">
              {sosActive
                ? 'Your location and medical profile have been shared with responders.'
                : 'Instantly alerts all emergency contacts and nearest medical facilities.'}
            </p>
          </div>

          {sosActive && (
            <button
              type="button"
              onClick={deactivateSOS}
              className={`${btnSecondary} mt-8 border-red-500/20 bg-red-500/5 text-red-600 hover:bg-red-500/10`}
            >
              <X className="h-4 w-4" />
              Cancel Dispatch
            </button>
          )}
        </div>

        {/* Golden Hour Timer Card */}
        <div className={`flex flex-col items-center justify-center rounded-2xl border p-8 transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03]' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex items-center gap-3">
            <Clock className="h-6 w-6 text-amber-500" />
            <h3 className="font-display text-xl font-black text-text-primary">Golden Hour Timer</h3>
          </div>
          <p className="mt-1 text-sm font-medium text-text-muted">Target hospital arrival window</p>

          {/* Circular timer */}
          <div className="relative mt-8">
            <svg width="160" height="160" viewBox="0 0 120 120" className="-rotate-90">
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(100,116,139,0.1)" strokeWidth="6" />
              <circle
                cx="60" cy="60" r="54"
                fill="none"
                stroke={timerColor}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={sosActive ? strokeOffset : 0}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl font-black tabular-nums transition-colors duration-500" style={{ color: timerColor }}>
                {sosActive ? formatTime(countdown) : '60:00'}
              </span>
              <span className="text-[10px] font-black uppercase tracking-widest text-text-muted mt-1">
                {sosActive ? 'remaining' : 'limit'}
              </span>
            </div>
          </div>

          {/* Status Indicators */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {[
              { label: locationStatus === 'success' ? 'GPS Locked' : 'GPS Fetching', icon: MapPin, color: locationStatus === 'success' ? 'text-emerald-600 bg-emerald-500/10 ring-emerald-500/20' : 'text-text-muted bg-surface-800 ring-surface-700' },
              { label: sosActive ? 'Broadcasting' : 'Standby', icon: Wifi, color: sosActive ? 'text-red-600 bg-red-500/10 ring-red-500/20' : 'text-text-muted bg-surface-800 ring-surface-700' },
              { label: alertsSent ? 'Notified' : 'Queue Empty', icon: Radio, color: alertsSent ? 'text-blue-600 bg-blue-500/10 ring-blue-500/20' : 'text-text-muted bg-surface-800 ring-surface-700' }
            ].map((stat, i) => (
              <span key={i} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ring-1 ring-inset ${stat.color}`}>
                <stat.icon className="h-3 w-3" />
                {stat.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── National Helplines Info Box ─────────────────────── */}
      <section
        className={`rounded-2xl border p-6 transition-all duration-300 ${
          theme === 'dark'
            ? 'border-amber-500/20 bg-amber-500/5 ring-1 ring-amber-500/10'
            : 'border-amber-200 bg-amber-50 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-amber-500/15 pb-4 mb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-display text-lg font-black text-text-primary">National Emergency Helplines</h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Call immediately in case of wildlife emergency</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Forest Department Helpline */}
          <div
            className={`flex items-center gap-4 rounded-2xl p-4 ring-1 transition-all ${
              theme === 'dark'
                ? 'bg-surface-800/50 ring-white/5 hover:bg-surface-800/80'
                : 'bg-white ring-slate-100 shadow-sm hover:shadow-md'
            }`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-600 shadow-lg shadow-green-500/30">
              <span className="text-xl">🌲</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase tracking-widest text-text-muted mb-0.5">Forest Department</p>
              <p className="text-base font-black text-text-primary tabular-nums">1800-11-0088</p>
              <span className="mt-1 inline-block rounded-full bg-green-500/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-green-700 ring-1 ring-green-500/20">
                Toll Free · 24×7
              </span>
            </div>
            <a
              href="tel:18001100088"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-500/15 text-green-700 transition-all hover:bg-green-600 hover:text-white active:scale-90"
              title="Call Forest Department Helpline"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>

          {/* National Sarpamitra */}
          <div
            className={`flex items-center gap-4 rounded-2xl p-4 ring-1 transition-all ${
              theme === 'dark'
                ? 'bg-surface-800/50 ring-white/5 hover:bg-surface-800/80'
                : 'bg-white ring-slate-100 shadow-sm hover:shadow-md'
            }`}
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-600 shadow-lg shadow-red-500/30">
              <span className="text-xl">🐍</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black uppercase tracking-widest text-text-muted mb-0.5">National Sarpamitra</p>
              <p className="text-base font-black text-text-primary tabular-nums">9870404040</p>
              <span className="mt-1 inline-block rounded-full bg-red-500/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-red-700 ring-1 ring-red-500/20">
                Snake Rescue · Emergency
              </span>
            </div>
            <a
              href="tel:9870404040"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-700 transition-all hover:bg-red-600 hover:text-white active:scale-90"
              title="Call National Sarpamitra"
            >
              <Phone className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Alert Logs ────────────────────────────────────────── */}
      {sosActive && alertsSent && (
        <section className={`rounded-2xl border p-6 transition-all ring-1 ${
          theme === 'dark' ? 'border-red-500/20 bg-red-500/5 ring-red-500/10' : 'border-red-200 bg-red-50 ring-red-100/50'
        }`}>
          <div className="flex items-center gap-3 border-b border-red-500/10 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 shadow-lg shadow-red-500/40">
              <AlertTriangle className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-red-600 uppercase tracking-tight">Active Dispatch Log</h3>
              <p className="text-xs font-bold text-red-600/60 uppercase tracking-widest">Automatic transmission active since {new Date().toLocaleTimeString()}</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {/* Contact logs */}
            {contacts.map((contact) => (
              <div key={contact.id} className={`flex items-center gap-3 rounded-xl p-4 transition-all ${
                theme === 'dark' ? 'bg-black/20 ring-1 ring-white/5' : 'bg-white shadow-sm border border-red-100'
              }`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20">
                  <Phone className="h-5 w-5 text-emerald-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-text-primary">{contact.name} <span className="text-text-muted font-medium">({contact.relation})</span></p>
                  <p className="text-xs font-medium text-text-secondary">{contact.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Delivered</span>
                </div>
              </div>
            ))}

            {/* Hospital alert log */}
            <div className={`p-4 rounded-xl text-center text-[10px] font-black uppercase tracking-[0.2em] ${
              theme === 'dark' ? 'text-text-muted bg-surface-800' : 'text-slate-500 bg-slate-100'
            }`}>
              {location ? `Broadcasting location to 4 nearest units: ${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}` : 'Waitings for GPS coordinates...'}
            </div>
          </div>
        </section>
      )}

      {/* ── Emergency Contacts & Facilities ────────────────────── */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Contacts Card */}
        <div className={`rounded-2xl border p-6 transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03]' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex items-center justify-between border-b border-surface-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10">
                <UserPlus className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <h3 className="font-display text-lg font-black text-text-primary">Emergency Network</h3>
                <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">{contacts.length} registered responders</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddContact(!showAddContact)}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 transition-all hover:bg-teal-500/20 active:scale-90"
            >
              {showAddContact ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </button>
          </div>

          {/* Add Form */}
          {showAddContact && (
            <div className={`mt-5 space-y-4 rounded-2xl p-5 ring-1 transition-all ${
              theme === 'dark' ? 'bg-surface-800/50 ring-white/5' : 'bg-slate-50 ring-slate-100'
            }`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newContact.name}
                  onChange={(e) => setNewContact((p) => ({ ...p, name: e.target.value }))}
                  className={`w-full rounded-xl border border-surface-700 bg-text-primary/5 px-4 py-3 text-sm font-bold text-text-primary placeholder:text-text-muted focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all`}
                />
                <input
                  type="tel"
                  placeholder="Contact Number"
                  value={newContact.phone}
                  onChange={(e) => setNewContact((p) => ({ ...p, phone: e.target.value }))}
                  className={`w-full rounded-xl border border-surface-700 bg-text-primary/5 px-4 py-3 text-sm font-bold text-text-primary placeholder:text-text-muted focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all`}
                />
              </div>
              <input
                type="text"
                placeholder="Relationship (e.g. Spouse)"
                value={newContact.relation}
                onChange={(e) => setNewContact((p) => ({ ...p, relation: e.target.value }))}
                className={`w-full rounded-xl border border-surface-700 bg-text-primary/5 px-4 py-3 text-sm font-bold text-text-primary placeholder:text-text-muted focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all`}
              />
              <button
                type="button"
                onClick={addContact}
                className={`${btnPrimary} w-full py-3 text-xs font-black uppercase tracking-[0.2em] shadow-lg shadow-teal-500/20`}
              >
                Save Contact
              </button>
            </div>
          )}

          {/* Contact List */}
          <div className="mt-6 space-y-3">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className={`group flex items-center gap-4 rounded-2xl p-4 transition-all duration-300 ${
                  theme === 'dark' ? 'bg-surface-800/30 hover:bg-surface-800/60' : 'bg-white border border-slate-100 hover:shadow-md'
                }`}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 font-bold text-white shadow-lg shadow-violet-500/20">
                  {contact.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-text-primary">{contact.name}</p>
                  <p className="text-xs font-bold text-text-muted uppercase tracking-tighter">{contact.relation} · {contact.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeContact(contact.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-text-muted opacity-0 group-hover:opacity-100 hover:bg-red-500/10 hover:text-red-500 transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Proximity Facilities Card */}
        <div className={`rounded-2xl border p-6 transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03]' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex items-center gap-3 border-b border-surface-800 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10">
              <Hospital className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-text-primary">Medical Nodes</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Nearest facility auto-detection</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {hospitalsLoading && (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-teal-500" />
                <p className="text-xs font-black uppercase tracking-widest text-text-muted">Pinging Local Nodes...</p>
              </div>
            )}

            {hospitals.slice(0, 3).map((hospital, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 rounded-2xl p-4 transition-all ${
                  theme === 'dark' ? 'bg-surface-800/30' : 'bg-slate-50 border border-slate-100'
                }`}
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-black ${i === 0 ? 'bg-emerald-600 text-white shadow-lg' : 'bg-surface-800 text-text-muted'}`}>
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-text-primary line-clamp-1">{hospital.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 text-[10px] font-black tracking-widest text-teal-600 bg-teal-500/10 px-2 py-0.5 rounded-full ring-1 ring-teal-500/20">
                      ETA {hospital.eta}
                    </span>
                    <span className="text-[10px] font-bold text-text-muted uppercase">{hospital.distance} away</span>
                  </div>
                </div>
                {hospital.phone !== '—' && (
                  <a
                    href={`tel:${hospital.phone}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition-all hover:bg-emerald-500 hover:text-white"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
