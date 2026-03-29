import { kpiStats } from '../data/dashboard'

interface KpiStatsGridProps {
  title?: string
  subtitle?: string
}

export function KpiStatsGrid({
  title = 'Operations snapshot',
  subtitle = 'Telemetry, risk grid, stock, and triage timing',
}: KpiStatsGridProps) {
  return (
    <section className="space-y-3">
      {(title || subtitle) && (
        <div>
          {title && (
            <h2 className="font-display text-base font-semibold text-white sm:text-lg">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiStats.map((s) => (
          <article
            key={s.label}
            className="rounded-xl border border-surface-800 bg-surface-900/80 p-4 shadow-sm ring-1 ring-white/[0.03] sm:p-5"
          >
            <p className="text-xs font-medium text-slate-500">{s.label}</p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <p className="font-display text-2xl font-semibold tracking-tight text-white">
                {s.value}
              </p>
              <span
                className={
                  s.positive
                    ? 'text-xs font-medium text-emerald-400'
                    : 'text-xs font-medium text-amber-400'
                }
              >
                {s.delta}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">{s.hint}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
