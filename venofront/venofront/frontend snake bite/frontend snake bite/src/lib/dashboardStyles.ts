import type { HotspotAlert } from '../data/dashboard'

export function alertLevelStyles(level: HotspotAlert['level']) {
  const map = {
    critical: 'border-l-red-500 bg-red-500/5',
    high: 'border-l-amber-500 bg-amber-500/5',
    watch: 'border-l-sky-500 bg-sky-500/5',
  }
  return map[level]
}
