import { Navigation, Plus, Minus, Compass as CompassIcon, Activity } from 'lucide-react'
import { heatmapCells } from '../data/dashboard'
import mapBg from '../assets/map_bg.png'

interface HeatmapPanelProps {
  title?: string
  subtitle?: string
  showLegend?: boolean
  footerNote?: boolean
  className?: string
}

export function HeatmapPanel({
  title = 'Real-time incidence heatmap',
  subtitle = 'GPS-aggregated risk surface · predictive hotspot overlay',
  showLegend = true,
  footerNote = true,
  className = '',
}: HeatmapPanelProps) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-surface-800 bg-surface-900/60 ring-1 ring-white/[0.03] ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-surface-800 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-white">
            {title}
          </h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
        {showLegend && (
          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-10 shrink-0 rounded bg-gradient-to-r from-teal-900 via-amber-600 to-red-500" />
              Low → Critical
            </span>
            <div className="hidden h-3 w-px bg-surface-700 sm:block" />
            <span className="flex items-center gap-1.5 text-teal-400">
              <Activity className="h-3 w-3 animate-pulse" />
              Live Telemetry
            </span>
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="relative aspect-[16/9] min-h-[280px] w-full overflow-hidden bg-surface-950 sm:min-h-[350px]">
        {/* Map Background */}
        <img
          src={mapBg}
          alt="District Map"
          className="absolute inset-0 h-full w-full object-cover opacity-60 mix-blend-luminosity"
        />

        {/* SVG Grid Overlay */}
        <svg className="absolute inset-0 h-full w-full opacity-20" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#14b8a6" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Scanline Effect */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_4px,3px_100%] opacity-20" />

        {/* Heatmap Cells */}
        {heatmapCells.map((c) => (
          <div
            key={c.id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{ left: c.x, top: c.y }}
          >
            {/* Pulsing Heatmap Blobs */}
            <div className="relative h-20 w-20">
              <span
                className="animate-pulse-risk absolute inset-0 rounded-full blur-xl"
                style={{
                  background: `radial-gradient(circle, rgba(239,68,68,${c.intensity * 0.7}) 0%, rgba(245,158,11,${c.intensity * 0.4}) 50%, transparent 75%)`,
                }}
              />
              <span
                className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 blur-[1px]"
                style={{
                  backgroundColor: c.intensity > 0.8 ? '#ef4444' : '#f59e0b',
                  boxShadow: `0 0 15px ${c.intensity > 0.8 ? '#ef4444' : '#f59e0b'}`,
                }}
              />
            </div>
            
            {/* Labels */}
            <span className="mt-2 whitespace-nowrap rounded-full bg-surface-950/80 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white shadow-lg ring-1 ring-white/10 backdrop-blur-sm">
              {c.label.toUpperCase()} · {(c.intensity * 100).toFixed(0)}%
            </span>
          </div>
        ))}

        {/* Map UI Controls */}
        {/* Zoom */}
        <div className="absolute right-4 top-4 flex flex-col gap-1">
          <button className="flex h-8 w-8 items-center justify-center rounded-t-md border border-surface-700 bg-surface-900/80 text-white backdrop-blur-md hover:bg-surface-800">
            <Plus className="h-4 w-4" />
          </button>
          <button className="flex h-8 w-8 items-center justify-center rounded-b-md border-x border-b border-surface-700 bg-surface-900/80 text-white backdrop-blur-md hover:bg-surface-800">
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* Compass */}
        <div className="absolute bottom-16 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-surface-700 bg-surface-900/80 text-teal-400 backdrop-blur-md">
          <CompassIcon className="h-5 w-5 rotate-12" />
          <span className="absolute -top-1 left-1/2 -translate-x-1/2 text-[8px] font-bold text-white">N</span>
        </div>

        {/* Scale & Coordinates */}
        <div className="absolute bottom-4 left-4 flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-md bg-surface-950/60 px-2 py-1 text-[9px] font-mono text-slate-400 backdrop-blur-sm">
            <span>19° 3' 48" N</span>
            <span>75° 51' 11" E</span>
          </div>
          <div className="flex items-end gap-1">
            <div className="flex h-2 w-24 border-b-2 border-x-2 border-white/40" />
            <span className="text-[10px] font-medium text-white/60">50 km</span>
          </div>
        </div>

        {/* Legend / Status */}
        {footerNote && (
          <div className="absolute bottom-4 right-4 hidden items-center gap-2 rounded-lg bg-surface-950/85 px-3 py-1.5 text-[10px] text-slate-400 ring-1 ring-surface-700 backdrop-blur-md lg:flex">
            <Navigation className="h-3 w-3 text-teal-400" />
            <span>AI Risk-Model Active (v4.2.1)</span>
          </div>
        )}
      </div>
    </section>
  )
}
