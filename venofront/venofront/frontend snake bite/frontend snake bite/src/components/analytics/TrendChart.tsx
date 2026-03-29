import { useEffect, useRef, useState } from 'react'
import type { MonthlyTrend } from '../../data/analytics'

interface TrendChartProps {
  data: MonthlyTrend[]
  height?: number
}

export function TrendChart({ data, height = 280 }: TrendChartProps) {
  const [animate, setAnimate] = useState(false)
  const ref = useRef<SVGSVGElement>(null)
  const [tooltip, setTooltip] = useState<{
    visible: boolean
    x: number
    y: number
    data: MonthlyTrend | null
  }>({ visible: false, x: 0, y: 0, data: null })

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

  const padding = { top: 40, right: 20, bottom: 40, left: 45 }
  const chartW = 700
  const chartH = height
  const innerW = chartW - padding.left - padding.right
  const innerH = chartH - padding.top - padding.bottom

  const maxVal = Math.max(...data.map((d) => d.total)) * 1.1
  const xStep = innerW / (data.length - 1)

  const toX = (i: number) => padding.left + i * xStep
  const toY = (v: number) => padding.top + innerH - (v / maxVal) * innerH

  // Build paths
  const totalPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(d.total)}`).join(' ')
  const snakePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(d.snakeBites)}`).join(' ')
  const monkeyPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(d.monkeyBites)}`).join(' ')

  // Area fill for total
  const totalArea =
    totalPath +
    ` L${toX(data.length - 1)},${padding.top + innerH} L${padding.left},${padding.top + innerH} Z`

  // Grid lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const v = Math.round(maxVal * frac)
    const y = toY(v)
    return { v, y }
  })

  return (
    <div className="relative w-full overflow-x-auto">
      <svg
        ref={ref}
        viewBox={`0 0 ${chartW} ${chartH}`}
        className="w-full min-w-[500px]"
        style={{ height: 'auto', maxHeight: `${height}px` }}
      >
        <defs>
          <linearGradient id="totalAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(20, 184, 166)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(20, 184, 166)" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="totalLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Grid */}
        {gridLines.map(({ v, y }) => (
          <g key={v}>
            <line
              x1={padding.left}
              y1={y}
              x2={chartW - padding.right}
              y2={y}
              stroke="rgba(100,116,139,0.12)"
              strokeDasharray="4 4"
            />
            <text
              x={padding.left - 8}
              y={y + 4}
              textAnchor="end"
              fill="rgba(148,163,184,0.6)"
              fontSize="10"
              fontFamily="inherit"
            >
              {v}
            </text>
          </g>
        ))}

        {/* X labels */}
        {data.map((d, i) => (
          <text
            key={d.shortMonth}
            x={toX(i)}
            y={chartH - 8}
            textAnchor="middle"
            fill="rgba(148,163,184,0.7)"
            fontSize="11"
            fontFamily="inherit"
          >
            {d.shortMonth}
          </text>
        ))}

        {/* Area fill */}
        <path
          d={totalArea}
          fill="url(#totalAreaGrad)"
          className="transition-opacity duration-1000"
          style={{ opacity: animate ? 1 : 0 }}
        />

        {/* Lines */}
        <path
          d={totalPath}
          fill="none"
          stroke="url(#totalLineGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
          className="transition-all duration-1000"
          style={{
            strokeDasharray: animate ? 'none' : '2000',
            strokeDashoffset: animate ? '0' : '2000',
            opacity: animate ? 1 : 0,
          }}
        />
        <path
          d={snakePath}
          fill="none"
          stroke="#f59e0b"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 3"
          className="transition-all duration-1200"
          style={{ opacity: animate ? 0.8 : 0 }}
        />
        <path
          d={monkeyPath}
          fill="none"
          stroke="#8b5cf6"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="6 3"
          className="transition-all duration-1200"
          style={{ opacity: animate ? 0.8 : 0 }}
        />

        {/* Data points & hover zones */}
        {data.map((d, i) => (
          <g key={d.shortMonth + '-pts'}>
            {/* Hover zone */}
            <rect
              x={toX(i) - xStep / 2}
              y={padding.top}
              width={xStep}
              height={innerH}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() =>
                setTooltip({ visible: true, x: toX(i), y: toY(d.total), data: d })
              }
              onMouseLeave={() => setTooltip((t) => ({ ...t, visible: false }))}
            />
            {/* Total dot */}
            <circle
              cx={toX(i)}
              cy={toY(d.total)}
              r={animate ? 4 : 0}
              fill="#0a0a0a"
              stroke="#14b8a6"
              strokeWidth="2"
              className="transition-all duration-500"
              style={{ transitionDelay: `${i * 60}ms` }}
            />
            {/* Snake dot */}
            <circle
              cx={toX(i)}
              cy={toY(d.snakeBites)}
              r={animate ? 3 : 0}
              fill="#f59e0b"
              className="transition-all duration-500"
              style={{ transitionDelay: `${i * 60 + 200}ms` }}
            />
            {/* Monkey dot */}
            <circle
              cx={toX(i)}
              cy={toY(d.monkeyBites)}
              r={animate ? 3 : 0}
              fill="#8b5cf6"
              className="transition-all duration-500"
              style={{ transitionDelay: `${i * 60 + 400}ms` }}
            />
          </g>
        ))}

        {/* Tooltip — positioned BELOW the data point */}
        {tooltip.visible && tooltip.data && (() => {
          const tooltipW = 152
          const tooltipH = 68
          const gap = 12
          // Place below the data point
          const ty = tooltip.y + gap
          // Clamp X so tooltip stays within SVG bounds
          const tx = Math.max(tooltipW / 2 + 4, Math.min(tooltip.x, chartW - tooltipW / 2 - 4))
          return (
            <g>
              <line
                x1={tooltip.x}
                y1={padding.top}
                x2={tooltip.x}
                y2={padding.top + innerH}
                stroke="rgba(148,163,184,0.3)"
                strokeDasharray="3 3"
              />
              <rect
                x={tx - tooltipW / 2}
                y={ty}
                width={tooltipW}
                height={tooltipH}
                rx="8"
                fill="rgba(10,10,10,0.95)"
                stroke="rgba(45,212,191,0.3)"
                strokeWidth="1"
              />
              <text x={tx} y={ty + 18} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600">
                {tooltip.data.month}
              </text>
              <text x={tx} y={ty + 34} textAnchor="middle" fill="#14b8a6" fontSize="10">
                Total: {tooltip.data.total}
              </text>
              <text x={tx - 30} y={ty + 52} textAnchor="middle" fill="#10b981" fontSize="9">
                🐍 {tooltip.data.snakeBites}
              </text>
              <text x={tx + 30} y={ty + 52} textAnchor="middle" fill="#8b5cf6" fontSize="9">
                🐒 {tooltip.data.monkeyBites}
              </text>
            </g>
          )
        })()}
      </svg>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-gradient-to-r from-teal-500 to-cyan-400" />
          Total incidents
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-amber-500" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #f59e0b 0 6px, transparent 6px 9px)' }} />
          Snake bites
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-violet-500" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #8b5cf6 0 6px, transparent 6px 9px)' }} />
          Monkey bites
        </span>
      </div>
    </div>
  )
}
