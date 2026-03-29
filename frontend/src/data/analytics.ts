// ── Monthly incident trend data (last 12 months) ──────────────────────
export interface MonthlyTrend {
  month: string
  shortMonth: string
  snakeBites: number
  monkeyBites: number
  total: number
}

export const monthlyTrends: MonthlyTrend[] = [
  { month: 'April 2025', shortMonth: 'Apr', snakeBites: 42, monkeyBites: 18, total: 60 },
  { month: 'May 2025', shortMonth: 'May', snakeBites: 58, monkeyBites: 22, total: 80 },
  { month: 'June 2025', shortMonth: 'Jun', snakeBites: 95, monkeyBites: 31, total: 126 },
  { month: 'July 2025', shortMonth: 'Jul', snakeBites: 134, monkeyBites: 38, total: 172 },
  { month: 'August 2025', shortMonth: 'Aug', snakeBites: 156, monkeyBites: 42, total: 198 },
  { month: 'September 2025', shortMonth: 'Sep', snakeBites: 143, monkeyBites: 35, total: 178 },
  { month: 'October 2025', shortMonth: 'Oct', snakeBites: 112, monkeyBites: 29, total: 141 },
  { month: 'November 2025', shortMonth: 'Nov', snakeBites: 67, monkeyBites: 21, total: 88 },
  { month: 'December 2025', shortMonth: 'Dec', snakeBites: 31, monkeyBites: 14, total: 45 },
  { month: 'January 2026', shortMonth: 'Jan', snakeBites: 22, monkeyBites: 11, total: 33 },
  { month: 'February 2026', shortMonth: 'Feb', snakeBites: 28, monkeyBites: 15, total: 43 },
  { month: 'March 2026', shortMonth: 'Mar', snakeBites: 47, monkeyBites: 19, total: 66 },
]

// ── Species distribution ──────────────────────────────────────────────
export interface SpeciesData {
  name: string
  count: number
  color: string
  glowColor: string
  percentage: number
}

export const speciesDistribution: SpeciesData[] = [
  { name: 'Russell\'s Viper', count: 312, color: '#ef4444', glowColor: 'rgba(239,68,68,0.4)', percentage: 34 },
  { name: 'Indian Cobra', count: 198, color: '#f59e0b', glowColor: 'rgba(245,158,11,0.4)', percentage: 22 },
  { name: 'Common Krait', count: 156, color: '#8b5cf6', glowColor: 'rgba(139,92,246,0.4)', percentage: 17 },
  { name: 'Saw-scaled Viper', count: 112, color: '#ec4899', glowColor: 'rgba(236,72,153,0.4)', percentage: 12 },
  { name: 'Monkey (Rhesus)', count: 89, color: '#06b6d4', glowColor: 'rgba(6,182,212,0.4)', percentage: 10 },
  { name: 'Non-venomous / Other', count: 48, color: '#64748b', glowColor: 'rgba(100,116,139,0.4)', percentage: 5 },
]

// ── KPI counters ──────────────────────────────────────────────────────
export interface KpiCounter {
  id: string
  label: string
  value: number
  suffix?: string
  prefix?: string
  decimals?: number
  delta: string
  deltaPositive: boolean
  hint: string
  color: string
  bgGradient: string
  borderColor: string
  iconBg: string
}

export const kpiCounters: KpiCounter[] = [
  {
    id: 'total-cases',
    label: 'Total Cases (YTD)',
    value: 1230,
    delta: '+18.4%',
    deltaPositive: false,
    hint: 'vs. same period last year',
    color: 'text-orange-300',
    bgGradient: 'from-orange-950/60 to-transparent',
    borderColor: 'border-orange-500/20',
    iconBg: 'bg-orange-500/15',
  },
  {
    id: 'lives-saved',
    label: 'Lives Saved',
    value: 847,
    delta: '+24.2%',
    deltaPositive: true,
    hint: 'through early AI triage',
    color: 'text-emerald-300',
    bgGradient: 'from-emerald-950/60 to-transparent',
    borderColor: 'border-emerald-500/20',
    iconBg: 'bg-emerald-500/15',
  },
  {
    id: 'avg-response',
    label: 'Avg Response Time',
    value: 4.7,
    suffix: ' min',
    decimals: 1,
    delta: '-2.1 min',
    deltaPositive: true,
    hint: 'hospital arrival from alert',
    color: 'text-teal-300',
    bgGradient: 'from-teal-950/60 to-transparent',
    borderColor: 'border-teal-500/20',
    iconBg: 'bg-teal-500/15',
  },
  {
    id: 'detection-accuracy',
    label: 'AI Detection Rate',
    value: 96.8,
    suffix: '%',
    decimals: 1,
    delta: '+3.1%',
    deltaPositive: true,
    hint: 'species identification accuracy',
    color: 'text-violet-300',
    bgGradient: 'from-violet-950/60 to-transparent',
    borderColor: 'border-violet-500/20',
    iconBg: 'bg-violet-500/15',
  },
]

// ── Recent incidents feed ─────────────────────────────────────────────
export interface Incident {
  id: string
  type: 'snake' | 'monkey'
  species: string
  severity: 'critical' | 'high' | 'moderate' | 'low'
  location: string
  district: string
  timeAgo: string
  status: 'treated' | 'en-route' | 'triaged' | 'reported'
  patientAge: number
  patientGender: 'M' | 'F'
}

