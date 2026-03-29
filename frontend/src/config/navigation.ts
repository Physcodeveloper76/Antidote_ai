import {
  BarChart3,
  Camera,
  Hospital,
  LayoutDashboard,
  Map,
  Siren,
} from 'lucide-react'

import { type TranslationKey } from './translations'

export const NAV_ITEMS = [
  { to: '/', label: 'nav_home' as TranslationKey, icon: LayoutDashboard, end: true as const },
  { to: '/analytics', label: 'nav_analytics' as TranslationKey, icon: BarChart3, end: false as const },
  { to: '/triage', label: 'nav_triage' as TranslationKey, icon: Camera, end: false as const },
  { to: '/facilities', label: 'nav_facilities' as TranslationKey, icon: Hospital, end: false as const },
  { to: '/sos', label: 'nav_sos' as TranslationKey, icon: Siren, end: false as const },
  { to: '/heatmap', label: 'nav_heatmap' as TranslationKey, icon: Map, end: false as const },
] as const

export const PAGE_TITLES: Record<string, { kicker: TranslationKey; title: TranslationKey }> = {
  '/': {
    kicker: 'page_home_kicker',
    title: 'page_home_title',
  },
  '/analytics': {
    kicker: 'page_analytics_kicker',
    title: 'page_analytics_title',
  },
  '/triage': {
    kicker: 'page_triage_kicker',
    title: 'page_triage_title',
  },
  '/facilities': {
    kicker: 'page_facilities_kicker',
    title: 'page_facilities_title',
  },
  '/sos': {
    kicker: 'page_sos_kicker',
    title: 'page_sos_title',
  },
  '/heatmap': {
    kicker: 'page_heatmap_kicker',
    title: 'page_heatmap_title',
  },
}
