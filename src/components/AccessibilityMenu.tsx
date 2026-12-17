import { useEffect, useState } from 'react'
import { Accessibility, Contrast, Sparkles, Type, Volume2, Wifi, X } from 'lucide-react'
import { applyA11yPrefs, DEFAULT_A11Y, loadA11yPrefs, speakText, type AccessibilityPrefs } from '../lib/accessibility'

export function AccessibilityMenu() {
  const [open, setOpen] = useState(false)
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(loadA11yPrefs)

  useEffect(() => {
    applyA11yPrefs(prefs)
  }, [prefs])

  const toggle = (key: keyof AccessibilityPrefs) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Accessibility & Elderly Support Options"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25"
      >
        <Accessibility size={13} />
        <span className="hidden sm:inline">Accessibility / Elderly Mode</span>
        <span className="sm:hidden">A+</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Accessibility Preferences"
          className="fixed right-4 top-12 z-50 w-72 rounded-2xl bg-white p-4 text-navy-950 shadow-2xl ring-1 ring-navy-100"
        >
          <div className="flex items-center justify-between border-b border-navy-100 pb-2.5">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
              <Accessibility size={14} /> Accessible Care Controls
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close accessibility menu"
              className="rounded-lg p-1 text-navy-400 hover:bg-navy-50"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            {[
              { key: 'largeText' as const, icon: Type, label: 'Large Text (Senior Readable)' },
              { key: 'highContrast' as const, icon: Contrast, label: 'High Contrast Borders' },
              { key: 'reduceMotion' as const, icon: Sparkles, label: 'Reduced Motion' },
              { key: 'voiceAssist' as const, icon: Volume2, label: 'Voice Read-Aloud Support' },
              { key: 'lowBandwidth' as const, icon: Wifi, label: 'Low-Bandwidth Lite View' },
            ].map(({ key, icon: Icon, label }) => {
              const active = prefs[key]
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    toggle(key)
                    if (key === 'voiceAssist' && !active) {
                      speakText('Voice guidance is now enabled for CareBloom Health.')
                    }
                  }}
                  aria-pressed={active}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-bold ring-1 transition ${
                    active
                      ? 'bg-brand-600 text-white ring-brand-600'
                      : 'bg-navy-50 text-navy-800 ring-navy-100 hover:bg-brand-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon size={14} /> {label}
                  </span>
                  <span className="text-[10px] uppercase">{active ? 'ON' : 'OFF'}</span>
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-2.5 text-[11px]">
            <button
              type="button"
              onClick={() => setPrefs(DEFAULT_A11Y)}
              className="font-bold text-navy-500 hover:text-brand-600"
            >
              Reset All
            </button>
            <button
              type="button"
              onClick={() =>
                speakText(
                  'Welcome to CareBloom Super Specialty. Less Waiting, More Healing. Press Book Appointment to check in or ask Hospital Concierge for assistance.',
                )
              }
              className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline"
            >
              <Volume2 size={12} /> Read Page Intro
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
