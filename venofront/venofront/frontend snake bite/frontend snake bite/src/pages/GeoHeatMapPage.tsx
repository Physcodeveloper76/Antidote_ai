import { useEffect, useRef, useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import {
  Filter,
  Info,
  Layers,
  MapPin,
  RefreshCw,
} from 'lucide-react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// ─── Maharashtra District heat data ──────────────────────────────────────────
// Each point: [lat, lng, intensity 0-1]
const SNAKE_SPOTS: [number, number, number][] = [
  // Vidarbha (high snake zone)
  [20.7002, 78.4433, 0.95], // Amravati
  [20.7333, 78.7000, 0.90],
  [20.6200, 79.0000, 0.85],
  [21.1458, 79.0882, 0.92], // Nagpur
  [21.2000, 79.1500, 0.88],
  [21.0800, 78.8200, 0.80],
  [20.9000, 78.6000, 0.82],
  [20.4500, 78.9500, 0.87],
  [20.5500, 79.3000, 0.78],
  [21.3500, 78.1300, 0.72], // Buldana
  [20.8800, 77.7500, 0.75],
  [20.3000, 77.9000, 0.70],
  // Marathwada
  [19.8762, 75.3433, 0.80], // Aurangabad
  [19.7500, 75.6000, 0.76],
  [18.4088, 76.5604, 0.74], // Latur
  [17.9000, 76.4500, 0.78],
  [18.0500, 76.0000, 0.68],
  [18.7500, 75.7000, 0.72],
  [18.5000, 75.0000, 0.65],
  // Konkan & Ghat Regions
  [16.7749, 73.9863, 0.88], // Ratnagiri
  [16.5000, 73.6000, 0.85],
  [15.9000, 73.7000, 0.80],
  [17.6805, 73.5677, 0.75], // Sindhudurg
  [17.4500, 73.8200, 0.70],
  [19.2183, 73.0933, 0.72], // Thane forests
  [19.5000, 73.2000, 0.68],
  // Western Ghats / Nashik belt
  [20.0112, 73.7898, 0.82], // Nashik
  [19.9000, 74.1000, 0.78],
  [20.2000, 73.4000, 0.75],
  [19.5500, 74.5000, 0.70],
  // Pune fringe / Satara
  [17.6805, 74.0183, 0.70], // Satara
  [17.4000, 73.9000, 0.75],
  [18.5204, 73.8567, 0.62], // Pune outskirts
  [18.1500, 74.1000, 0.65],
  [18.3000, 73.7000, 0.60],
  // Kolhapur
  [16.7050, 74.2433, 0.72],
  [16.4500, 74.0000, 0.68],
  [16.9000, 74.5000, 0.65],
]

const MONKEY_SPOTS: [number, number, number][] = [
  // Urban / Peri-urban Pune
  [18.5204, 73.8567, 0.92], // Pune
  [18.6500, 73.8000, 0.85],
  [18.4000, 73.9500, 0.80],
  [18.5800, 73.7200, 0.78],
  // Mumbai Metro
  [19.0760, 72.8777, 0.90], // Mumbai
  [19.1500, 72.9000, 0.88],
  [19.0000, 72.8000, 0.84],
  [18.9500, 72.8200, 0.75],
  // Nashik urban belt
  [20.0112, 73.7898, 0.88],
  [20.1000, 73.8500, 0.83],
  [20.0500, 73.6500, 0.79],
  // Nagpur city / heritage
  [21.1458, 79.0882, 0.80],
  [21.2200, 79.0500, 0.76],
  [21.0500, 79.2000, 0.72],
  // Kolhapur temples
  [16.7050, 74.2433, 0.85],
  [16.7800, 74.3000, 0.80],
  [16.6200, 74.2100, 0.76],
  // Aurangabad / Ellora
  [19.8762, 75.3433, 0.88],
  [20.0300, 75.2000, 0.84], // Ellora caves
  [19.9000, 75.5000, 0.75],
  // Mahabaleshwar / hill stations
  [17.9238, 73.6585, 0.82],
  [17.8500, 73.7000, 0.78],
  [17.9800, 73.5500, 0.75],
  // Trimbakeshwar / Shirdi belt
  [19.9400, 73.5300, 0.80],
  [19.7684, 74.4776, 0.72], // Shirdi
  [19.7200, 74.5200, 0.68],
  // Solapur
  [17.6805, 75.9064, 0.70],
  [17.7500, 75.8500, 0.65],
  // Amravati periurban
  [20.9333, 77.7667, 0.75],
  [20.8500, 77.6500, 0.70],
  // Sangli / Miraj
  [16.8524, 74.5815, 0.72],
  [16.7800, 74.6500, 0.68],
]

// ─── Types ────────────────────────────────────────────────────────────────────
type AnimalFilter = 'both' | 'snake' | 'monkey'
type IntensityFilter = 'all' | 'high' | 'medium' | 'low'
type SeasonFilter = 'all' | 'summer' | 'monsoon' | 'winter'

interface HotspotStat {
  label: string
  value: string
  color: string
}

// ─── Seasonal intensity multipliers ──────────────────────────────────────────
const SEASON_SNAKE: Record<SeasonFilter, number> = {
  all: 1,
  summer: 1.25,
  monsoon: 1.1,
  winter: 0.55,
}
const SEASON_MONKEY: Record<SeasonFilter, number> = {
  all: 1,
  summer: 1.15,
  monsoon: 0.9,
  winter: 1.05,
}

function applyFilters(
  spots: [number, number, number][],
  intensity: IntensityFilter,
  seasonMult: number
): [number, number, number][] {
  return spots
    .map(([lat, lng, w]): [number, number, number] => [lat, lng, Math.min(w * seasonMult, 1)])
    .filter(([, , w]) => {
      if (intensity === 'high') return w >= 0.75
      if (intensity === 'medium') return w >= 0.5 && w < 0.75
      if (intensity === 'low') return w < 0.5
      return true
    })
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GeoHeatMapPage() {
  const { theme } = useTheme()
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMap = useRef<L.Map | null>(null)
  const snakeLayer = useRef<any>(null)
  const monkeyLayer = useRef<any>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)

  const [animal, setAnimal] = useState<AnimalFilter>('both')
  const [intensity, setIntensity] = useState<IntensityFilter>('all')
  const [season, setSeason] = useState<SeasonFilter>('all')
  const [showLegend, setShowLegend] = useState(true)
  const [mapReady, setMapReady] = useState(false)

  // ── Initialise Leaflet map once ───────────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return

    const map = L.map(mapRef.current, {
      center: [19.7515, 75.7139], // Maharashtra centre
      zoom: 7,
      zoomControl: true,
      attributionControl: false,
    })

    leafletMap.current = map

    const darkTile = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    const lightTile = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'

    tileLayerRef.current = L.tileLayer(theme === 'dark' ? darkTile : lightTile, {
      maxZoom: 14,
      subdomains: 'abcd',
    }).addTo(map)

    // Attribution small
    L.control.attribution({ prefix: '© OpenStreetMap · © CARTO' }).addTo(map)

    setMapReady(true)

    return () => {
      map.remove()
      leafletMap.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Switch tile layer on theme change ────────────────────────────────────
  useEffect(() => {
    if (!leafletMap.current || !tileLayerRef.current) return
    const darkTile = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    const lightTile = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png'
    tileLayerRef.current.setUrl(theme === 'dark' ? darkTile : lightTile)
  }, [theme])

  // ── Render / update heatmap layers ───────────────────────────────────────
  useEffect(() => {
    if (!mapReady || !leafletMap.current) return

    const map = leafletMap.current

    // Dynamically import leaflet.heat (no TS types shipped — cast to any)
    import('leaflet.heat' as any).then(() => {
      const H = (L as any).heatLayer

      // Remove old layers
      if (snakeLayer.current) { map.removeLayer(snakeLayer.current); snakeLayer.current = null }
      if (monkeyLayer.current) { map.removeLayer(monkeyLayer.current); monkeyLayer.current = null }

      const snakeMult = SEASON_SNAKE[season]
      const monkeyMult = SEASON_MONKEY[season]

      if (animal !== 'monkey') {
        const pts = applyFilters(SNAKE_SPOTS, intensity, snakeMult)
        if (pts.length) {
          snakeLayer.current = H(pts, {
            radius: 30,
            blur: 22,
            maxZoom: 10,
            max: 1.0,
            gradient: { 0.2: '#22c55e', 0.45: '#eab308', 0.7: '#f97316', 1.0: '#ef4444' },
          }).addTo(map)
        }
      }

      if (animal !== 'snake') {
        const pts = applyFilters(MONKEY_SPOTS, intensity, monkeyMult)
        if (pts.length) {
          monkeyLayer.current = H(pts, {
            radius: 28,
            blur: 20,
            maxZoom: 10,
            max: 1.0,
            gradient: { 0.2: '#a78bfa', 0.45: '#818cf8', 0.7: '#6366f1', 1.0: '#4f46e5' },
          }).addTo(map)
        }
      }
    })
  }, [mapReady, animal, intensity, season])

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats: HotspotStat[] = [
    {
      label: 'Snake Hotspots',
      value: applyFilters(SNAKE_SPOTS, intensity, SEASON_SNAKE[season]).length.toString(),
      color: 'text-red-500',
    },
    {
      label: 'Monkey Hotspots',
      value: applyFilters(MONKEY_SPOTS, intensity, SEASON_MONKEY[season]).length.toString(),
      color: 'text-violet-500',
    },
    {
      label: 'Districts Covered',
      value: '36',
      color: 'text-teal-500',
    },
    {
      label: 'Critical Zones',
      value: applyFilters([...SNAKE_SPOTS, ...MONKEY_SPOTS], 'high', Math.max(SEASON_SNAKE[season], SEASON_MONKEY[season])).length.toString(),
      color: 'text-orange-500',
    },
  ]

  const cardBase = theme === 'dark'
    ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03]'
    : 'border-slate-200 bg-white shadow-sm'

  const filterBtn = (active: boolean) =>
    active
      ? 'bg-teal-500/20 text-teal-400 ring-2 ring-teal-500/40 font-black'
      : theme === 'dark'
        ? 'bg-surface-800/60 text-slate-400 ring-1 ring-surface-700 hover:text-slate-200'
        : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-200'

  return (
    <div className="space-y-5">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className={`rounded-2xl border p-5 ${cardBase}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="h-4 w-4 text-teal-500" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-500">Maharashtra · Wildlife Bite Atlas</span>
            </div>
            <h2 className={`font-display text-xl font-black ${theme === 'dark' ? 'text-text-primary' : 'text-slate-900'}`}>
              Geo Heat Map
            </h2>
            <p className={`text-sm font-medium mt-0.5 ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
              Incident density of snake &amp; monkey bites across all 36 districts
            </p>
          </div>

          {/* Stat pills */}
          <div className="flex flex-wrap gap-2">
            {stats.map((s) => (
              <div
                key={s.label}
                className={`rounded-xl px-4 py-2 ring-1 text-center ${
                  theme === 'dark' ? 'bg-surface-800/60 ring-white/5' : 'bg-slate-50 ring-slate-100'
                }`}
              >
                <p className={`text-xl font-black tabular-nums ${s.color}`}>{s.value}</p>
                <p className={`text-[9px] font-black uppercase tracking-wider ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Filters ──────────────────────────────────────────────────────── */}
      <div className={`rounded-2xl border p-5 ${cardBase}`}>
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4 w-4 text-amber-500" />
          <span className={`text-sm font-black uppercase tracking-wider ${theme === 'dark' ? 'text-text-primary' : 'text-slate-700'}`}>
            Filters
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {/* Animal filter */}
          <div>
            <p className={`mb-2 text-[10px] font-black uppercase tracking-[0.18em] ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
              🐾 Animal Type
            </p>
            <div className="flex gap-2 flex-wrap">
              {(['both', 'snake', 'monkey'] as AnimalFilter[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setAnimal(v)}
                  className={`rounded-lg px-3 py-2 text-xs transition-all ${filterBtn(animal === v)}`}
                >
                  {v === 'both' ? '🐍🐒 Both' : v === 'snake' ? '🐍 Snake' : '🐒 Monkey'}
                </button>
              ))}
            </div>
          </div>

          {/* Intensity filter */}
          <div>
            <p className={`mb-2 text-[10px] font-black uppercase tracking-[0.18em] ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
              🔥 Risk Intensity
            </p>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'high', 'medium', 'low'] as IntensityFilter[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setIntensity(v)}
                  className={`rounded-lg px-3 py-2 text-xs capitalize transition-all ${filterBtn(intensity === v)}`}
                >
                  {v === 'all' ? 'All' : v === 'high' ? '🔴 High' : v === 'medium' ? '🟡 Medium' : '🟢 Low'}
                </button>
              ))}
            </div>
          </div>

          {/* Season filter */}
          <div>
            <p className={`mb-2 text-[10px] font-black uppercase tracking-[0.18em] ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
              🌤 Season
            </p>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'summer', 'monsoon', 'winter'] as SeasonFilter[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setSeason(v)}
                  className={`rounded-lg px-3 py-2 text-xs capitalize transition-all ${filterBtn(season === v)}`}
                >
                  {v === 'all' ? 'Year-round' : v === 'summer' ? '☀️ Summer' : v === 'monsoon' ? '🌧 Monsoon' : '❄️ Winter'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Map container ────────────────────────────────────────────────── */}
      <div className={`relative rounded-2xl border overflow-hidden ${cardBase}`} style={{ height: '520px' }}>
        {/* Map */}
        <div ref={mapRef} className="h-full w-full" />

        {/* Legend overlay */}
        {showLegend && (
          <div className={`absolute bottom-4 right-4 z-[1000] rounded-2xl border p-4 shadow-2xl min-w-[180px] ${
            theme === 'dark' ? 'border-surface-700 bg-surface-900/90 backdrop-blur-md' : 'border-slate-200 bg-white/90 backdrop-blur-md'
          }`}>
            <p className={`text-[10px] font-black uppercase tracking-[0.18em] mb-3 ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
              Legend
            </p>

            {(animal === 'both' || animal === 'snake') && (
              <div className="mb-3">
                <p className={`text-xs font-black mb-1.5 ${theme === 'dark' ? 'text-text-primary' : 'text-slate-700'}`}>🐍 Snake Bites</p>
                <div className="flex h-2.5 rounded-full overflow-hidden">
                  <div className="flex-1 bg-green-500" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-orange-400" />
                  <div className="flex-1 bg-red-500" />
                </div>
                <div className="flex justify-between text-[8px] font-bold mt-1 text-text-muted">
                  <span>Low</span><span>High</span>
                </div>
              </div>
            )}

            {(animal === 'both' || animal === 'monkey') && (
              <div>
                <p className={`text-xs font-black mb-1.5 ${theme === 'dark' ? 'text-text-primary' : 'text-slate-700'}`}>🐒 Monkey Bites</p>
                <div className="flex h-2.5 rounded-full overflow-hidden">
                  <div className="flex-1 bg-violet-300" />
                  <div className="flex-1 bg-violet-400" />
                  <div className="flex-1 bg-indigo-500" />
                  <div className="flex-1 bg-indigo-700" />
                </div>
                <div className="flex justify-between text-[8px] font-bold mt-1 text-text-muted">
                  <span>Low</span><span>High</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Toggle legend button */}
        <button
          onClick={() => setShowLegend((v) => !v)}
          className={`absolute bottom-4 left-4 z-[1000] flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black shadow-lg transition-all ${
            theme === 'dark'
              ? 'bg-surface-800 text-text-primary hover:bg-surface-700 border border-surface-700'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <Info className="h-3.5 w-3.5" />
          {showLegend ? 'Hide Legend' : 'Show Legend'}
        </button>

        {/* Reset view button */}
        <button
          onClick={() => leafletMap.current?.setView([19.7515, 75.7139], 7)}
          className={`absolute top-4 right-4 z-[1000] flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black shadow-lg transition-all ${
            theme === 'dark'
              ? 'bg-surface-800 text-text-primary hover:bg-surface-700 border border-surface-700'
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reset View
        </button>

        {/* Maharashtra label */}
        <div className={`absolute top-4 left-4 z-[1000] flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-black shadow-lg pointer-events-none ${
          theme === 'dark' ? 'bg-teal-900/80 text-teal-300 border border-teal-500/30' : 'bg-teal-50 text-teal-700 border border-teal-200'
        }`}>
          <MapPin className="h-3.5 w-3.5" />
          Maharashtra, India
        </div>
      </div>

      {/* ── Info cards ───────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Snake info */}
        {(animal === 'both' || animal === 'snake') && (
          <div className={`rounded-2xl border p-5 ${cardBase}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-xl">🐍</div>
              <div>
                <p className={`font-black text-sm ${theme === 'dark' ? 'text-text-primary' : 'text-slate-800'}`}>Snake Bite Zones</p>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
                  Heat gradient · red-orange-yellow-green
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                { zone: 'Vidarbha belt', dist: 'Nagpur, Amravati, Yavatmal', risk: 'Critical', color: 'text-red-500 bg-red-500/10' },
                { zone: 'Konkan Ghats', dist: 'Ratnagiri, Sindhudurg', risk: 'High', color: 'text-orange-500 bg-orange-500/10' },
                { zone: 'Nashik–Dhule', dist: 'Nashik, Jalgaon', risk: 'High', color: 'text-orange-500 bg-orange-500/10' },
                { zone: 'Marathwada', dist: 'Aurangabad, Latur', risk: 'Moderate', color: 'text-yellow-600 bg-yellow-500/10' },
              ].map((z) => (
                <div key={z.zone} className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${theme === 'dark' ? 'bg-surface-800/50' : 'bg-slate-50'}`}>
                  <div>
                    <p className={`text-xs font-black ${theme === 'dark' ? 'text-text-primary' : 'text-slate-700'}`}>{z.zone}</p>
                    <p className={`text-[10px] font-medium ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>{z.dist}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${z.color}`}>{z.risk}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Monkey info */}
        {(animal === 'both' || animal === 'monkey') && (
          <div className={`rounded-2xl border p-5 ${cardBase}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-xl">🐒</div>
              <div>
                <p className={`font-black text-sm ${theme === 'dark' ? 'text-text-primary' : 'text-slate-800'}`}>Monkey Bite Zones</p>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>
                  Heat gradient · indigo-violet
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                { zone: 'Pune Metro', dist: 'Pune, Pimpri-Chinchwad', risk: 'Critical', color: 'text-red-500 bg-red-500/10' },
                { zone: 'Mumbai & Thane', dist: 'Mumbai, Thane', risk: 'High', color: 'text-orange-500 bg-orange-500/10' },
                { zone: 'Kolhapur Temples', dist: 'Kolhapur, Sangli', risk: 'High', color: 'text-orange-500 bg-orange-500/10' },
                { zone: 'Nashik Pilgrimage', dist: 'Nashik, Trimbakeshwar', risk: 'Moderate', color: 'text-yellow-600 bg-yellow-500/10' },
              ].map((z) => (
                <div key={z.zone} className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${theme === 'dark' ? 'bg-surface-800/50' : 'bg-slate-50'}`}>
                  <div>
                    <p className={`text-xs font-black ${theme === 'dark' ? 'text-text-primary' : 'text-slate-700'}`}>{z.zone}</p>
                    <p className={`text-[10px] font-medium ${theme === 'dark' ? 'text-text-muted' : 'text-slate-500'}`}>{z.dist}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${z.color}`}>{z.risk}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
