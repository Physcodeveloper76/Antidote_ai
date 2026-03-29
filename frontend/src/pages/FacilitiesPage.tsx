import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Clock,
  Droplets,
  Hospital,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Shield,
  Syringe,
} from 'lucide-react'
import { useNearbyHospitals } from '../hooks/useNearbyHospitals'
import { useTheme } from '../context/ThemeContext'
import {
  btnPrimary,
  btnResponsiveWidth,
  btnSecondary,
} from '../ui/buttonStyles'

export default function FacilitiesPage() {
  const {
    location,
    locationAddress,
    hospitals,
    hospitalsLoading,
    hospitalsError,
    fetchLocation,
    loadHospitals,
  } = useNearbyHospitals()
  const { theme } = useTheme()

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-text-secondary">
            Anti-venom and rabies PEP facilities nearest to your current location.
          </p>
          {location && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className={`rounded-md px-2 py-1 ${theme === 'dark' ? 'bg-teal-500/10 text-teal-400' : 'bg-teal-50 text-teal-600 ring-1 ring-teal-500/20'}`}>
                📍 {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
              </span>
              {location.source === 'gps' && (
                <span className="text-emerald-500 uppercase tracking-widest text-[10px]">GPS Verified</span>
              )}
              {locationAddress && (
                <span className="text-text-muted font-medium">— {locationAddress}</span>
              )}
            </div>
          )}
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={fetchLocation}
            className={`${btnSecondary} ${btnResponsiveWidth}`}
          >
            <RefreshCw className="h-4 w-4" />
            Refresh location
          </button>
          <Link to="/triage" className={`${btnPrimary} ${btnResponsiveWidth}`}>
            <MapPin className="h-4 w-4" />
            New triage
          </Link>
        </div>
      </div>

      {/* Loading state */}
      {hospitalsLoading && (
        <div className={`flex flex-col items-center justify-center gap-4 rounded-2xl border py-20 transition-all ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <Loader2 className="h-10 w-10 animate-spin text-teal-500" />
          <div className="text-center">
            <p className="font-display text-lg font-bold text-text-primary">Searching local facilities...</p>
            <p className="text-xs font-medium text-text-muted mt-1 uppercase tracking-widest">Scanning OpenStreetMap & District feeds</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {!hospitalsLoading && hospitalsError && (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-500/20 bg-red-500/5 py-16">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10">
            <Hospital className="h-7 w-7 text-red-600" />
          </div>
          <div className="text-center px-6">
            <p className="font-display text-lg font-bold text-red-600">{hospitalsError}</p>
            <p className="text-sm font-medium text-text-muted mt-1">Make sure you have allowed GPS permissions</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (location) loadHospitals(location.lat, location.lng)
              else fetchLocation()
            }}
            className={`${btnSecondary} mt-2`}
          >
            <RefreshCw className="h-4 w-4" />
            Retry Search
          </button>
        </div>
      )}

      {/* Hospital list */}
      {!hospitalsLoading && hospitals.length > 0 && (
        <>
          <div className="flex items-center gap-2 pb-2">
            <div className="h-1 w-1 rounded-full bg-teal-500" />
            <p className="text-xs font-black uppercase tracking-[0.2em] text-text-muted">
              {hospitals.length} facilities detected within 15km radius
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hospitals.map((h, i) => (
              <li
                key={`${h.name}-${i}`}
                className={`flex flex-col rounded-2xl border p-5 transition-all duration-300 hover:shadow-xl group ${
                  theme === 'dark' 
                    ? 'border-surface-800 bg-surface-900 ring-1 ring-white/[0.03] hover:border-surface-700' 
                    : 'border-surface-800 bg-white shadow-sm hover:border-teal-500/30'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black transition-all group-hover:scale-110 ${
                        i === 0
                          ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                          : 'bg-surface-800 text-text-muted'
                      }`}
                    >
                      {i + 1}
                    </div>
                    <div className="flex flex-col items-end text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-teal-600 uppercase tracking-wider">
                        <Navigation className="h-3 w-3" />
                        {h.distance}
                      </span>
                      <span className="text-[10px] font-bold text-text-muted mt-0.5">ESTIMATED RANGE</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <h2 className="font-display text-lg font-black leading-tight text-text-primary group-hover:text-teal-600 transition-colors">
                      {h.name}
                    </h2>
                    {h.address && (
                      <p className="text-xs font-medium text-text-secondary line-clamp-2">{h.address}</p>
                    )}
                  </div>
                </div>

                {/* ETA + Sub-info */}
                <div className={`mt-5 grid grid-cols-2 gap-2 rounded-xl border p-3 transition-colors ${
                  theme === 'dark' ? 'bg-black/20 border-white/5' : 'bg-slate-50 border-slate-200/50'
                }`}>
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-text-muted">Travel time</p>
                    <div className="flex items-center gap-1.5 font-bold text-text-primary">
                      <Clock className="h-3.5 w-3.5 text-teal-500" />
                      {h.eta}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-black uppercase tracking-widest text-text-muted">Facility Link</p>
                    <div className="flex items-center gap-1.5 font-bold text-text-primary">
                      <Phone className="h-3.5 w-3.5 text-teal-500" />
                      {h.phone !== '—' ? h.phone : 'Not Listed'}
                    </div>
                  </div>
                </div>

                {/* Status Badges */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {h.hasAntiVenom && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600 ring-1 ring-emerald-500/20">
                      <Syringe className="h-3.5 w-3.5" />
                      Anti-venom Unit
                    </span>
                  )}
                  {h.hasRabiesPEP && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500/10 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-violet-600 ring-1 ring-violet-500/20">
                      <Droplets className="h-3.5 w-3.5" />
                      Rabies PEP
                    </span>
                  )}
                  {!h.hasAntiVenom && !h.hasRabiesPEP && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-800 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-wider text-text-muted">
                      <Shield className="h-3.5 w-3.5" />
                      General Care
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col gap-2 pt-4 border-t border-surface-800">
                  {h.phone !== '—' ? (
                    <a
                      href={`tel:${h.phone.replace(/\s/g, '')}`}
                      className={`${btnPrimary} w-full text-center py-2.5 text-xs font-black uppercase tracking-widest`}
                    >
                      Emergency Call
                    </a>
                  ) : (
                    <div className="flex h-10 w-full items-center justify-center rounded-xl bg-surface-800 text-[10px] font-black uppercase tracking-widest text-text-muted">
                      Direct contact unavailable
                    </div>
                  )}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${location?.lat},${location?.lng}&destination=${h.lat},${h.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${btnSecondary} w-full text-center py-2.5 text-xs font-black uppercase tracking-widest shadow-sm`}
                  >
                    Get GPS Route
                    <ChevronRight className="h-4 w-4" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
