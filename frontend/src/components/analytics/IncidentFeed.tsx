import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  PawPrint,
} from 'lucide-react'
import type { Incident } from '../../data/analytics'

const severityConfig = {
  critical: { bg: 'bg-red-500/10', text: 'text-red-400', ring: 'ring-red-500/25', dot: 'bg-red-500' },
  high: { bg: 'bg-orange-500/10', text: 'text-orange-400', ring: 'ring-orange-500/25', dot: 'bg-orange-500' },
  moderate: { bg: 'bg-amber-500/10', text: 'text-amber-400', ring: 'ring-amber-500/25', dot: 'bg-amber-500' },
  low: { bg: 'bg-slate-500/10', text: 'text-slate-400', ring: 'ring-slate-500/25', dot: 'bg-slate-500' },
}

const statusConfig = {
  'en-route': { icon: Navigation, label: 'En route', cls: 'text-blue-400' },
  triaged: { icon: Clock, label: 'Triaged', cls: 'text-amber-400' },
  treated: { icon: CheckCircle2, label: 'Treated', cls: 'text-emerald-400' },
  reported: { icon: AlertTriangle, label: 'Reported', cls: 'text-slate-400' },
}

interface IncidentFeedProps {
  incidents: Incident[]
}

export function IncidentFeed({ incidents }: IncidentFeedProps) {
  const [visibleCount, setVisibleCount] = useState(0)

  useEffect(() => {
    if (visibleCount < incidents.length) {
      const timer = setTimeout(
        () => setVisibleCount((c) => c + 1),
        visibleCount === 0 ? 300 : 150
      )
      return () => clearTimeout(timer)
    }
  }, [visibleCount, incidents.length])

  return (
    <div className="space-y-2.5">
      {incidents.map((inc, i) => {
        const sev = severityConfig[inc.severity]
        const stat = statusConfig[inc.status]
        const StatusIcon = stat.icon
        const isVisible = i < visibleCount
        const isNewest = i === 0

        return (
          <article
            key={inc.id}
            className={[
              'grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border border-surface-800 bg-surface-900/60 px-3.5 py-3 ring-1 ring-white/[0.03] transition-all duration-500 sm:gap-4 sm:px-4',
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
            ].join(' ')}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            {/* Left: Severity icon + badge */}
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${sev.bg} ring-1 ${sev.ring}`}
                >
                  {inc.type === 'snake' ? (
                    <span className="text-lg leading-none">🐍</span>
                  ) : (
                    <PawPrint className={`h-5 w-5 ${sev.text}`} />
                  )}
                </span>
                {isNewest && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-red-500" />
                  </span>
                )}
              </div>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wider ${sev.bg} ${sev.text} ring-1 ${sev.ring}`}
              >
                {inc.severity}
              </span>
            </div>

            {/* Center: Content */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="font-display text-sm font-semibold text-white">
                  {inc.id}
                </span>
                <span className={`text-xs font-medium ${sev.text}`}>
                  {inc.species}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {inc.location}
                </span>
                <span className="text-slate-600">·</span>
                <span>{inc.district}</span>
                <span className="text-slate-600">·</span>
                <span>
                  {inc.patientAge}{inc.patientGender === 'M' ? '♂' : '♀'}
                </span>
              </div>
            </div>

            {/* Right: Status + time */}
            <div className="flex flex-col items-end gap-1 text-right">
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${stat.cls}`}>
                <StatusIcon className="h-3.5 w-3.5" />
                {stat.label}
              </span>
              <span className="text-[11px] text-slate-500">{inc.timeAgo}</span>
            </div>
          </article>
        )
      })}
    </div>
  )
}
