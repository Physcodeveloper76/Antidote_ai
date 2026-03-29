import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Layers } from 'lucide-react'
import { HeatmapPanel } from '../components/HeatmapPanel'
import {
  btnPrimary,
  btnResponsiveWidth,
  btnSecondary,
} from '../ui/buttonStyles'

const layers = [
  { id: 'incidence', label: 'Incidence density' },
  { id: 'predictive', label: 'Predictive hotspots' },
  { id: 'env', label: 'Rainfall / land cover' },
  { id: 'facilities', label: 'Facility capacity' },
] as const

export default function GeoRiskMapPage() {
  const [active, setActive] = useState<Record<string, boolean>>({
    incidence: true,
    predictive: true,
    env: false,
    facilities: true,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <p className="text-sm text-slate-400">
          Toggle layers (demo). Production would use tiled GeoJSON and live GPS
          feeds.
        </p>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link
            to="/facilities"
            className={`${btnPrimary} ${btnResponsiveWidth}`}
          >
            Nearest facilities
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-surface-800 bg-surface-900/40 p-4 ring-1 ring-white/[0.03]">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
          <Layers className="h-4 w-4 text-teal-400" aria-hidden />
          Map layers
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {layers.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() =>
                setActive((prev) => ({ ...prev, [id]: !prev[id] }))
              }
              className={[
                'min-h-11 rounded-lg px-4 py-3 text-left text-sm transition-colors touch-manipulation sm:min-h-10 sm:py-2',
                active[id]
                  ? 'bg-teal-600/20 text-teal-200 ring-2 ring-teal-500/40'
                  : 'bg-surface-800/60 text-slate-400 ring-1 ring-surface-700 hover:text-slate-200',
              ].join(' ')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <HeatmapPanel
        title="District risk surface"
        subtitle="Aggregated signals + model overlay · zoom/pan in production build"
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link to="/" className={`${btnSecondary} ${btnResponsiveWidth}`}>
          Back to overview
        </Link>
        <Link to="/triage" className={`${btnSecondary} ${btnResponsiveWidth}`}>
          Image triage
        </Link>
      </div>
    </div>
  )
}
