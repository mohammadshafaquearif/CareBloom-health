export interface AccessibilityPrefs {
  largeText: boolean
  highContrast: boolean
  reduceMotion: boolean
  voiceAssist: boolean
  lowBandwidth: boolean
}

const A11Y_KEY = 'carebloom.a11y.v1'

export const DEFAULT_A11Y: AccessibilityPrefs = {
  largeText: false,
  highContrast: false,
  reduceMotion: false,
  voiceAssist: false,
  lowBandwidth: false,
}

export function loadA11yPrefs(): AccessibilityPrefs {
  try {
    const raw = localStorage.getItem(A11Y_KEY)
    return raw ? { ...DEFAULT_A11Y, ...(JSON.parse(raw) as Partial<AccessibilityPrefs>) } : DEFAULT_A11Y
  } catch {
    return DEFAULT_A11Y
  }
}

export function applyA11yPrefs(prefs: AccessibilityPrefs) {
  try {
    localStorage.setItem(A11Y_KEY, JSON.stringify(prefs))
  } catch {
    /* ignore */
  }
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.classList.toggle('a11y-large-text', prefs.largeText)
  root.classList.toggle('a11y-high-contrast', prefs.highContrast)
  root.classList.toggle('a11y-reduce-motion', prefs.reduceMotion)
}

export function speakText(text: string, lang: 'en' | 'hi' = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  try {
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    u.rate = 0.95
    window.speechSynthesis.speak(u)
  } catch {
    /* ignore */
  }
}
