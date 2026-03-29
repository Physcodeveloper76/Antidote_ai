import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Camera,
  ChevronRight,
  CircleAlert,
  ImageIcon,
  Loader2,
  PawPrint,
  Sparkles,
  TriangleAlert,
  X,
} from 'lucide-react'
import {
  snakeBiteGuidance,
  monkeyBiteGuidance,
} from '../data/biteGuidance'
import { useTheme } from '../context/ThemeContext'
import {
  btnPrimary,
  btnResponsiveWidth,
  btnSecondary,
} from '../ui/buttonStyles'

interface AnalysisResult {
  animal_type?: string
  species_prediction?: string
  confidence_score?: string | number
  bite_characteristics?: string
  is_venomous?: boolean | string
  severity?: string
  immediate_first_aid?: string
  warning?: string
  raw_response?: string
  error?: string
}

export default function ImageTriagePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { theme } = useTheme()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setResult(null)
    setError(null)
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    setSelectedFile(file)
    setResult(null)
    setError(null)
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const clearImage = () => {
    setSelectedFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const runAnalysis = async () => {
    if (!selectedFile) return
    setAnalyzing(true)
    setError(null)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('image', selectedFile)

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      })

      const data: AnalysisResult = await res.json()

      if (!res.ok) {
        setError(data.error || 'Analysis failed')
      } else {
        setResult(data)
      }
    } catch (err) {
      setError('Could not reach analysis server. Make sure the backend is running.')
      console.error(err)
    } finally {
      setAnalyzing(false)
    }
  }

  const severityColor = (severity?: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical': return 'text-red-500'
      case 'high': return 'text-orange-500'
      case 'moderate': return 'text-yellow-600'
      case 'low': return 'text-emerald-600'
      default: return 'text-text-secondary'
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-teal-500" />
        <p className="text-sm font-medium text-text-secondary">
          Upload a wound image to analyze the bite using Gemini AI. The system
          will identify the animal type, severity, and recommend first aid.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* LEFT — Upload & Analysis */}
        <div className="space-y-6">
          {/* Upload zone */}
          <div
            className={`rounded-2xl border-2 border-dashed p-6 transition-all duration-300 sm:p-8 ${
              theme === 'dark'
                ? 'border-surface-700 bg-surface-900/40 ring-1 ring-white/[0.03]'
                : 'border-surface-800 bg-white shadow-sm'
            }`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />

            {preview ? (
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <img
                    src={preview}
                    alt="Wound preview"
                    className="max-h-80 rounded-xl border border-surface-700 object-contain shadow-2xl"
                  />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow-lg hover:bg-red-500 transition-all active:scale-90"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-text-muted">{selectedFile?.name}</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`${btnSecondary} ${btnResponsiveWidth} max-w-xs`}
                >
                  <Camera className="h-4 w-4" />
                  Change image
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center text-center py-10">
                <div className={`flex h-20 w-20 items-center justify-center rounded-2xl ring-1 transition-all ${
                  theme === 'dark' ? 'bg-teal-500/10 ring-teal-500/20' : 'bg-teal-50 ring-teal-500/10 shadow-sm'
                }`}>
                  <ImageIcon className="h-10 w-10 text-teal-600" />
                </div>
                <h2 className="mt-8 font-display text-xl font-bold text-text-primary">
                  Upload wound image
                </h2>
                <p className="mt-2 text-sm font-medium text-text-muted">
                  Drag & drop your photo here or use the button below
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`${btnSecondary} mt-8 ${btnResponsiveWidth} max-w-xs shadow-sm`}
                >
                  <Camera className="h-4.5 w-4.5" />
                  Choose image
                </button>
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              disabled={!selectedFile || analyzing}
              onClick={runAnalysis}
              className={`${btnPrimary} ${btnResponsiveWidth} disabled:opacity-50`}
            >
              {analyzing ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Sparkles className="h-4.5 w-4.5" />
              )}
              {analyzing ? 'Analyzing wound...' : 'Run Analysis'}
            </button>
            <Link to="/facilities" className={`${btnSecondary} ${btnResponsiveWidth}`}>
              View facilities
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Result Card */}
          {(result || error) && (
            <section className={`rounded-2xl border p-5 transition-all duration-300 sm:p-6 shadow-lg ${
              theme === 'dark' 
                ? 'border-surface-800 bg-surface-900 ring-1 ring-white/[0.03]' 
                : 'border-surface-800 bg-white'
            }`}>
              {error ? (
                <div className="flex items-start gap-4 text-red-600">
                  <TriangleAlert className="h-6 w-6 shrink-0" />
                  <div>
                    <h3 className="font-bold">Error Occurred</h3>
                    <p className="text-sm font-medium opacity-90">{error}</p>
                  </div>
                </div>
              ) : result && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-surface-800 pb-4">
                    <h3 className="font-display text-lg font-black text-text-primary">Analysis Results</h3>
                    <div className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      result.is_venomous === true ? 'bg-red-500/10 text-red-600 ring-1 ring-red-600/20' : 'bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-600/20'
                    }`}>
                      {result.is_venomous === true ? 'Venomous Risk' : 'Non-Venomous'}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { label: 'Animal type', value: result.animal_type },
                      { label: 'Species prediction', value: result.species_prediction },
                      { label: 'Confidence Score', value: result.confidence_score },
                      { label: 'Calculated Severity', value: result.severity, color: severityColor(result.severity) }
                    ].map((item) => (
                      <div key={item.label} className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">{item.label}</p>
                        <p className={`text-sm font-bold ${item.color || 'text-text-primary'}`}>{String(item.value || 'Unknown')}</p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Characteristics & First Aid</p>
                    <p className="text-sm font-medium leading-relaxed text-text-secondary">{result.bite_characteristics}</p>
                    <p className="mt-2 text-sm font-bold text-text-primary">{result.immediate_first_aid}</p>
                  </div>

                  {result.warning && (
                    <div className="flex items-start gap-3 rounded-xl bg-amber-500/10 p-4 text-sm font-semibold text-amber-700 ring-1 ring-amber-500/20">
                      <TriangleAlert className="h-5 w-5 shrink-0" />
                      {result.warning}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-4 sm:flex-row">
                    <Link to="/facilities" className={`${btnPrimary} flex-1`}>Find nearest hospital</Link>
                    <Link to="/sos" className={`${btnSecondary} border-red-200 text-red-600 hover:bg-red-50`}>Trigger SOS</Link>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Symptoms Bars */}
          <section className={`rounded-2xl border p-5 transition-all duration-300 sm:p-8 ${
            theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white shadow-sm'
          }`}>
            <h2 className="font-display text-lg font-black text-text-primary sm:text-xl">
              Common Symptoms Analysis
            </h2>
            <p className="mt-2 text-xs font-medium text-text-muted sm:text-sm">
              Standardized frequency of symptoms observed in clinically documented cases.
            </p>
            <div className="mt-8 space-y-5">
              {[
                { label: 'Swelling & Inflammation', pct: 92 },
                { label: 'Localized Pain', pct: 88 },
                { label: 'Redness / Discoloration', pct: 76 },
                { label: 'Numbness / Tingling', pct: 64 },
              ].map((s) => (
                <div key={s.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-bold text-text-secondary">{s.label}</span>
                    <span className="text-xs font-black text-text-primary">{s.pct}%</span>
                  </div>
                  <div className={`h-2.5 w-full overflow-hidden rounded-full ${theme === 'dark' ? 'bg-surface-800' : 'bg-slate-100'}`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-700 ease-out"
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT — Precautions sidebar */}
        <aside className="space-y-6">
          {[
            { guidance: snakeBiteGuidance, icon: CircleAlert, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
            { guidance: monkeyBiteGuidance, icon: PawPrint, color: 'text-violet-500', bg: 'bg-violet-500/10' }
          ].map((item, i) => (
            <div key={i} className={`rounded-2xl border p-5 transition-all duration-300 shadow-sm ${
              theme === 'dark' ? 'border-surface-800 bg-surface-900/50' : 'border-surface-800 bg-white'
            }`}>
              <h3 className="flex items-center gap-3 font-display text-base font-black text-text-primary underline decoration-teal-500/30 underline-offset-4">
                <item.icon className={`h-5 w-5 ${item.color}`} />
                {item.guidance.title}
              </h3>
              
              <div className="mt-6 space-y-6">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">Medical Precautions</p>
                  </div>
                  <ul className="space-y-2.5 pl-3 border-l-2 border-surface-800">
                    {item.guidance.precautions.map((line, j) => (
                      <li key={j} className="text-xs font-bold leading-relaxed text-text-secondary">{line}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-text-muted">First Aid Tips</p>
                  </div>
                  <ul className="space-y-2.5 pl-3 border-l-2 border-surface-800">
                    {item.guidance.tips.map((line, j) => (
                      <li key={j} className="text-xs font-semibold leading-relaxed text-text-muted italic">{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  )
}
