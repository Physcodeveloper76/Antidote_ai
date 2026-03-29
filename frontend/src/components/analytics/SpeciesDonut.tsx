import { useEffect, useRef, useState } from 'react'
import type { SpeciesData } from '../../data/analytics'

interface SpeciesDonutProps {
  data: SpeciesData[]
  size?: number
}

export function SpeciesDonut({ data, size = 200 }: SpeciesDonutProps) {
  const [animate, setAnimate] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setAnimate(true)
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const total = data.reduce((sum, d) => sum + d.count, 0)
  const radius = size / 2 - 18
  const circumference = 2 * Math.PI * radius
  const strokeWidth = 26

  let accumulated = 0
  const segments = data.map((d) => {
    const pct = d.count / total
    const dashLength = pct * circumference
    const offset = accumulated * circumference
    accumulated += pct
    return { ...d, dashLength, offset, pct }
  })

  return (
    <div ref={ref} className="flex w-full flex-col items-center gap-6">
      {/* Donut */}
      <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="transition-transform duration-700"
          style={{ transform: animate ? 'rotate(-90deg)' : 'rotate(-90deg) scale(0.8)', opacity: animate ? 1 : 0 }}
        >
          <defs>
            {segments.map((s, i) => (
              <filter key={`glow-${i}`} id={`donut-glow-${i}`}>
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={s.glowColor} floodOpacity="0.8" />
              </filter>
            ))}
          </defs>
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(30,41,54,0.8)"
            strokeWidth={strokeWidth}
          />
          {/* Segments */}
          {segments.map((s, i) => (
            <circle
              key={s.name}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={s.color}
              strokeWidth={hoveredIndex === i ? strokeWidth + 6 : strokeWidth}
              strokeLinecap="butt"
              strokeDasharray={`${animate ? s.dashLength : 0} ${circumference}`}
              strokeDashoffset={-s.offset}
              filter={hoveredIndex === i ? `url(#donut-glow-${i})` : undefined}
              className="cursor-pointer transition-all duration-700"
              style={{ transitionDelay: `${i * 100}ms` }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          ))}
        </svg>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="font-display text-2xl font-bold tracking-tight text-white">
            {total.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500">total cases</p>
        </div>
      </div>

      {/* Legend — always single-column, compact */}
      <div className="grid w-full grid-cols-1 gap-1">
        {segments.map((s, i) => (
          <button
            key={s.name}
            type="button"
            className={[
              'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition-colors',
              hoveredIndex === i
                ? 'bg-white/5 ring-1 ring-white/10'
                : 'hover:bg-white/[0.03]',
            ].join(' ')}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: s.color, boxShadow: `0 0 6px ${s.glowColor}` }}
            />
            <span className="flex min-w-0 flex-1 items-baseline justify-between gap-2">
              <span className="truncate text-xs text-slate-300">{s.name}</span>
              <span className="shrink-0 text-[11px] tabular-nums text-slate-500">
                {s.count} · {Math.round(s.pct * 100)}%
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
