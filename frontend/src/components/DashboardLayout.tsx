import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Menu, X, Languages, ChevronDown, Sun, Moon } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import { NAV_ITEMS, PAGE_TITLES } from '../config/navigation'
import { btnIcon } from '../ui/buttonStyles'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const mainRef = useRef<HTMLDivElement>(null)
  const { language, setLanguage, t } = useLanguage()
  const { theme, toggleTheme } = useTheme()

  // Find current page metadata based on route
  const currentPath = location.pathname === '/' ? '/' : location.pathname.replace(/\/$/, '')
  const meta = PAGE_TITLES[currentPath as keyof typeof PAGE_TITLES] || {
    kicker: 'layout_command_centre',
    title: 'layout_pilot_district',
  }

  const isHome = currentPath === '/'

  // Auto-scroll to top on route change
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
    setSidebarOpen(false)
  }, [location.pathname])

  return (
    <div className="flex h-dvh overflow-hidden bg-surface-950 font-sans text-text-secondary antialiased transition-colors duration-300">
      {/* ── Mobile Sidebar Overlay ────────────────────────────────── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-surface-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-surface-800 bg-surface-900 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex min-h-16 items-center justify-between px-6 border-b border-surface-800">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-500/10 ring-1 ring-teal-500/20">
              <div className="h-4 w-4 rounded-sm bg-gradient-to-br from-teal-400 to-emerald-500 shadow-[0_0_10px_rgba(45,212,191,0.5)]" />
            </div>
            <span className="font-display font-black uppercase tracking-tighter text-text-primary">
              {t('layout_app_name')}
            </span>
          </div>
          <button
            type="button"
            className={`${btnIcon} lg:hidden`}
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5 text-text-primary" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted">
            {t('layout_live_integrations')}
          </p>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/20 shadow-[inset_0_0_20px_rgba(45,212,191,0.05)]'
                    : 'text-text-secondary hover:bg-surface-800 hover:text-text-primary'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {t(item.label)}
            </NavLink>
          ))}
        </nav>

        <div className="p-6 border-t border-surface-800 bg-surface-900/50">
          <div className="flex h-2 w-2 mb-3">
            <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-teal-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-text-primary">
            {t('layout_app_subtitle')}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {t('layout_connectivity_status')}
          </p>
        </div>
      </aside>

      <div ref={mainRef} className="flex min-w-0 flex-1 flex-col lg:ml-0 overflow-y-auto h-dvh bg-surface-950">
        <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-surface-800 bg-surface-950/90 px-4 py-3 backdrop-blur-md sm:flex-nowrap sm:gap-4 sm:px-6 sm:py-0 transition-colors duration-300">
          <button
            type="button"
            className={`${btnIcon} lg:hidden`}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5 text-text-primary" />
          </button>
          {isHome ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold text-text-primary sm:text-base">
                  {t('layout_command_centre')}
                </p>
                <p className="text-[11px] text-text-muted">
                  {t('layout_pilot_district')}
                </p>
              </div>
            </>
          ) : (
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-medium uppercase tracking-widest text-teal-500/90">
                {t(meta.kicker)}
              </p>
              <h1 className="font-display text-base font-semibold text-text-primary sm:text-lg md:text-xl">
                {t(meta.title)}
              </h1>
            </div>
          )}

          <div className="flex items-center gap-2">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-surface-800 bg-surface-900 text-text-primary shadow-sm transition-all hover:border-teal-500/50 hover:bg-surface-800 active:scale-95"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-4.5 w-4.5 text-amber-400" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-violet-600" />
              )}
            </button>

            {/* Language Selector */}
            <div className="relative flex items-center gap-1.5 rounded-xl border border-surface-800 bg-surface-900 px-3 py-2 transition-all hover:border-teal-500/50 hover:bg-surface-800">
              <Languages className="h-4 w-4 text-teal-400" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="appearance-none bg-transparent pr-4 text-[11px] font-bold uppercase tracking-wider text-text-primary outline-none cursor-pointer"
              >
                <option value="en" className="bg-surface-900 text-text-primary">English</option>
                <option value="hi" className="bg-surface-900 text-text-primary">हिन्दी</option>
                <option value="mr" className="bg-surface-900 text-text-primary">मराठी</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-text-muted" />
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-4 sm:p-6 bg-surface-950">
          <Outlet />
          <footer className="border-t border-surface-800 pt-6 text-center text-[11px] text-text-muted">
            {t('layout_disclaimer')}
          </footer>
        </main>
      </div>
    </div>
  )
}
