import { Link } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  Clock,
  Heart,
  MapPin,
  Radio,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { AnimatedCounter } from '../components/analytics/AnimatedCounter'
import { TrendChart } from '../components/analytics/TrendChart'
import { SpeciesDonut } from '../components/analytics/SpeciesDonut'
import { IncidentFeed } from '../components/analytics/IncidentFeed'
import { SeasonalRiskChart } from '../components/analytics/SeasonalRiskChart'
import { DistrictTable } from '../components/analytics/DistrictTable'
import { useTheme } from '../context/ThemeContext'
import {
  kpiCounters,
  monthlyTrends,
  speciesDistribution,
  recentIncidents,
  seasonalRiskData,
  districtStats,
} from '../data/analytics'
import {
  btnPrimary,
  btnResponsiveWidth,
  btnSecondary,
} from '../ui/buttonStyles'

const counterIcons: Record<string, typeof Activity> = {
  'total-cases': Activity,
  'lives-saved': Heart,
  'avg-response': Clock,
  'detection-accuracy': Target,
}

export default function AnalyticsDashboardPage() {
  const { theme } = useTheme()

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-500">Live data feed</span>
          </div>
          <p className="text-sm font-medium text-text-secondary">
            Real-time analytics across Maharashtra pilot region · 6 districts monitored
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link to="/facilities" className={`${btnSecondary} ${btnResponsiveWidth}`}>
            <MapPin className="h-4 w-4" />
            Facilities
          </Link>
          <Link to="/triage" className={`${btnPrimary} ${btnResponsiveWidth}`}>
            <Sparkles className="h-4 w-4" />
            New triage
          </Link>
        </div>
      </div>

      {/* ── KPI Counter Cards ─────────────────────────────────────── */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCounters.map((kpi) => {
          const Icon = counterIcons[kpi.id] || Activity
          return (
            <article
              key={kpi.id}
              className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                theme === 'dark' 
                  ? `border-white/10 bg-gradient-to-br ${kpi.bgGradient} ring-1 ring-white/[0.04]` 
                  : 'border-surface-800 bg-surface-900 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.iconBg}`}
                >
                  <Icon className={`h-5 w-5 ${theme === 'dark' ? kpi.color : 'text-text-primary'}`} />
                </div>
                <span
                  className={[
                    'rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset',
                    kpi.deltaPositive
                      ? 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-500 ring-amber-500/20',
                  ].join(' ')}
                >
                  {kpi.delta}
                </span>
              </div>
              <div className="mt-4">
                <AnimatedCounter
                  value={kpi.value}
                  decimals={kpi.decimals}
                  suffix={kpi.suffix}
                  prefix={kpi.prefix}
                  className="font-display text-3xl font-black tracking-tight text-text-primary"
                />
              </div>
              <p className="mt-2 text-xs font-bold uppercase tracking-widest text-text-secondary">{kpi.label}</p>
              <p className="mt-0.5 text-[11px] font-medium text-text-muted">{kpi.hint}</p>
              {/* Decorative glow */}
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(circle, ${kpi.id === 'total-cases' ? 'rgba(245,158,11,0.15)' : kpi.id === 'lives-saved' ? 'rgba(16,185,129,0.15)' : kpi.id === 'avg-response' ? 'rgba(20,184,166,0.15)' : 'rgba(139,92,246,0.15)'}, transparent)`,
                }}
              />
            </article>
          )
        })}
      </section>

      {/* ── Trend Chart + Species Donut ────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        {/* Monthly Trend */}
        <section className={`flex flex-col rounded-2xl border transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex flex-col gap-3 border-b border-surface-800/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10">
                <TrendingUp className="h-4.5 w-4.5 text-teal-500" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-text-primary">
                  Monthly Incident Trend
                </h2>
                <p className="text-xs font-medium text-text-muted">12-month rolling window · Apr 2025 – Mar 2026</p>
              </div>
            </div>
            <div className="flex gap-1 rounded-lg bg-surface-800 p-0.5">
              {['12M', '6M', '3M'].map((range, i) => (
                <button
                  key={range}
                  type="button"
                  className={[
                    'rounded-md px-3 py-1.5 text-xs font-bold transition-colors',
                    i === 0
                      ? 'bg-teal-600 text-white ring-1 ring-teal-500/30 shadow-sm'
                      : 'text-text-muted hover:text-text-primary',
                  ].join(' ')}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 p-5 sm:p-6">
            <TrendChart data={monthlyTrends} />
          </div>
        </section>

        {/* Species Donut */}
        <section className={`flex flex-col rounded-2xl border transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex items-center gap-3 border-b border-surface-800/50 px-5 py-4 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10">
              <BarChart3 className="h-4.5 w-4.5 text-violet-500" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-text-primary">
                Species Distribution
              </h2>
              <p className="text-xs font-medium text-text-muted">Case breakdown by species</p>
            </div>
          </div>
          <div className="flex flex-1 items-center p-5 sm:p-6">
            <SpeciesDonut data={speciesDistribution} />
          </div>
        </section>
      </div>

      {/* ── Incident Feed + Seasonal Risk ──────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        {/* Live Incident Feed */}
        <section className={`flex flex-col rounded-2xl border transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex flex-col gap-3 border-b border-surface-800/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10">
                <Radio className="h-4.5 w-4.5 text-red-500" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-text-primary">
                  Live Incident Feed
                </h2>
                <p className="text-xs font-medium text-text-muted">Real-time case stream from telemetry</p>
              </div>
            </div>
            <span className="flex w-fit items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-600 ring-1 ring-red-500/20">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              {recentIncidents.length} recent
            </span>
          </div>
          <div className="flex-1 p-4 sm:p-5">
            <IncidentFeed incidents={recentIncidents} />
          </div>
        </section>

        {/* Seasonal Risk */}
        <section className={`flex flex-col rounded-2xl border transition-all duration-300 ${
          theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
        }`}>
          <div className="flex items-center gap-3 border-b border-surface-800/50 px-5 py-4 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/10">
              <Activity className="h-4.5 w-4.5 text-amber-500" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-text-primary">
                Seasonal Risk Predictor
              </h2>
              <p className="text-xs font-medium text-text-muted">Monsoon-correlated risk timeline</p>
            </div>
          </div>
          <div className="flex-1 p-5 sm:p-6">
            <SeasonalRiskChart data={seasonalRiskData} />
          </div>
        </section>
      </div>

      {/* ── District Breakdown Table ───────────────────────────────── */}
      <section className={`rounded-2xl border transition-all duration-300 ${
        theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
      }`}>
        <div className="flex items-center gap-3 border-b border-surface-800/50 px-5 py-4 sm:px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10">
            <MapPin className="h-4.5 w-4.5 text-cyan-500" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-text-primary">
              District-wise Breakdown
            </h2>
            <p className="text-xs font-medium text-text-muted">
              Case distribution across monitored districts
            </p>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <DistrictTable data={districtStats} />
        </div>
      </section>
    </div>
  )
}
