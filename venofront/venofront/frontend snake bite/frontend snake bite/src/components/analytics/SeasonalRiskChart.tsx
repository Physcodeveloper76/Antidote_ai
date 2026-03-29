import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Shield, ShieldAlert, ShieldCheck } from 'lucide-react'
import type { SeasonalRisk } from '../../data/analytics'

const riskConfig = {
  Low: { color: '#10b981', bg: 'bg-emerald-500/10', text: 'text-emerald-400', icon: ShieldCheck },
  Moderate: { color: '#f59e0b', bg: 'bg-amber-500/10', text: 'text-amber-400', icon: Shield },
  High: { color: '#f97316', bg: 'bg-orange-500/10', text: 'text-orange-400', icon: ShieldAlert },
  Critical: { color: '#ef4444', bg: 'bg-red-500/10', text: 'text-red-400', icon: AlertTriangle },
}

interface SeasonalRiskChartProps {
  data: SeasonalRisk[]
}

export function SeasonalRiskChart({ data }: SeasonalRiskChartProps) {
  const [animate, setAnimate] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const currentMonth = new Date().getMonth() // 0-indexed

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setAnimate(true)
      },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  // Get current month info for the callout
  const currData = data[currentMonth]
  const currCfg = riskConfig[currData.riskLabel]
  const CurrIcon = currCfg.icon

  return (
    <div ref={ref} className="flex h-full flex-col">
      {/* Bar chart — flex-1 to fill available height */}
      <div className="flex flex-1 items-end gap-1" style={{ minHeight: 180 }}>
        {data.map((d, i) => {
          const config = riskConfig[d.riskLabel]
          const isCurrent = i === currentMonth
          return (
            <div
              key={d.shortMonth}
              className="group relative flex min-w-0 flex-1 flex-col items-center"
              style={{ height: '100%' }}
            >
              {/* Bar container — fills height, aligns bar at bottom */}
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="relative w-full rounded-t-md transition-all duration-700 ease-out"
                  style={{
                    height: animate ? `${d.riskLevel}%` : '0%',
                    maxWidth: 16,
                    background: `linear-gradient(to top, ${config.color}22, ${config.color}88)`,
                    border: `1px solid ${config.color}40`,
                    borderBottom: 'none',
                    transitionDelay: `${i * 60}ms`,
                    boxShadow: isCurrent ? `0 0 12px ${config.color}40` : undefined,
                  }}
                >
                  {/* Current month dot */}
                  {isCurrent && (
                    <span
                      className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full"
                      style={{
                        backgroundColor: config.color,
                        boxShadow: `0 0 8px ${config.color}`,
                      }}
                    />
                  )}

                  {/* Hover tooltip */}
                  <div className="pointer-events-none absolute -top-[72px] left-1/2 z-10 hidden w-32 -translate-x-1/2 rounded-lg bg-surface-950/95 p-2 text-center ring-1 ring-surface-700 group-hover:block">
                    <p className="text-[11px] font-medium text-white">{d.month}</p>
                    <p className={`text-[10px] font-semibold ${config.text}`}>
                      {d.riskLabel} · {d.riskLevel}%
                    </p>
                    <p className="mt-0.5 text-[9px] leading-tight text-slate-500">{d.notes}</p>
                  </div>
                </div>
              </div>

              {/* Month label */}
              <span
                className={[
                  'mt-2 text-[10px] leading-none',
                  isCurrent ? 'font-bold text-white' : 'text-slate-500',
                ].join(' ')}
              >
                {d.shortMonth}
              </span>
            </div>
          )
        })}
      </div>

      {/* Legend row */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px]">
        {Object.entries(riskConfig).map(([label, cfg]) => {
          const Icon = cfg.icon
          return (
            <span key={label} className={`flex items-center gap-1 ${cfg.text}`}>
              <Icon className="h-3 w-3" />
              {label}
            </span>
          )
        })}
      </div>

      {/* Current month callout */}
      <div
        className={`mt-3 flex items-center gap-3 rounded-xl ${currCfg.bg} p-3 ring-1 ring-inset`}
        style={{ '--tw-ring-color': `${currCfg.color}30` } as React.CSSProperties}
      >
        <CurrIcon className={`h-5 w-5 shrink-0 ${currCfg.text}`} />
        <div className="min-w-0">
          <p className={`text-sm font-semibold leading-tight ${currCfg.text}`}>
            Current: {currData.riskLabel} Risk
          </p>
          <p className="mt-0.5 text-xs leading-tight text-slate-400">{currData.notes}</p>
        </div>
      </div>
    </div>
  )
}
