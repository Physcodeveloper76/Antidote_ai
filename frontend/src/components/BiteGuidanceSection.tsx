import { AlertCircle, Lightbulb, CircleAlert, PawPrint } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import {
  guidanceDisclaimer,
  monkeyBiteGuidance,
  snakeBiteGuidance,
} from '../data/biteGuidance'

interface BiteGuidanceSectionProps {
  /** Dashboard: wider grid. Triage: stacked under upload flow. */
  variant: 'dashboard' | 'triage'
}

function GuidanceCard({
  icon: Icon,
  accentClass,
  title,
  precautions,
  tips,
}: {
  icon: LucideIcon
  accentClass: string
  title: string
  precautions: readonly string[]
  tips: readonly string[]
}) {
  return (
    <div
      className={`rounded-xl border border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03] ${accentClass}`}
    >
      <div className="border-b border-surface-800 px-4 py-3 sm:px-5">
        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-white sm:text-base">
          <Icon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
          {title}
        </h3>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <AlertCircle className="h-3.5 w-3.5" aria-hidden />
            Precautions
          </p>
          <ul className="list-inside list-disc space-y-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
            {precautions.map((line, i) => (
              <li key={`p-${i}`} className="pl-0.5">
                {line}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden />
            Tips
          </p>
          <ul className="list-inside list-disc space-y-1.5 text-xs leading-relaxed text-slate-400 sm:text-sm">
            {tips.map((line, i) => (
              <li key={`t-${i}`} className="pl-0.5">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

export function BiteGuidanceSection({ variant }: BiteGuidanceSectionProps) {
  const isDashboard = variant === 'dashboard'

  return (
    <section
      className={`rounded-xl border border-surface-800 bg-surface-900/40 ring-1 ring-white/[0.03] ${isDashboard ? '' : 'w-full'}`}
    >
      <div className="border-b border-surface-800 px-4 py-4 sm:px-5">
        <h2 className="font-display text-base font-semibold text-white sm:text-lg">
          Precautions & tips before you act
        </h2>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Quick reference for snake and monkey bites—use alongside professional care.
        </p>
      </div>
      <div
        className={
          isDashboard
            ? 'grid gap-4 p-4 sm:grid-cols-2 sm:p-5'
            : 'grid gap-4 p-4 sm:p-5'
        }
      >
        <GuidanceCard
          icon={CircleAlert}
          accentClass="ring-inset ring-emerald-500/10"
          title={snakeBiteGuidance.title}
          precautions={snakeBiteGuidance.precautions}
          tips={snakeBiteGuidance.tips}
        />
        <GuidanceCard
          icon={PawPrint}
          accentClass="ring-inset ring-violet-500/10"
          title={monkeyBiteGuidance.title}
          precautions={monkeyBiteGuidance.precautions}
          tips={monkeyBiteGuidance.tips}
        />
      </div>
      <p className="border-t border-surface-800 px-4 py-3 text-[11px] leading-relaxed text-slate-500 sm:px-5">
        {guidanceDisclaimer}
      </p>
    </section>
  )
}
