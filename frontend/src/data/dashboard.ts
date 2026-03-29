export interface Facility {
  id: string
  name: string
  distanceKm: number
  address: string
  hasAntivenom: boolean
  hasRabiesPEP: boolean
  phone: string
}

export interface HotspotAlert {
  id: string
  title: string
  region: string
  level: 'critical' | 'high' | 'watch'
  detail: string
  updatedAt: string
}

export interface HotspotCell {
  id: string
  label: string
  intensity: number
  x: string
  y: string
}

export const kpiStats = [
  {
    label: 'Telemetry pings (24h)',
    value: '47',
    delta: '+12%',
    positive: true,
    hint: 'vs. prior day',
  },
  {
    label: 'High-risk grid cells',
    value: '23',
    delta: '+3',
    positive: false,
    hint: 'predictive model',
  },
  {
    label: 'Anti-venom stock OK',
    value: '18 / 22',
    delta: '4 low',
    positive: false,
    hint: 'facilities surveyed',
  },
  {
    label: 'Mean triage time',
    value: '6.2 min',
    delta: '-1.1 min',
    positive: true,
    hint: 'AI-assisted routing',
  },
] as const

export const facilities: Facility[] = [
  {
    id: 'F-01',
    name: 'District Hospital Trauma & Toxicology',
    distanceKm: 4.2,
    address: 'NH-6 corridor, Wardha',
    hasAntivenom: true,
    hasRabiesPEP: true,
    phone: '+91 74281 20400',
  },
  {
    id: 'F-02',
    name: 'Rural PHC — Antivenom nodal',
    distanceKm: 11.7,
    address: 'Seloo block, Wardha',
    hasAntivenom: true,
    hasRabiesPEP: false,
    phone: '+91 74281 21502',
  },
  {
    id: 'F-03',
    name: 'Taluka Health Centre',
    distanceKm: 18.4,
    address: 'Arvi, Wardha',
    hasAntivenom: false,
    hasRabiesPEP: true,
    phone: '+91 74281 22311',
  },
]

export const hotspotAlerts: HotspotAlert[] = [
  {
    id: 'A-12',
    title: 'Elevated snakebite clustering',
    region: 'Wardha — cotton belt (east)',
    level: 'critical',
    detail:
      'Model flags 2.4× baseline; correlate with harvest activity and recent rainfall.',
    updatedAt: '28 Mar, 09:30',
  },
  {
    id: 'A-11',
    title: 'Monkey bite uptick near orchards',
    region: 'Nashik — grape-growing pockets',
    level: 'high',
    detail: 'PEP demand spike; push outreach to farm cooperatives.',
    updatedAt: '27 Mar, 16:00',
  },
  {
    id: 'A-09',
    title: 'Watch: forest-adjacent hamlets',
    region: 'Gadchiroli — corridor B',
    level: 'watch',
    detail: 'Seasonal migration pattern; pre-position antivenom at nodal PHCs.',
    updatedAt: '26 Mar, 11:45',
  },
]

export const heatmapCells: HotspotCell[] = [
  { id: 'h1', label: 'Wardha E', intensity: 0.95, x: '68%', y: '42%' },
  { id: 'h2', label: 'Chandrapur S', intensity: 0.78, x: '52%', y: '58%' },
  { id: 'h3', label: 'Nashik R', intensity: 0.62, x: '28%', y: '35%' },
  { id: 'h4', label: 'Gadchiroli', intensity: 0.55, x: '78%', y: '22%' },
  { id: 'h5', label: 'Yavatmal W', intensity: 0.48, x: '45%', y: '48%' },
]

export const symptomProfile = [
  { symptom: 'Progressive swelling / pain', weight: 0.92, category: 'Local' },
  { symptom: 'Ptosis / neuro signs', weight: 0.71, category: 'Neuro' },
  { symptom: 'Hypotension / bleeding', weight: 0.44, category: 'Hemotoxic' },
  { symptom: 'Fever within 6h (monkey)', weight: 0.38, category: 'Infection risk' },
]