export const recentIncidents: Incident[] = [
  {
    id: 'INC-2847',
    type: 'snake',
    species: "Russell's Viper",
    severity: 'critical',
    location: 'Near cotton field, Seloo',
    district: 'Wardha',
    timeAgo: '3 min ago',
    status: 'en-route',
    patientAge: 34,
    patientGender: 'M',
  },
  {
    id: 'INC-2846',
    type: 'monkey',
    species: 'Rhesus Macaque',
    severity: 'moderate',
    location: 'Grape orchard, Nashik Rd',
    district: 'Nashik',
    timeAgo: '12 min ago',
    status: 'triaged',
    patientAge: 28,
    patientGender: 'F',
  },
  {
    id: 'INC-2845',
    type: 'snake',
    species: 'Indian Cobra',
    severity: 'high',
    location: 'Paddy clearing, Arvi taluka',
    district: 'Wardha',
    timeAgo: '28 min ago',
    status: 'treated',
    patientAge: 45,
    patientGender: 'M',
  },
  {
    id: 'INC-2844',
    type: 'snake',
    species: 'Common Krait',
    severity: 'critical',
    location: 'Village Panchayat office',
    district: 'Gadchiroli',
    timeAgo: '41 min ago',
    status: 'treated',
    patientAge: 52,
    patientGender: 'F',
  },
  {
    id: 'INC-2843',
    type: 'monkey',
    species: 'Bonnet Macaque',
    severity: 'low',
    location: 'Temple area, old market',
    district: 'Chandrapur',
    timeAgo: '1 hr ago',
    status: 'reported',
    patientAge: 19,
    patientGender: 'M',
  },
  {
    id: 'INC-2842',
    type: 'snake',
    species: 'Saw-scaled Viper',
    severity: 'high',
    location: 'Sugar cane field, Rahuri',
    district: 'Ahmednagar',
    timeAgo: '1.5 hr ago',
    status: 'treated',
    patientAge: 38,
    patientGender: 'M',
  },
  {
    id: 'INC-2841',
    type: 'snake',
    species: "Russell's Viper",
    severity: 'moderate',
    location: 'Riverbank, Bhandara road',
    district: 'Bhandara',
    timeAgo: '2 hr ago',
    status: 'treated',
    patientAge: 61,
    patientGender: 'F',
  },
]

// ── Seasonal risk data ────────────────────────────────────────────────
export interface SeasonalRisk {
  month: string
  shortMonth: string
  riskLevel: number // 0-100
  riskLabel: 'Low' | 'Moderate' | 'High' | 'Critical'
  notes: string
}

export const seasonalRiskData: SeasonalRisk[] = [
  { month: 'January', shortMonth: 'Jan', riskLevel: 15, riskLabel: 'Low', notes: 'Cold season, minimal activity' },
  { month: 'February', shortMonth: 'Feb', riskLevel: 20, riskLabel: 'Low', notes: 'Pre-spring, slight uptick' },
  { month: 'March', shortMonth: 'Mar', riskLevel: 35, riskLabel: 'Moderate', notes: 'Warming begins, farm activity rises' },
  { month: 'April', shortMonth: 'Apr', riskLevel: 50, riskLabel: 'Moderate', notes: 'Pre-monsoon heat, snakes seek water' },
  { month: 'May', shortMonth: 'May', riskLevel: 65, riskLabel: 'High', notes: 'Peak heat forces snakes near habitats' },
  { month: 'June', shortMonth: 'Jun', riskLevel: 82, riskLabel: 'Critical', notes: 'Early monsoon — flooding pushes snakes out' },
  { month: 'July', shortMonth: 'Jul', riskLevel: 95, riskLabel: 'Critical', notes: 'Peak monsoon: highest snakebite incidence' },
  { month: 'August', shortMonth: 'Aug', riskLevel: 92, riskLabel: 'Critical', notes: 'Active monsoon, waterlogged fields' },
  { month: 'September', shortMonth: 'Sep', riskLevel: 80, riskLabel: 'Critical', notes: 'Late monsoon, harvesting begins' },
  { month: 'October', shortMonth: 'Oct', riskLevel: 60, riskLabel: 'High', notes: 'Post-monsoon, continued farm activity' },
  { month: 'November', shortMonth: 'Nov', riskLevel: 38, riskLabel: 'Moderate', notes: 'Cooling, activity declining' },
  { month: 'December', shortMonth: 'Dec', riskLevel: 18, riskLabel: 'Low', notes: 'Winter dormancy phase' },
]

// ── District-wise breakdown ───────────────────────────────────────────
export interface DistrictStat {
  district: string
  totalCases: number
  snakeBites: number
  monkeyBites: number
  fatalities: number
  facilitiesCount: number
  riskIndex: number // 0-100
}

export const districtStats: DistrictStat[] = [
  { district: 'Wardha', totalCases: 234, snakeBites: 198, monkeyBites: 36, fatalities: 8, facilitiesCount: 5, riskIndex: 92 },
  { district: 'Chandrapur', totalCases: 189, snakeBites: 156, monkeyBites: 33, fatalities: 6, facilitiesCount: 4, riskIndex: 85 },
  { district: 'Gadchiroli', totalCases: 167, snakeBites: 145, monkeyBites: 22, fatalities: 11, facilitiesCount: 2, riskIndex: 94 },
  { district: 'Nashik', totalCases: 143, snakeBites: 98, monkeyBites: 45, fatalities: 3, facilitiesCount: 7, riskIndex: 68 },
  { district: 'Yavatmal', totalCases: 128, snakeBites: 112, monkeyBites: 16, fatalities: 5, facilitiesCount: 3, riskIndex: 78 },
  { district: 'Ahmednagar', totalCases: 98, snakeBites: 76, monkeyBites: 22, fatalities: 2, facilitiesCount: 6, riskIndex: 55 },
]
