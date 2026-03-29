import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { useTheme } from '../context/ThemeContext'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Camera,
  ChevronRight,
  Heart,
  MapPin,
  Phone,
  Shield,
  Zap,
} from 'lucide-react'
import heroBg from '../assets/hero_bg.png'

// Translations have been moved to ../config/translations.ts

export function BiteGuardLanding() {
  const { t } = useLanguage()
  const { theme } = useTheme()

  return (
    <div className="relative space-y-12 transition-colors duration-300">
      {/* ── Hero Section ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-2xl border border-surface-800 bg-surface-950 shadow-2xl transition-all duration-300">
        {/* Hero Image Background */}
        <img
          src={heroBg}
          alt="BiteGuard Hero"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            theme === 'dark' 
              ? 'opacity-70 mix-blend-lighten' 
              : 'opacity-75 mix-blend-luminosity brightness-[1.05]'
          }`}
        />

        {/* Dynamic gradient overlay for depth and focus */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background:
              theme === 'dark'
                ? [
                    'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(45,212,191,0.2), transparent)',
                    'radial-gradient(ellipse 60% 40% at 80% 100%, rgba(139,92,246,0.15), transparent)',
                    'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.8))',
                  ].join(',')
                : [
                    'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(45,212,191,0.15), transparent)',
                    'linear-gradient(to bottom, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.8) 70%, rgba(255,255,255,1) 100%)',
                  ].join(','),
          }}
        />

        {/* Grid pattern overlay (themed) */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
            theme === 'dark' ? 'opacity-[0.06]' : 'opacity-[0.03]'
          }`}
          style={{
            backgroundImage:
              theme === 'dark'
                ? 'linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)'
                : 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 px-6 py-16 text-center sm:px-10 sm:py-20 md:py-24">
          <div className="mx-auto max-w-3xl">
            {/* Badge */}
            <div className="mb-8 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
              <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[11px] transition-colors duration-300 ${
                theme === 'dark' 
                  ? 'border-red-500/25 bg-red-950/40 text-red-300/90' 
                  : 'border-red-200 bg-red-50 text-red-600'
              }`}>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
                {t('systemBadge')}
              </div>
            </div>

            {/* Headline */}
            <h2 className={`font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl transition-colors duration-300 ${
              theme === 'dark' ? 'text-text-primary' : 'text-slate-900 drop-shadow-sm'
            }`}>
              {t('heroTitle_1')}
              <br />
              <span className="bg-gradient-to-r from-teal-600 via-emerald-500 to-cyan-600 bg-clip-text text-transparent">
                {t('heroTitle_2')}
              </span>
            </h2>

            <p className={`mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed sm:text-lg transition-colors duration-300 ${
              theme === 'dark' ? 'text-text-secondary' : 'text-slate-700/80'
            }`}>
              {t('heroSub')}
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link
                to="/triage"
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 active:scale-[0.98] hover:shadow-teal-500/40 hover:brightness-110 sm:w-auto"
              >
                <Camera className="h-5 w-5" aria-hidden />
                {t('btnDetect')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/facilities"
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-8 py-3 text-sm font-bold backdrop-blur-sm transition-all duration-300 active:scale-[0.98] sm:w-auto ${
                  theme === 'dark' 
                    ? 'border-white/15 bg-white/5 text-white hover:border-white/25 hover:bg-white/10' 
                    : 'border-slate-200 bg-white/60 text-slate-700 hover:border-slate-300 hover:bg-white/90'
                }`}
              >
                <MapPin className="h-5 w-5" aria-hidden />
                {t('btnFindHospital')}
              </Link>
              <Link
                to="/facilities"
                className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-8 py-3 text-sm font-bold transition-all duration-300 active:scale-[0.98] sm:w-auto ${
                  theme === 'dark'
                    ? 'border-red-500/30 bg-red-950/40 text-red-200 hover:bg-red-950/60'
                    : 'border-red-100 bg-red-50 text-red-600 hover:bg-red-100'
                }`}
              >
                <Phone className="h-4 w-4" aria-hidden />
                {t('btnEmergency')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────── */}
      <section>
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">
            {t('howItWorksBadge')}
          </p>
          <h3 className={`mt-2 font-display text-2xl font-black transition-colors duration-300 ${
            theme === 'dark' ? 'text-text-primary' : 'text-slate-900'
          } sm:text-3xl`}>
            {t('howItWorksTitle')}
          </h3>
          <p className={`mx-auto mt-3 max-w-lg text-sm font-medium transition-colors duration-300 ${
            theme === 'dark' ? 'text-text-secondary' : 'text-slate-600'
          } sm:text-base`}>
            {t('howItWorksSub')}
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            {
              step: 1,
              icon: Camera,
              title: t('step1Title'),
              desc: t('step1Desc'),
              link: '/triage',
              linkText: t('step1Link'),
              accent: 'emerald',
              iconBg: theme === 'dark' ? 'bg-emerald-500/15' : 'bg-emerald-50',
              iconColor: theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600',
              stepBg: theme === 'dark' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700',
            },
            {
              step: 2,
              icon: MapPin,
              title: t('step2Title'),
              desc: t('step2Desc'),
              link: '/facilities',
              linkText: t('step2Link'),
              accent: 'rose',
              iconBg: theme === 'dark' ? 'bg-rose-500/15' : 'bg-rose-50',
              iconColor: theme === 'dark' ? 'text-rose-400' : 'text-rose-600',
              stepBg: theme === 'dark' ? 'bg-rose-500/20 text-rose-300' : 'bg-rose-100 text-rose-700',
            },
            {
              step: 3,
              icon: Zap,
              title: t('step3Title'),
              desc: t('step3Desc'),
              link: '/facilities',
              linkText: t('step3Link'),
              accent: 'violet',
              iconBg: theme === 'dark' ? 'bg-violet-500/15' : 'bg-violet-50',
              iconColor: theme === 'dark' ? 'text-violet-400' : 'text-violet-600',
              stepBg: theme === 'dark' ? 'bg-violet-500/20 text-violet-300' : 'bg-violet-100 text-violet-700',
            },
          ].map((card) => (
            <Link
              key={card.step}
              to={card.link}
              className={`group flex flex-col rounded-2xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                theme === 'dark'
                  ? 'border-surface-800 bg-surface-900/50 ring-1 ring-white/[0.03] hover:border-surface-700 hover:bg-surface-900/80 hover:shadow-teal-500/10'
                  : 'border-slate-200 bg-white ring-1 ring-slate-100 hover:border-teal-400/50 hover:bg-slate-50 shadow-sm'
              }`}
            >
              {/* Step badge + icon */}
              <div className="flex items-center justify-between">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.iconBg} ${card.iconColor} transition-transform duration-300 group-hover:scale-110`}>
                  <card.icon className="h-6 w-6" aria-hidden />
                </div>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${card.stepBg}`}>
                  {card.step}
                </span>
              </div>

              <h4 className={`mt-5 font-display text-lg font-bold transition-colors duration-300 ${
                theme === 'dark' ? 'text-text-primary' : 'text-slate-900'
              }`}>
                {card.title}
              </h4>
              <p className={`mt-2 flex-1 text-sm font-medium leading-relaxed transition-colors duration-300 ${
                theme === 'dark' ? 'text-text-secondary' : 'text-slate-600'
              }`}>
                {card.desc}
              </p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-teal-600 transition-all duration-200 group-hover:gap-2 group-hover:text-teal-700">
                {card.linkText}
                <ChevronRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Platform Capabilities ─────────────────────────────────── */}
      <section className={`rounded-2xl border p-6 ring-1 transition-all duration-300 sm:p-8 ${
        theme === 'dark' 
          ? 'border-surface-800 bg-surface-900/30 ring-white/[0.02]' 
          : 'border-slate-200 bg-slate-50/50 ring-slate-100'
      }`}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-600">
              {t('platformBadge')}
            </p>
            <h3 className={`mt-2 font-display text-xl font-bold transition-colors duration-300 ${
              theme === 'dark' ? 'text-text-primary' : 'text-slate-900'
            } sm:text-2xl`}>
              {t('platformTitle')}
            </h3>
          </div>
          <Link
            to="/analytics"
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition-all ${
              theme === 'dark'
                ? 'bg-white/5 text-white ring-white/10 hover:bg-white/10'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-sm'
            }`}
          >
            <BarChart3 className="h-4 w-4" aria-hidden />
            {t('viewAnalytics')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: Shield, label: t('cap1Label'), desc: t('cap1Desc') },
            { icon: Activity, label: t('cap2Label'), desc: t('cap2Desc') },
            { icon: AlertTriangle, label: t('cap3Label'), desc: t('cap3Desc') },
            { icon: Heart, label: t('cap4Label'), desc: t('cap4Desc') },
          ].map((cap) => (
            <div key={cap.label} className={`rounded-xl p-4 ring-1 transition-colors duration-300 ${
              theme === 'dark'
                ? 'bg-white/[0.02] ring-white/[0.04]'
                : 'bg-white border border-slate-100 ring-slate-50 shadow-sm'
            }`}>
              <cap.icon className="h-5 w-5 text-teal-600" aria-hidden />
              <p className={`mt-3 text-sm font-bold transition-colors duration-300 ${
                theme === 'dark' ? 'text-text-primary' : 'text-slate-900'
              }`}>{cap.label}</p>
              <p className={`mt-0.5 text-xs font-medium transition-colors duration-300 ${
                theme === 'dark' ? 'text-text-muted' : 'text-slate-600'
              }`}>{cap.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
