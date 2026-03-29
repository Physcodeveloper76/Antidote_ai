/** Responsive touch targets: min 44px height on small screens, compact on sm+. */
export const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors active:scale-[0.98] touch-manipulation disabled:pointer-events-none disabled:opacity-50 sm:min-h-10 sm:py-2'

export const btnPrimary =
  btnBase +
  ' bg-teal-600/25 text-teal-200 ring-1 ring-teal-500/40 hover:bg-teal-600/35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500'

export const btnSecondary =
  btnBase +
  ' bg-surface-800 text-slate-200 ring-1 ring-surface-700 hover:bg-surface-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500'

export const btnAccent =
  btnBase +
  ' bg-teal-600/20 text-teal-300 ring-1 ring-teal-500/30 hover:bg-teal-600/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500'

export const btnGhost =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition-colors hover:bg-surface-800 hover:text-slate-200 touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:min-h-10 sm:py-2'

export const btnIcon =
  'inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-surface-800 hover:text-slate-200 touch-manipulation focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 sm:min-h-10 sm:min-w-10'

/** Full width on xs; auto width from sm up */
export const btnResponsiveWidth = 'w-full sm:w-auto'
