import type { DistrictStat } from '../../data/analytics'

interface DistrictTableProps {
  data: DistrictStat[]
}

export function DistrictTable({ data }: DistrictTableProps) {
  const maxRisk = Math.max(...data.map((d) => d.riskIndex))

  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[580px] text-sm">
        <thead>
          <tr className="border-b border-surface-800">
            <th className="py-3 pl-1 pr-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
              District
            </th>
            <th className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
              Snake
            </th>
            <th className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
              Monkey
            </th>
            <th className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
              Total
            </th>
            <th className="px-3 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
              Fatal
            </th>
            <th className="py-3 pl-3 pr-1 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
              Risk Index
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-800/50">
          {data.map((d) => {
            const riskPct = (d.riskIndex / maxRisk) * 100
            const riskColor =
              d.riskIndex >= 85
                ? 'from-red-500/60 to-red-500/10'
                : d.riskIndex >= 65
                  ? 'from-orange-500/50 to-orange-500/10'
                  : 'from-amber-500/40 to-amber-500/10'
            const riskText =
              d.riskIndex >= 85
                ? 'text-red-400'
                : d.riskIndex >= 65
                  ? 'text-orange-400'
                  : 'text-amber-400'

            return (
              <tr
                key={d.district}
                className="transition-colors hover:bg-white/[0.02]"
              >
                <td className="py-3 pl-1 pr-3 font-medium text-slate-200">
                  {d.district}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-emerald-400">
                  {d.snakeBites}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-violet-400">
                  {d.monkeyBites}
                </td>
                <td className="px-3 py-3 text-right tabular-nums font-semibold text-white">
                  {d.totalCases}
                </td>
                <td className="px-3 py-3 text-right tabular-nums">
                  <span className={d.fatalities >= 8 ? 'font-semibold text-red-400' : 'text-slate-400'}>
                    {d.fatalities}
                  </span>
                </td>
                <td className="py-3 pl-3 pr-1">
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-800">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${riskColor} transition-all duration-700`}
                        style={{ width: `${riskPct}%` }}
                      />
                    </div>
                    <span className={`w-6 text-right text-xs font-semibold tabular-nums ${riskText}`}>
                      {d.riskIndex}
                    </span>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
